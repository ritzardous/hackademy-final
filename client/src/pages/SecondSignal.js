import { ARCADE_MAX_POINTS } from '../utils/arcade'
import React, { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, AudioLines, Check, CircleHelp, Inbox, Mail, MessageSquare, Phone, Radio, RotateCcw, Search, Send } from 'lucide-react'
import { newRound, userAPI } from '../utils/api'
import s from './SecondSignal.module.css'

const channelIcons = [AudioLines, MessageSquare, Phone, Mail, Mail]

export default function SecondSignal() {
  const [cases, setCases] = useState(null)
  const [loadAttempt, retryLoad] = useState(0)
  const [loadFailed, setLoadFailed] = useState(false)
  const [answers, setAnswers] = useState([])
  const [check, setCheck] = useState(null)
  const [result, setResult] = useState(null)
  const [saveFailed, setSaveFailed] = useState(false)
  const roundId = useRef(null)
  const heading = useRef(null)
  const finding = useRef(null)
  const current = cases?.[answers.length]
  const ChannelIcon = channelIcons[answers.length] || Inbox

  useEffect(() => {
    let active = true
    userAPI.signalCases().then(data => {
      if (!Array.isArray(data) || !data.length) throw new Error('Cases unavailable')
      if (active) setCases(data)
    }).catch(() => { if (active) setLoadFailed(true) })
    return () => { active = false }
  }, [loadAttempt])

  useEffect(() => {
    if (answers.length) heading.current?.focus()
  }, [answers.length])

  useEffect(() => {
    if (check !== null) finding.current?.focus()
  }, [check])

  async function submit(submission) {
    setSaveFailed(false)
    try {
      setResult(await userAPI.finishSignal(submission, roundId.current))
    } catch {
      setSaveFailed(true)
    }
  }

  function choose(action) {
    if (check === null) return
    const submission = [...answers, [check, action]]
    setAnswers(submission)
    setCheck(null)
    if (submission.length === cases.length) {
      roundId.current = newRound()
      submit(submission)
    }
  }

  function restart() {
    setResult(null)
    setCheck(null)
    setAnswers([])
  }

  return <section className={s.page}>
    <header className={s.top}>
      <Link to="/games"><ArrowLeft size={17} /> Arcade</Link>

    </header>
    <div className={s.masthead}>
      <div>
        <h1>Second <span>Signal</span></h1>
        <p className={s.intro}>One check per case. Make it count.</p>
      </div>

    </div>

    {!cases ? <div className={s.panel} role="status">
      {loadFailed ? <><p>The case files couldn’t load.</p><button className={s.primary} onClick={() => { setLoadFailed(false); retryLoad(value => value + 1) }}>Retry</button></> : 'Opening the case files…'}
    </div> : current ? <>
      <div className={s.console}>
        <header className={s.caseBar}>
          <strong><Radio size={18} aria-hidden="true" /> Case {answers.length + 1} of {cases.length}</strong>
          <ol className={s.progress} aria-label="Case progress">
            {cases.map(({ title }, index) => <li key={title} aria-current={index === answers.length ? 'step' : undefined} data-done={index < answers.length}>
              {index < answers.length ? <Check size={14} aria-label={`Case ${index + 1} complete`} /> : index + 1}
            </li>)}
          </ol>
        </header>
        <div className={s.desk} key={current.title}>
        <article className={s.inbox} data-case={answers.length}>
          <div className={s.sender}>
            <div className={s.channel}><ChannelIcon size={22} strokeWidth={1.8} aria-hidden="true" /></div>
            <span>{current.sender}</span>
          </div>
          <h2 ref={heading} tabIndex={-1}>{current.title}</h2>
          <div className={s.message}><p>{current.message}</p></div>
          <small>Simulation · No real messages or payments</small>
        </article>
        <section className={s.investigation} aria-label="Investigation">
          <ol className={s.signalPath} aria-label="Investigation steps">
            <li data-state="complete"><Inbox size={15} /> Request</li>
            <li data-state={check === null ? 'current' : 'complete'} aria-current={check === null ? 'step' : undefined}><Search size={15} /> Verify</li>
            <li data-state={check === null ? 'waiting' : 'current'} aria-current={check !== null ? 'step' : undefined}><Send size={15} /> Decide</li>
          </ol>
          {check === null ? <>
            <h3><Search size={21} /> What will you check?</h3>
            <div className={s.choices}>{current.checks.map(([label], index) =>
              <button key={label} onClick={() => setCheck(index)}>{label}<ArrowRight size={17} /></button>
            )}</div>
          </> : <>
            <div className={s.finding}><div className={s.findingLabel}><Radio size={15} /> What came back</div>
              <h3 ref={finding} tabIndex={-1}>{current.checks[check][0]}</h3>
              <p>{current.checks[check][1]}</p>
            </div>
            <h3>What will you do?</h3>
            <div className={s.choices}>{current.actions.map((label, index) =>
              <button key={label} onClick={() => choose(index)}>{label}<ArrowRight size={17} /></button>
            )}</div>
          </>}
        </section>
        </div>
      </div>
    </> : <section className={s.panel}>
      <h2 ref={heading} tabIndex={-1}><CircleHelp size={23} aria-hidden="true" /> Case review</h2>
      {result ? <>
        <p className={s.score}>{result.points}<small> / 100</small></p>
        <p>Personal best {result.best}/100 · Arcade {result.total}/{ARCADE_MAX_POINTS}</p>
        <div className={s.reviews}>{result.reviews.map(item => <details key={item.title} open={item.points < 20}>
          <summary>{item.title} <b>{item.points}/20</b></summary>
          <p>{item.lesson}</p>
          {item.yourCheck !== item.bestCheck && <p><b>Your check:</b> {item.yourCheck}<br /><b>Better check:</b> {item.bestCheck}</p>}
          {item.yourAction !== item.bestAction && <p><b>Your decision:</b> {item.yourAction}<br /><b>Better decision:</b> {item.bestAction}</p>}
        </details>)}</div>
        <div className={s.links}><button className={s.primary} onClick={restart}><RotateCcw size={17} /> Play again</button><Link to="/leaderboard">Leaderboard ↗</Link></div>
      </> : <>
        <p role="status">{saveFailed ? 'Your round is complete. The score couldn’t be saved.' : 'Saving your score…'}</p>
        {saveFailed && <button className={s.primary} onClick={() => submit(answers)}>Retry saving</button>}
      </>}
    </section>}
  </section>
}
