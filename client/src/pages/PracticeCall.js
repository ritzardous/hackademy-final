import { ARCADE_MAX_POINTS } from '../utils/arcade'
import useCallAudio from './useCallAudio'
import React, { useEffect, useState } from 'react'
import { userAPI, newRound } from '../utils/api'
import { Link } from 'react-router-dom'
import { Phone, PhoneOff, Volume2, UserRound, Smartphone, RotateCcw, ArrowUpRight, Bell, Wifi, BatteryFull, Signal, VolumeX, PhoneIncoming } from 'lucide-react'
import s from './PracticeCall.module.css'

const scenes = {
  incoming: {
    title: 'Unknown caller',
    line: '+91 ••••• ••482',
    choices: [['Decline call', 'ended'], ['Answer call', 'offer']]
  },
  offer: {
    title: 'Unknown caller',
    line: 'Hello? This is the refund desk. You cancelled an order this morning, right? I’ve just sent a request for ₹500. Did it come through?',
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
  return <CallRound currentUser={currentUser} />
}

export function CallRound({ currentUser }) {
  const [path, setPath] = useState(['incoming'])
  const [roundId, newAttempt] = useState(newRound)
  const [score, setScore] = useState(null)
  function save(outcome, route = path) {
    setScore('saving')
    userAPI.practiceCall(currentUser, outcome, roundId, route).then(setScore).catch(() => setScore('error'))
  }
  const [step, setStep] = useState('incoming')
  const scene = scenes[step]
  const voice = window.speechSynthesis
  const [sound, setSound] = useState(true)
  const [ringing, ring] = useState(false)
  const [arrived, deliver] = useState(false)
  const { play, stop } = useCallAudio()
  const incoming = step === 'incoming'
  const talking = step === 'offer' || step === 'pressure'
  const active = talking || step === 'request' || step === 'liveConfirm'
  const result = !scene.choices
  const time = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })

  useEffect(() => () => voice?.cancel(), [voice])

  useEffect(() => {
    if (!talking || arrived) return
    const timer = setTimeout(() => deliver(true), 2600)
    return () => clearTimeout(timer)
  }, [talking, arrived])

  useEffect(() => {
    if (arrived && sound && (talking || step === 'pending')) play('alert')
    // Only the arrival of the notification should trigger the chime.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [arrived])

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
    if (next === 'incoming' || next === 'offline') { setScore(null); newAttempt(newRound()) }
    const route = next === 'incoming' ? ['incoming'] : !scenes[step].choices && next === 'offline'
      ? ['incoming', 'offer', 'pending', 'offline'] : [...path, next]
    setPath(route)
    if (!scenes[next].choices) save(next, route)
    stop()
    ring(false)
    if (next === 'incoming') deliver(false)
    if (next === 'pending') deliver(true)
    if (sound && active && ['pending','offline','approved','declined'].includes(next)) play('end')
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
          <button aria-pressed={sound} onClick={() => {
            voice?.cancel()
            stop()
            ring(false)
            if (!sound && talking) read(scene.line)
            setSound(!sound)
          }}>{sound ? <Volume2 size={18}/> : <VolumeX size={18}/>}{sound ? 'Mute sound' : 'Enable sound'}</button>
          {incoming && <button onClick={() => {
            if (ringing) stop()
            else { setSound(true); play('ring') }
            ring(!ringing)
          }}><PhoneIncoming size={17}/>{ringing ? 'Silence ring' : 'Play ringtone'}</button>}
          {!incoming && <button onClick={() => choose('incoming')}><RotateCcw size={16}/> Restart</button>}
        </div>
      </div>
      <div className={s.phone} data-call={incoming || talking} data-incoming={incoming}>
        <header><span>{time}</span><Signal size={15}/><Wifi size={17}/><BatteryFull size={21}/></header>
        <div className={s.screen}>
          {active && <div className={s.live}><Phone size={15}/><CallClock /></div>}
          <div key={step} aria-live="polite" aria-atomic="true">
            {(incoming || talking) && <div className={s.avatar}><UserRound size={48}/></div>}
            {incoming && <small>Incoming call · SIM 1</small>}
            <h2>{scene.title}</h2>
            <p>{scene.line}</p>
            {['request','offline','confirm','liveConfirm'].includes(step) &&
              <div className={s.receipt}><b>₹500</b><span>From · You •• 0248</span><span>To · Refund Desk</span><span>Note · Order refund</span></div>}
            {step === 'checked' && <div className={s.receipt}><strong>Recent activity</strong><span>Today · Order #7128 · −₹500</span><span>Yesterday · Groceries · −₹210</span></div>}
            {step === 'order' && <div className={s.receipt}><strong>₹500 · Refund initiated</strong><span>Original payment method · •• 0248</span></div>}
            {step === 'approved' && <div className={s.receipt}>Refund Desk · −₹500</div>}
          </div>
          {voice && !incoming && <button className={s.listen} onClick={() => { setSound(true); read(scene.line) }}><Volume2 size={18}/> Read aloud</button>}
          {((talking && arrived) || step === 'pending') && <button className={s.notice} onClick={() => choose(talking ? 'request' : 'offline')}>
            <Bell size={20}/><span>UPI · Payment request<br/><strong>{talking ? 'Open ₹500 request' : 'Inspect request'} from Refund Desk</strong></span>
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
                {score?.best !== undefined && <strong>{score.points}/100 points · Best {score.best} · Arcade {score.total}/{ARCADE_MAX_POINTS}</strong>}
              </div>
              {step === 'approved' && <Link to="/recovery?practice=1">Practise recovery steps ↗</Link>}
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




