import { Play, Pause, RotateCcw } from "lucide-react"
import { sessionHeaders } from '../utils/api'
import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Radio, Phone } from 'lucide-react'
import regions from '../india.json'
import s from './Radar.module.css'

const names = Object.keys(regions)
const aliases = {
  Maharashtra: 'Mumbai|Pune|Nagpur|Thane', Delhi: 'New Delhi',
  Karnataka: 'Bengaluru|Bangalore', Telangana: 'Hyderabad', 'Tamil Nadu': 'Chennai|Coimbatore',
  'West Bengal': 'Kolkata', Gujarat: 'Ahmedabad|Surat', Rajasthan: 'Jaipur',
  'Uttar Pradesh': 'Noida|Lucknow|Ghaziabad', Haryana: 'Gurugram|Gurgaon|Faridabad',
  Odisha: 'Bhubaneswar', Kerala: 'Kochi|Thiruvananthapuram', 'Madhya Pradesh': 'Indore|Bhopal'
}
const matches = names.map(name => [name, new RegExp('\\b(' + [name, aliases[name]].filter(Boolean).join('|') + ')\\b', 'i')])
const format = n => n.toLocaleString('en-IN')
const colors = ['#e2e3d9', '#e2d9ff', '#bba2fb', '#9164df', '#6234af', '#391968']
const total = names.reduce((sum, name) => sum + regions[name][0], 0)

function locate(item) {
  return { ...item, places: matches.filter(([, pattern]) => pattern.test(item.title)).map(([name]) => name) }
}

function useNews(year, attempt) {
  const [feed, setFeed] = useState({ stories: [] })
  useEffect(() => {
    setFeed(previous => previous.year === year ? previous : { stories: [], year })
    const controller = new AbortController()
    if (year >= 2021 && year <= 2026) {
      import('./archive' + year + '.json').then(({ default: snapshot }) => {
        if (!controller.signal.aborted) setFeed(previous => previous.checked ? previous : {
          ...snapshot, year, snapshot: true, stories: snapshot.stories.map(locate)
        })
      }).catch(() => {}) 
    }
    let timer
    let busy = false
    let failures = 0
    async function update() {
      if (document.hidden || busy || controller.signal.aborted) return
      busy = true
      clearTimeout(timer)
      try {
        const base = process.env.NODE_ENV === 'production' ? process.env.REACT_APP_BACKEND_URL || '' : 'http://localhost:5000'
        const response = await fetch(base + '/api/radar' + (year ? '?year=' + year : ''), { signal: controller.signal, headers: sessionHeaders() })
        if (!response.ok) throw new Error()
        const data = await response.json()
        const stories = data.stories.filter(item => year || item.date >= Date.now() - 14 * 86400000).map(locate)
        if (!stories.length && year) throw new Error('Empty archive')
        failures = 0
        if (!controller.signal.aborted) setFeed({ ...data, stories, year })
      } catch {
        failures += 1
        if (!controller.signal.aborted) setFeed(previous => ({ ...previous, stories: previous.stories.filter(item => year || item.date >= Date.now() - 14 * 86400000), stale: true }))
      } finally {
        busy = false
        if (!controller.signal.aborted) {
          timer = setTimeout(update, failures ? Math.min(60000, 5000 * 2 ** (failures - 1)) : 600000)
        }
      }
    }
    update()
    document.addEventListener('visibilitychange', update)
    return () => {
      controller.abort()
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', update)
    }
  }, [year, attempt])
  return feed.year === year ? feed : { stories: [] }
}

const months = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')

export default function RadarPage() {
  const [elapsed, setElapsed] = useState(26400)
  const month = Math.min(11, Math.floor(elapsed / 2200))
  const [playing, setPlaying] = useState(false)
  const [replay, setReplay] = useState(false)
  const [year, setYear] = useState(() => new Date().getFullYear())
  const [attempt, retry] = useState(0)
  const archive = useNews(year, attempt)
  const live = useNews('', attempt)
  const recent = live.stories.filter(item => !item.security && new Date(item.date).getUTCFullYear() === year)
  const fallback = archive.stale && !archive.checked && recent.length > 0
  const feed = fallback ? { ...live, stories: recent } : archive
  const ready = Boolean(feed.checked)
  useEffect(() => {
    if (!playing || !ready) return
    let timer
    let last
    function syncPlayback() {
      clearInterval(timer)
      if (document.hidden) return
      last = performance.now()
      timer = setInterval(() => {
        const now = performance.now()
        const delta = Math.min(now - last, 200)
        last = now
        setElapsed(value => Math.min(26400, value + delta))
      }, 80)
    }
    syncPlayback()
    document.addEventListener('visibilitychange', syncPlayback)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', syncPlayback)
    }
  }, [playing, ready])

  useEffect(() => {
    if (elapsed >= 26400 && playing) setPlaying(false)
  }, [elapsed, playing])

  function changeYear(value) {
    setPlaying(false)
    setReplay(false)
    setElapsed(26400)
    setYear(value)
    setSecurity(false)
  }

  const [security, setSecurity] = useState(false)

  const buckets = React.useMemo(() => {
    const groups = months.map(() => [])
    for (const item of feed.stories) {
      if (!item.security) groups[new Date(item.date).getUTCMonth()]?.push(item)
    }
    return groups
  }, [feed.stories])
  const news = React.useMemo(() => buckets.slice(0, month + 1).reverse().flat(), [buckets, month])
  const alerts = live.stories.filter(item => item.security)
  const years = Array.from({ length: new Date().getFullYear() - 2020 }, (_, i) => new Date().getFullYear() - i)

  const [official, setOfficial] = useState(false)
  const [hover, setHover] = useState('')
  const thresholds = official ? [1, 10000, 50000, 100000, 250000] : [1, 2, 4, 7, 10]
  const count = name => official ? regions[name][0] : news.filter(item => item.places.includes(name)).length
  const stories = news
  const monthly = buckets[month]
  const featured = monthly[0]
  const number = official ? total : stories.length
  const status = security ? live : feed
  const unit = official ? 'reported incidents' : 'headlines'
  return <main className={s.page}>
    <header className={s.top}>
      <h1><Radio size={30}/> Scam <span>Radar</span></h1>
      <select aria-label="Coverage period" value={official ? 'official' : year} onChange={event => {
        const value = event.target.value
        setOfficial(value === 'official')
        changeYear(value === 'official' ? year : Number(value))
      }}>

        {years.map(value => <option key={value} value={value}>{value}</option>)}
        <option value="official">Official figures</option>
      </select>
    </header>
    <div className={s.grid}>
      <section className={s.map}>
        <div className={s.caption}><strong>INDIA</strong><span>{official ? 'Through Feb 2025' : months[month] + ' ' + year}</span></div>
        <svg viewBox="-8 0 596 665" aria-label="India by state and Union Territory" onMouseLeave={() => setHover('')}>
          {names.map(name => {
            const value = count(name)
            return <path key={name} d={regions[name][1]} fill={colors[thresholds.filter(n => value >= n).length]}
              onMouseEnter={() => setHover(name)}
>
              <title>{name} · {format(value)} {unit}</title>
            </path>
          })}
        </svg>
        <strong aria-live="polite">{hover || 'India'} · {feed.checked || official ? format(hover ? count(hover) : number) + ' ' + unit : 'Awaiting feed'}</strong>
        <div className={s.key}>{[0,...thresholds].map((n,i) => <span key={n}><i style={{background:colors[i]}}/>{n >= 1000 ? n / 1000 + 'k' : n}{i > 0 && '+'}</span>)}</div>
        {!official && <div className={s.player}>
          <button disabled={Boolean(year && !feed.checked)} onClick={() => {
            setSecurity(false)
            if (elapsed >= 26400) setElapsed(0)
            setReplay(true)
            setPlaying(!playing)
          }}>
            {playing ? <Pause size={16}/> : elapsed >= 26400 && replay ? <RotateCcw size={16}/> : <Play size={16}/>}
            {playing ? 'Pause' : elapsed >= 26400 ? replay ? 'Replay' : 'Play ' + (year || years[0]) : 'Resume'}
          </button>
          <div className={s.track}><i style={{transform: 'scaleX(' + (year && replay ? elapsed / 26400 : 0) + ')'}} /></div>
        </div>}
      </section>
      <aside className={s.panel} key={String(official) + year}>
        {!official && !playing && <div className={s.switcher}>
          <button aria-pressed={!security} onClick={() => setSecurity(false)}>India news</button>
          <button aria-pressed={security} onClick={() => setSecurity(true)}>Global security</button>
        </div>}
        <h2>{security && !official ? 'Global security' : 'All India'}</h2>
        {official ? <>
          <b>{format(number)}</b>
          <strong>Incidents reported through 28 Feb 2025</strong>
          <p>Cumulative cyber fraud reports since the national portal began. Totals reflect reporting volume and population, not personal risk.</p>
          <a href="https://mha.gov.in/MHA1/Par2017/pdfs/par2025-pdfs/RS12032025/1517.pdf#page=7">Ministry of Home Affairs · Annexure <ArrowUpRight size={16}/></a>
          <button onClick={() => { setOfficial(false); changeYear(year) }}>Explore news coverage</button>
        </> : <>
          {(status.stale || (fallback && !security)) && <button onClick={() => retry(n => n + 1)}>
            {fallback && !security ? 'Showing recent headlines only · Retry archive' : 'Retry feed'}
          </button>}
          {playing ? <div className={s.reel}>
            <strong>{months[month]} {year} · {monthly.length} headlines this month</strong>
            <div className={s.feature} key={month}>
              {featured ? <a href={featured.link} target="_blank" rel="noreferrer">
                <small>{featured.source} · {new Date(featured.date).toLocaleDateString('en-IN', { timeZone:'UTC' })}</small>
                {featured.title} <ArrowUpRight size={20}/>
              </a> : <p>No sampled headlines for {months[month]}.</p>}
            </div>
            <div className={s.strip}>{months.map((label,index) => <i key={label} data-current={index === month}
              style={{height: (8 + Math.min(56, buckets[index].length * 2)) + 'px'}}/> )}</div>
            <small>{stories.length} headlines through {months[month]} · Pause to browse all sources</small>
          </div> : <>
          <small role="status">{status.snapshot ? 'Saved coverage · ' + new Date(status.checked).toLocaleDateString('en-IN') : status.stale ? 'Feed delayed' : status.checked ? 'Updated ' + new Date(status.checked).toLocaleTimeString('en-IN') : 'Checking feeds…'}{status.available < status.channels && ' · Partial coverage'}</small>
          <div className={s.metrics}>
            <div><b>{status.checked ? security ? alerts.length : stories.length : '—'}</b> Headlines</div>
            <div><b>{status.checked ? new Set((security ? alerts : stories).map(item => item.source)).size : '—'}</b> Sources</div>
          </div>
          <p>{security ? 'Latest global alerts · Last 14 days. Alerts are excluded from the map.' : 'Map shows sampled news mentions by region, not individual attacks.'}</p>
          {status.checked && !(security ? alerts : stories).length && <p>No matching headlines in this period. This area may still have scams.</p>}
          <div className={s.feed} key={String(security) + String(replay)}>
            {(security ? alerts : stories).map(item => <a key={item.link + item.title}  href={item.link} target="_blank" rel="noreferrer">
              <small>{item.source} · {new Date(item.date).toLocaleDateString('en-IN', { timeZone: 'UTC' })}</small>
              {item.title} <ArrowUpRight size={16}/>
            </a>)}
          </div>
          </>}
        </>}
      </aside>
    </div>
    <footer><a href="tel:1930"><Phone size={18}/> Financial fraud? Call 1930</a><Link to="/learn">Explore scam guides ↗</Link></footer>
  </main>
}

