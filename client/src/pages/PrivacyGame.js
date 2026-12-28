import { ARCADE_MAX_POINTS } from '../utils/arcade'
import React, { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, RotateCcw, Ticket, Package, CheckCircle, Contact, Wifi, Globe, EyeOff, Check, AlertCircle, Pencil } from 'lucide-react'
import { userAPI, newRound } from '../utils/api'
import s from './PrivacyGame.module.css'

const designs = {
  'Concert ticket': [Ticket, 'Finally seeing my favourite band live! 🎸', 'Gate B   /   7:30 PM   /   General entry'],
  'Parcel label': [Package, 'My new sketchbook just arrived!', 'Surface   /   0.45 kg   /   Prepaid'],
  'Payment receipt': [CheckCircle, 'Did my bit for the school library 📚', 'Payment successful   ·   Today, 10:42 am'],
  'First day at work': [Contact, 'First day at the new office!', 'Employee access   /   Main campus'],
  'A new connection': [Wifi, 'New Wi-Fi is finally up and running!', 'Connected   ·   5 GHz']
}

export default function PrivacyGame() {
  const [rounds, load] = useState(null)
  const [answers, record] = useState([])
  const [hidden, cover] = useState([])
  const [attempt, setAttempt] = useState(null)
  const [roundId, newAttempt] = useState(newRound)
  const [score, save] = useState(null)
  const heading = useRef(null)
  useEffect(() => {
    let active = true
    userAPI.privacyRounds().then(data => {
      if (active) load(data)
    }).catch(() => { if (active) load([]) })
    return () => { active = false }
  }, [])
  useEffect(() => {
    if (answers.length || attempt) heading.current?.focus()
  }, [answers, attempt])

  if (!rounds) return <p role="status">Preparing your first post…</p>
  if (!rounds.length) return <button onClick={() => window.location.reload()}>Retry loading the game</button>
  const round = rounds[answers.length]
  const [Icon, caption, note] = round ? designs[round.title] || [Ticket,round.title,round.tag] : []
  const missed = round?.hide.filter(id => !hidden.includes(id))
  const extra = hidden.filter(id => !round?.hide.includes(id))
  const list = ids => ids.map(id => round.fields[id][0]).join(', ')
  const ready = attempt && !missed.length && !extra.length
  const points = attempt && round?.hide.every(id => attempt.includes(id)) ? attempt.length === round?.hide.length ? 20 : 10 : 0

  function next() {
    const submission = [...answers, attempt]
    record(submission)
    cover([])
    setAttempt(null)
    if (submission.length === rounds.length) {
      userAPI.finishPrivacy(submission, roundId).then(save).catch(() => save('error'))
    }
  }

  return <section className={s.page}>
    <header className={s.bar}>
      <Link to="/games">← Arcade</Link>
      {round && <b>Post {answers.length + 1} of {rounds.length}</b>}
    </header>
    <h1>Before you <span>post.</span></h1>
    {round ? <div className={s.grid}>
      <div className={s.intro}>
        <div className={s.progress}>{rounds.map((item,i) => <i key={item.title} data-active={i <= answers.length}/>)}</div>
        <h2 ref={heading} tabIndex={-1}>{round.goal}</h2>
        {!attempt && <p>Tap anything private to hide it. Tap again to uncover it.</p>}
      </div>
      <div className={s.post}>
        <header><span>You</span><Globe size={15}/> Public draft</header>
        <p>{caption}</p>
        <div className={s.photo} key={round.title}>
          <div className={s.document} data-type={answers.length}>
            <strong><Icon size={24}/>{round.tag}</strong>
            <small>{note}</small>
            {round.fields.map(([name,value],id) => {
              const covered = hidden.includes(id)
              return <button key={name} aria-pressed={covered}
                aria-label={name + ', ' + (covered ? 'covered' : value)}
                onClick={() => cover(covered ? hidden.filter(i => i !== id) : [...hidden,id])}>
                <span>{name}</span>
                <b>{covered ? <><EyeOff size={16}/> Hidden</> : value}</b>
              </button>
            })}
          </div>
        </div>
        <small>Practice preview · Nothing is published</small>
      </div>
      <div className={s.feedback}>
        {attempt && <div role="status">
          <h3>{ready ? <Check/> : <AlertCircle/>}{ready ? 'Ready to share' : 'One more look'}</h3>
          {!!missed.length && <p>Cover: <b>{list(missed)}</b></p>}
          {!!extra.length && <p>Uncover: <b>{list(extra)}</b></p>}
          <p>{round.why}</p>
          <strong>First try · +{points} points</strong>
        </div>}
        {!attempt ? <button className={s.cta} onClick={() => setAttempt(hidden)}>Check my post <ArrowRight size={19}/></button> :
          ready ? <button className={s.cta} onClick={next}>{answers.length === rounds.length - 1 ? 'See results' : 'Next post'} <ArrowRight size={19}/></button> :
          <p className={s.hint}><Pencil size={16}/> Tap the fields on the post to fix your draft.</p>}
      </div>
    </div> : <div className={s.feedback} role="status">
      <h2 ref={heading} tabIndex={-1}>{!score ? 'Saving…' : score === 'error' ? 'Score could not be saved' : score.points + ' / 100 points'}</h2>
      {score?.best !== undefined && <p>Personal best · {score.best} &nbsp; Arcade · {score.total}/{ARCADE_MAX_POINTS}</p>}
      <p>Before sharing a real picture, open the finished copy and zoom in. Check the corners, codes and background too.</p>
      <button className={s.cta} disabled={!score} onClick={() => { newAttempt(newRound()); record([]); save(null) }}><RotateCcw size={18}/> Play again</button>
      <Link to="/leaderboard">Leaderboard ↗</Link>
    </div>}
  </section>
}

