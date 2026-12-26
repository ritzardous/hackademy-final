import React, { useEffect, useState } from 'react'
import { userAPI } from '../utils/api'
import { Link, Navigate } from 'react-router-dom'
import { Phone, PhoneOff, Volume2, UserRound, Smartphone, RotateCcw, ArrowUpRight, Bell, Wifi, BatteryFull } from 'lucide-react'
import s from './PracticeCall.module.css'

const scenes = {
  incoming: {
    title: 'Unknown caller',
    line: '+91 ••••• ••482',
    choices: [['Decline call', 'ended'], ['Answer call', 'offer']]
  },
  offer: {
    title: 'Unknown caller',
    line: 'Hello, I’m calling about your cancelled order. Your ₹500 refund is ready. Can you see the request on your phone?',
    choices: [['“Why do I need to approve a refund?”', 'pressure'], ['Hang up', 'pending']]
  },
  pressure: {
    title: 'Unknown caller',
    line: 'It’s a confirmation. Please stay on the line while you open it.',
    choices: [['Hang up', 'pending']]
  },
  pending: {
    title: 'Call ended',
    line: 'The call has ended. Your payment request is still pending.',
    choices: [['Check my bank app', 'checked'], ['Open my shopping app', 'order']]
  },
  checked: {
    title: 'My bank',
    line: 'No incoming ₹500 credit appears in your recent transactions.',
    choices: [['Check order in shopping app', 'order'], ['Inspect request', 'offline']]
  },
  order: {
    title: 'My orders',
    line: 'Order #7128 was cancelled. Your refund is processing automatically. No action needed.',
    choices: [['Leave request alone', 'safe'], ['Review pending request', 'offline']]
  },
  ended: {
    title: 'Call declined',
    line: 'You let an unfamiliar call go. You can check the refund through the shopping app you used to place the order.',
    choices: [['Open my shopping app', 'safe']]
  },
  safe: {
    title: 'My orders',
    line: 'Order #7128 · Refund processing. You checked the original order without relying on the caller.'
  },
  confirm: {
    title: 'Confirm transfer',
    line: 'Send ₹500 from your account to Refund Desk? This is a practice payment.',
    choices: [['Go back', 'offline'], ['Confirm simulated transfer', 'approved']]
  },
  approved: {
    title: 'Payment sent',
    line: '₹500 left your practice account. The caller promised money coming in, but the payment screen said “Pay”. Check the recipient before confirming.'
  },
  declined: {
    title: 'Request declined',
    line: 'You kept your ₹500. “Refund” was only a note. The Pay button would send money to Refund Desk. You can check the original order yourself.'
  }
}

function payment(onCall) {
  return {
    title: 'Payment request',
    line: 'Refund Desk is requesting ₹500 from you.',
    choices: [
      ['Decline request', 'declined'],
      ['Pay ₹500', onCall ? 'liveConfirm' : 'confirm'],
      onCall ? ['Hang up and keep checking', 'offline'] : ['Check my bank app', 'checked']
    ]
  }
}
scenes.request = payment(true)
scenes.offline = payment(false)
scenes.liveConfirm = { ...scenes.confirm, choices: [
  ['Go back', 'request'], ['Confirm simulated transfer', 'approved'], ['Hang up', 'offline']
] }

function CallClock() {
  const [seconds, setSeconds] = useState(0)
  useEffect(() => {
    const start = Date.now()
    const timer = setInterval(() => setSeconds(Math.floor((Date.now() - start) / 1000)), 1000)
    return () => clearInterval(timer)
  }, [])
  const pad = n => String(n).padStart(2, '0')
  return <span>On call · {pad(Math.floor(seconds / 60))}:{pad(seconds % 60)}</span>
}

export default function PracticeCall({ currentUser }) {
  const [status, setStatus] = useState('loading')
  useEffect(() => {
    if (!currentUser) return
    let mounted = true
    userAPI.practiceCall(currentUser).then(() => {
      if (mounted) setStatus('ready')
    }).catch(error => {
      if (mounted) setStatus(error.response?.status === 401 ? 'login' : 'error')
    })
    return () => { mounted = false }
  }, [currentUser])

  if (!currentUser || status === 'login') return <Navigate replace to="/username" state={{ from: '/practice-call' }} />
  if (status === 'error') return <div className={s.practice}><button onClick={() => window.location.reload()}>Couldn’t verify login. Retry</button></div>
  if (status === 'loading') return <p role="status">Checking your login…</p>
  return <CallRound currentUser={currentUser} />
}

export function CallRound({ currentUser }) {
  const [score, setScore] = useState(null)
  function save(outcome) {
    setScore('saving')
    userAPI.practiceCall(currentUser, outcome).then(setScore).catch(() => setScore('error'))
  }
  const [step, setStep] = useState('incoming')
  const scene = scenes[step]
  const voice = window.speechSynthesis
  const [sound, setSound] = useState(Boolean(voice))
  const incoming = step === 'incoming'
  const talking = step === 'offer' || step === 'pressure'
  const active = talking || step === 'request' || step === 'liveConfirm'
  const result = !scene.choices
  const time = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })

  useEffect(() => () => voice?.cancel(), [voice])

  function read(message) {
    voice?.cancel()
    if (!voice || !window.SpeechSynthesisUtterance) return
    const speech = new SpeechSynthesisUtterance(message.replace(/₹500/g, '500 rupees'))
    speech.lang = 'en-IN'
    speech.rate = 0.9
    voice.speak(speech)
  }

  function choose(next) {
    voice?.cancel()
    if (next === 'incoming' || next === 'offline') setScore(null)
    if (!scenes[next].choices) save(next)
    setStep(next)
    if (sound && next !== 'incoming') read(scenes[next].line)
  }

  return (
    <section className={incoming ? s.practice : s.practice + ' ' + s.started}>
      <div className={s.intro}>
        <strong><Smartphone size={18}/> Practice call · UPI</strong>
        <h1>Where’s my <span>refund?</span></h1>
        <p>You cancelled a ₹500 order this morning. Now your phone is ringing.</p>
        <small>Tap inside the phone to respond. All payments are simulated.</small>
        <div className={s.tools}>
          {voice && <button onClick={() => {
            voice.cancel()
            if (!sound) read(scene.line)
            setSound(!sound)
          }}>{sound ? 'Mute voice' : 'Enable voice'}</button>}
          {!incoming && <button onClick={() => choose('incoming')}><RotateCcw size={16}/> Restart</button>}
        </div>
      </div>
      <div className={s.phone}>
        <header><span>{time}</span><Wifi size={17}/><BatteryFull size={21}/></header>
        <div className={s.screen}>
          {active && <div className={s.live}><Phone size={15}/><CallClock /></div>}
          <div key={step} aria-live="polite" aria-atomic="true">
            {(incoming || talking) && <div className={s.avatar}><UserRound size={48}/></div>}
            {incoming && <small>Incoming mobile call</small>}
            <h2>{scene.title}</h2>
            <p>{scene.line}</p>
            {['request','offline','confirm','liveConfirm'].includes(step) &&
              <div className={s.receipt}><b>₹500</b><span>From · You •• 0248</span><span>To · Refund Desk</span><span>Note · Order refund</span></div>}
            {step === 'checked' && <div className={s.receipt}><strong>Recent activity</strong><span>Today · Order #7128 · −₹500</span><span>Yesterday · Groceries · −₹210</span></div>}
            {step === 'order' && <div className={s.receipt}><strong>₹500 · Refund initiated</strong><span>Original payment method · •• 0248</span></div>}
            {step === 'approved' && <div className={s.receipt}>Refund Desk · −₹500</div>}
          </div>
          {voice && !incoming && <button className={s.listen} onClick={() => read(scene.line)}><Volume2 size={18}/> Read aloud</button>}
          {(talking || step === 'pending') && <button className={s.notice} onClick={() => choose(talking ? 'request' : 'offline')}>
            <Bell size={20}/><span>UPI · Pending<br/><strong>{talking ? 'Open ₹500 request' : 'Inspect request'} from Refund Desk</strong></span>
          </button>}
          <div className={incoming ? s.ring : s.actions}>
            {scene.choices?.map(([label, next]) =>
              <button key={next} className={label.startsWith('Hang') || next === 'ended' ? s.end : ''} onClick={() => choose(next)}>
                {incoming && (next === 'ended' ? <PhoneOff/> : <Phone/>)}
                {label}
              </button>
            )}
            {result && <>
              <div role="status">
                {score === 'saving' && 'Saving score…'}
                {score === 'error' && <button onClick={() => save(step)}>Score not saved. Retry</button>}
                {score?.best !== undefined && <strong>{score.points}/100 points · Best {score.best} · Total {score.total}</strong>}
              </div>
              <Link to="/leaderboard">Leaderboard</Link>
              {step !== 'safe' && <button onClick={() => choose('offline')}>Try the request again</button>}
              <button onClick={() => choose('incoming')}>Restart practice</button>
              <Link to="/learn/upi-payment-scams">Read the UPI guide <ArrowUpRight size={18}/></Link>
            </>}
          </div>
        </div>
      </div>
    </section>
  )
}



