import { Play, Pause, RotateCcw } from "lucide-react"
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

function useNews(year) {
  const [feed, setFeed] = useState({ stories: [] })
  useEffect(() => {
    setFeed({ stories: [] })
    const controller = new AbortController()
    async function update() {
      if (document.hidden) return
      try {
        const base = process.env.NODE_ENV === 'production' ? process.env.REACT_APP_BACKEND_URL || '' : 'http://localhost:5000'
        const response = await fetch(base + '/api/radar' + (year ? '?year=' + year : ''), { signal: controller.signal })
        if (!response.ok) throw new Error()
        const data = await response.json()
        const stories = data.stories.filter(item => year || item.date >= Date.now() - 14 * 86400000).map(item => ({
          ...item, places: matches.filter(([, pattern]) => pattern.test(item.title)).map(([name]) => name)
        }))
        if (!controller.signal.aborted) setFeed({ ...data, stories, year })
      } catch {
        if (!controller.signal.aborted) setFeed(previous => ({ ...previous, stories: previous.stories.filter(item => year || item.date >= Date.now() - 14 * 86400000), stale: true }))
      }
    }
    update()
    const timer = setInterval(update, 600000)
    document.addEventListener('visibilitychange', update)
    return () => {
      controller.abort()
      clearInterval(timer)
      document.removeEventListener('visibilitychange', update)
    }
  }, [year])
  return feed.year === year || feed.stale ? feed : { stories: [] }
}

const months = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')

export default function RadarPage() {
  const [month, setMonth] = useState(11)
  const [playing, setPlaying] = useState(false)
  const [replay, setReplay] = useState(false)
  const [year, setYear] = useState(() => new Date().getFullYear())
  const feed = useNews(year)
  const live = useNews('')
  useEffect(() => {
    if (!playing || !feed.checked) return
    const timer = setTimeout(() => {
      if (month === 10) setPlaying(false)
      setMonth(month + 1)
    }, 2200)
    return () => clearTimeout(timer)
  }, [playing, month, feed.checked])

  function changeYear(value) {
    setPlaying(false)
    setReplay(false)
    setMonth(11)
    setYear(value)
    setSecurity(false)
  }

  const [security, setSecurity] = useState(false)

  const news = feed.stories.filter(item => !item.security && (!year || new Date(item.date).getUTCMonth() <= month))
  const alerts = live.stories.filter(item => item.security)
  const years = Array.from({ length: new Date().getFullYear() - 2020 }, (_, i) => new Date().getFullYear() - i)

  const [official, setOfficial] = useState(false)
  const [hover, setHover] = useState('')
  const thresholds = official ? [1, 10000, 50000, 100000, 250000] : [1, 2, 4, 7, 10]
  const count = name => official ? regions[name][0] : news.filter(item => item.places.includes(name)).length
  const stories = news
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
            if (month === 11) setMonth(0)
            setReplay(true)
            setPlaying(!playing)
          }}>
            {playing ? <Pause size={16}/> : month === 11 && replay ? <RotateCcw size={16}/> : <Play size={16}/>}
            {playing ? 'Pause' : month === 11 ? replay ? 'Replay' : 'Play ' + (year || years[0]) : 'Resume'}
          </button>
          <div className={s.track}><i style={{transform: 'scaleX(' + (year && replay ? month / 11 : 0) + ')'}} /></div>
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
          <small role="status">{status.stale ? 'Feed delayed' : status.checked ? 'Updated ' + new Date(status.checked).toLocaleTimeString('en-IN') : 'Checking feeds…'}{status.available < status.channels && ' · Partial coverage'}</small>
          <div className={s.metrics}>
            <div><b>{security ? alerts.length : stories.length}</b> Headlines</div>
            <div><b>{new Set((security ? alerts : stories).map(item => item.source)).size}</b> Sources</div>
          </div>
          <p>{security ? 'Latest global alerts · Last 14 days. Alerts are excluded from the map.' : 'Map shows sampled news mentions by region, not individual attacks.'}</p>
          {status.checked && !(security ? alerts : stories).length && <p>No matching headlines in this period. This area may still have scams.</p>}
          <div className={s.feed} key={String(security) + String(replay)}>
            {(security ? alerts : stories).map(item => <a key={item.link + item.title} className={replay && new Date(item.date).getUTCMonth() === month ? s.fresh : undefined} href={item.link} target="_blank" rel="noreferrer">
              <small>{item.source} · {new Date(item.date).toLocaleDateString('en-IN', { timeZone: 'UTC' })}</small>
              {item.title} <ArrowUpRight size={16}/>
            </a>)}
          </div>
        </>}
      </aside>
    </div>
    <footer><a href="tel:1930"><Phone size={18}/> Financial fraud? Call 1930</a><Link to="/learn">Explore scam guides ↗</Link></footer>
  </main>
}

