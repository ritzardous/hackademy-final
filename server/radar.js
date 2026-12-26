const { XMLParser } = require('fast-xml-parser')
const parser = new XMLParser({ processEntities: false })
const feeds = [
  ['The Indian Express', 'https://indianexpress.com/section/technology/feed/'],
  ['The Hacker News', 'https://feeds.feedburner.com/TheHackersNews'],
  ['SecurityWeek', 'https://www.securityweek.com/feed/'],
  ['CISA', 'https://www.cisa.gov/cybersecurity-advisories/all.xml']
]

function parseNews(xml, channel, year, now = Date.now()) {
  const items = parser.parse(xml).rss?.channel?.item
  if (!items) throw new Error('Missing RSS items')
  const stories = []
  for (const item of [items].flat()) {
    const { title, link, pubDate, source } = item
    const date = Date.parse(pubDate)
    if (typeof title !== 'string' || typeof link !== 'string' || !link.startsWith('https://') ||
        !Number.isFinite(date) || date > now) continue
    if (year ? new Date(date).getUTCFullYear() !== year : date < now - 14 * 86400000) continue
    if (channel === 'The Indian Express' && !/fraud|scam|cyber|phishing|malware|hacker|data breach/i.test(title)) continue
    const headline = title.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, '’')
    const name = channel || (typeof source === 'string' ? source : 'Google News')
    const label = headline.endsWith(' - ' + name) ? headline.slice(0, -name.length - 3) : headline
    stories.push({ title: label, link, date, source: name, security: Boolean(channel && channel !== 'The Indian Express') })
  }
  return stories
}

async function read([channel, url], year) {
  const response = await fetch(url, { signal: AbortSignal.timeout(10000) })
  if (!response.ok) throw new Error('Feed unavailable')
  return parseNews(await response.text(), channel, year)
}

const cache = new Map()
async function refresh(entry, year) {
  const windowQuery = year ? 'after:' + (year - 1) + '-12-31 before:' + (year + 1) + '-01-01' : 'when:14d'
  const sources = ['cyber fraud India', 'UPI scam OR digital arrest India', 'India phishing OR online scam'].map(query =>
    ['', 'https://news.google.com/rss/search?q=' + encodeURIComponent(query + ' ' + windowQuery) + '&hl=en-IN&gl=IN&ceid=IN:en'])
  if (!year) sources.push(...feeds)
  const results = await Promise.allSettled(sources.map(source => read(source, year)))
  const unique = new Map()
  for (const result of results) {
    if (result.status !== 'fulfilled') continue
    for (const story of result.value) {
      const key = story.title.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')
      unique.set(key, story)
    }
  }
  const available = results.filter(r => r.status === 'fulfilled').length
  const checked = Date.now()
  if ([...unique.values()].some(item => !item.security)) {
    entry.data = { stories: [...unique.values()].sort((a,b) => b.date - a.date), checked, available, channels: sources.length }
  }
  entry.retry = checked + (available === sources.length ? (year ? 3600000 : 600000) : 120000)
}

async function radar(req, res) {
  const year = req.query.year === undefined ? 0 : Number(req.query.year)
  if (req.query.year !== undefined && (!Number.isInteger(year) || year < 2021 || year > new Date().getUTCFullYear())) return res.sendStatus(400)
  if (!cache.has(year)) cache.set(year, { retry: 0 })
  const entry = cache.get(year)
  if (Date.now() >= entry.retry) {
    if (!entry.pending) entry.pending = refresh(entry, year).finally(() => { entry.pending = null })
    await entry.pending
  }
  if (!entry.data) return res.sendStatus(503)
  res.json({ ...entry.data, stale: Date.now() - entry.data.checked > (year ? 3600000 : 600000) })
}

module.exports = { radar, parseNews }
