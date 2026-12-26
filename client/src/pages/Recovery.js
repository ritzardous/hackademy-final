import React, { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ShieldCheck, ArrowRight, PhoneCall, Printer, RotateCcw, Sparkles, Lock, Wallet, CreditCard, Smartphone, KeyRound, ExternalLink, Check, Square, Fingerprint, AlertTriangle, FileText, Signal, PhoneOff, Pencil, ClipboardList } from 'lucide-react'
import { userAPI } from '../utils/api'
import s from './Recovery.module.css'

const steps = {
  device: ['End screen sharing and hang up. Switch off Wi-Fi and mobile data. Use a different trusted phone for your bank and reports. Do not open payment apps while someone can see the screen.', 'If you installed an app, note its name and check Accessibility, notification access and device administrator permissions. Get trusted help removing unfamiliar access. If you only shared a screen, check which codes or accounts were visible and secure them from another device.'],
  bank: ['Contact your bank using the number printed on your card or inside its official app. Ask it to secure the affected payment methods and check recent transfers.'],
  money: ['Call 1930 immediately in India to report financial cyber fraud. Keep the transaction reference and the acknowledgement number.', 'Complete your report at cybercrime.gov.in. Keep copies of receipts and messages.'],
  password: ['From a trusted device, change the affected password and any reused passwords. Secure your email first if it was affected.', 'Sign out unfamiliar devices, check recovery details and turn on two-step verification.'],
  message: ['Close the page or end the call. Check the claim independently through the original app or a saved contact.', 'Save the message as evidence, then report and block the sender. Watch for unexpected account alerts.']
}

const labels = {
  money: ['Money was taken or sent', Wallet],
  bank: ['Bank details, PIN or OTP shared', CreditCard],
  device: ['App installed or screen shared', Smartphone],
  password: ['Password shared or locked out', KeyRound],
  phone: ['Phone lost or stolen', PhoneOff],
  sim: ['SIM stopped working unexpectedly', Signal],
  identity: ['ID documents shared or misused', FileText],
  aadhaar: ['Aadhaar details exposed', Fingerprint],
  threat: ['Threats or blackmail', AlertTriangle]
}

export default function Recovery() {
  const [params, setParams] = useSearchParams()
  const practice = params.get('practice') === '1'
  const [stage, go] = useState(practice ? 'plan' : 'start')
  const [description, write] = useState('')

  const [risks, select] = useState(practice ? ['money'] : [])
  const [done, mark] = useState([])
  const [notice, notify] = useState('')
  const [account, setAccount] = useState('other')
  const [access, setAccess] = useState('unknown')
  const [email, setEmail] = useState(false)
  const [more, expand] = useState(false)
  const [payment, setPayment] = useState('other')
  const [pressure, setPressure] = useState('unknown')
  const tasks = planFor(risks, account, access, email, payment, pressure)
  const financial = risks.includes('money') || risks.includes('bank')
  const login = risks.includes('password')
  const busy = stage === 'loading'

  function reset() {
    setParams({}, { replace: true })
    go('start')
    select([])
    mark([])
    write('')
    notify('')

    expand(false)
    setPressure('unknown')
    setPayment('other')
    setAccount('other')
    setAccess('unknown')
    setEmail(false)
  }

  async function analyse() {
    const clean = description.replace(/\S+@\S+|https?:\/\/\S+|[\d०-९]+/gi, '[removed]')
    go('loading')
    try {
      const data = await userAPI.recovery(clean)

      setPressure(data.pressure)
      setPayment(data.channel)
      setAccount(data.account || 'other')
      setAccess(data.access || 'unknown')
      setEmail(Boolean(data.emailRisk))
      const detected = Object.keys(labels).filter(key => data.risks.includes(key))
      if ((data.access === 'lost' || data.emailRisk) && !detected.includes('password')) detected.push('password')
      expand(detected.some(id => Object.keys(labels).indexOf(id) >= 4))
      select(detected)
      notify(detected.length ? 'Check the highlighted items and add anything missed.' : 'Choose everything that happened so we can tailor your steps.')
    } catch (error) {
      if (error.response?.status === 429) {
        notify('Three checks per minute. You can choose your answers below now, or use Start over after a minute to retry.')
      } else {
        notify('Analysis unavailable. Select what happened to build your plan here.')
      }
    }
    write('')
    show('review')
  }

  function show(next) {
    go(next)
    window.scrollTo(0, 0)
  }

  if (stage === 'finished') return <section className={s.page}>
    <div className={s.card}>
      <ShieldCheck size={42}/>
      <h1>Thanks for checking in.</h1>
      <p>{practice ? 'Practice complete.' : 'Keep your complaint reference somewhere safe. Checking off a plan does not confirm that the incident is resolved.'}</p>
      <button onClick={() => show('plan')}>Return to my plan</button>
      <Link to="/" onClick={reset}>Finish and go home ↗</Link>
    </div>
  </section>
  return <section className={s.page}>
    <header className={s.heading}>
      <h1>Recovery <span>Coach</span></h1>
      {stage !== 'start' && !busy && <button onClick={reset}><RotateCcw size={16}/> Start over</button>}
    </header>
    {!practice && <div className={s.urgent}>
      <PhoneCall size={20}/><span><b>Lost money in India?</b> Call your bank and <a href="tel:1930">1930</a> immediately.</span>
      <a href="https://cybercrime.gov.in/">Report fraud ↗</a>
    </div>}
    <div className={s.grid}>
      <div className={s.card}>
        {stage === 'start' || busy ? <>
          <h2>Tell us what happened</h2>
          <p>What did you click or share? What changed afterwards?</p>
          <textarea disabled={busy} aria-label="Describe the incident" maxLength={500} value={description} onChange={e => write(e.target.value)} placeholder="I got a refund link, entered my PIN and saw a debit alert…"/>
          <small>English, Hindi or Hinglish · Leave out names, passwords, codes and account numbers.</small>
          <details><summary>How AI uses your description</summary>We remove digits and common links before sending text to Groq. Other personal information may remain. Use the private route to keep your answers on this device.</details>
          <div className={s.actions}>
            <button className={s.primary} disabled={busy || !description.trim()} onClick={analyse}><Sparkles size={19}/>{busy ? 'Reading…' : 'Analyse incident'}</button>
            <button disabled={busy} onClick={() => show('review')}><Lock size={16}/> Answer privately</button>
          </div>
        </> : stage === 'review' ? <>
          <h2><ClipboardList size={24}/> What was affected?</h2>
          <p role="status">{notice || 'Choose all that apply. Include anything you’re unsure about.'}</p>
          <div className={s.options}>{Object.entries(labels).slice(0, more ? undefined : 4).map(([id,[label,Icon]]) => {

            const active = risks.includes(id)
            return <button key={id} aria-pressed={active} onClick={() => select(active ? risks.filter(k => k !== id) : [...risks,id])}>
              <Icon size={21}/>{label}{active ? <Check size={18}/> : <Square size={16}/>}
            </button>
          })}</div>
          <button aria-expanded={more} onClick={() => expand(!more)}>{more ? 'Show fewer options' : 'More situations · Phone, SIM, ID or threats'} {more ? '−' : '+'}</button>
          {!more && risks.some(id => Object.keys(labels).indexOf(id) >= 4) && <small>Also selected: {risks.slice().filter(id => Object.keys(labels).indexOf(id) >= 4).map(id => labels[id][0]).join(', ')}</small>}
          {financial && <label>Payment method
            <select value={payment} onChange={e => setPayment(e.target.value)}>
              <option value="other">Other or unsure</option><option value="upi">UPI</option><option value="card">Card</option>
            </select>
          </label>}
          {login && <>
            <label>Which account needs help?
              <select value={account} onChange={e => setAccount(e.target.value)}>
                {Object.entries(services).map(([id,item]) => <option value={id} key={id}>{item.name}</option>)}
              </select>
            </label>
            <label>Can you still sign in?
              <select value={access} onChange={e => setAccess(e.target.value)}>
                <option value="unknown">I’m unsure</option><option value="lost">No, I’m locked out</option><option value="retained">Yes, I still have access</option>
              </select>
            </label>
            {account !== 'google' && <label><input type="checkbox" checked={email} onChange={e => setEmail(e.target.checked)}/>My email password or inbox may also be exposed</label>}
          </>}
          <button className={s.primary} onClick={() => show('plan')}>{risks.length ? 'See my recovery plan' : 'Only a message or link? See next steps'} <ArrowRight size={18}/></button>
        </> : <>
          <h2>{practice ? 'Practice only · Simulated payment' : 'Your recovery plan'}</h2>
          <strong>{done.length} of {tasks.length} actions checked</strong>
          <progress max={tasks.length} value={done.length}/>
          {tasks.map(([title,detail,url],i) => <article key={title}>
            <label><input type="checkbox" checked={done.includes(title)} onChange={e => mark(e.target.checked ? [...done,title] : done.filter(t => t !== title))}/>{i+1}. {title}</label>
            <p>{detail}</p>
            {url && !practice && <a href={url} target="_blank" rel="noreferrer">{new URL(url).hostname} <ExternalLink size={14}/></a>}
          </article>)}
          {!practice && <ContactHelp risks={risks} payment={payment} account={account}/>}
          {done.length === tasks.length && <p>Keep your reference numbers and check for new alerts. Completing this list doesn’t confirm that recovery succeeded.</p>}
          <div className={s.actions}>
            {!practice && <button onClick={() => { mark([]); show('review') }}><Pencil size={17}/> Edit answers</button>}
            <button className={s.primary} onClick={() => window.print()}><Printer size={18}/> Print or save PDF</button>
          </div>
          <button className={s.primary} onClick={() => show('finished')}><Check size={19}/> Done, thanks</button>
        </>}
      </div>
      <aside>
        <ShieldCheck size={34}/>
        {risks.includes('threat') && !practice && <><h2>Are you safe right now?</h2><p>If you’re in immediate danger in India, call <a href="tel:112">112</a>. Ask someone you trust to stay with you.</p></>}
        {practice ? <><h2>Practice session</h2><p>Rehearse these steps without making calls or filing a report.</p></> :
          financial ? <><h2>What to say to your bank</h2><p>“I suspect fraud. Please secure my payment methods, check recent transfers and give me a complaint reference.”</p><a className={s.call} href="tel:1930"><PhoneCall size={18}/> Call 1930</a></> :
          login ? <><h2>Protect your contacts</h2><p>Use another channel to tell friends:</p><p>“Someone may be using my account. Please ignore requests for payments, links or codes from me until I call you.”</p></> :
          <><h2>Start with one safe move</h2><p>End the call or close the link. If someone can see your screen, use a different trusted phone to get help.</p></>}
        {!practice && stage === 'start' && <button disabled={busy} onClick={() => { select(['money']); show('plan') }}><Wallet size={18}/> Money was taken <ArrowRight size={16}/></button>}
        {!practice && <Link to="/learn">Explore scam guides ↗</Link>}
      </aside>
    </div>
  </section>
}

const services = {
  instagram: { name: 'Instagram', url: 'https://www.instagram.com/hacked/', help: 'Choose the hacked account option and enter your username. If you cannot receive a login link, follow the identity checks offered in the app.' },
  google: { name: 'Google / Gmail', url: 'https://accounts.google.com/signin/recovery', help: 'Use a familiar device and location. Answer the recovery questions and use the last password you remember if asked.' },
  facebook: { name: 'Facebook', url: 'https://www.facebook.com/hacked', help: 'Open the recovery page on a device you used for Facebook before. Follow the prompts to identify your profile.' },
  whatsapp: { name: 'WhatsApp', url: 'https://faq.whatsapp.com/', help: 'Open WhatsApp on your own phone and register your number again. Enter the SMS code only inside WhatsApp. If asked for an unfamiliar PIN, follow the in-app recovery instructions.' },
  other: { name: 'Another account', help: 'Open the original app yourself and choose Forgot password. If the recovery address changed, use the provider’s compromised account help page.' }
}

export function planFor(risks, account = 'other', access = 'unknown', email = false, channel = '', pressure = 'unknown') {
  const has = key => risks.includes(key)
  const tasks = []
  const service = services[account] || services.other
  if (has('threat')) tasks.push(['Get to safety', 'If you are in immediate danger in India, call 112 now. End the call if safe. Do not pay, send more images or meet the person. Ask someone you trust to stay with you.'])
  if (has('device') && !has('phone')) tasks.push(['Stop remote access', steps.device[0]])
  if (has('bank') || has('money')) tasks.push(['Secure your payment methods now', steps.bank[0]])
  if (has('money')) {
    tasks.push(['Report the transfer immediately', steps.money[0]], ['File your complaint online', steps.money[1], 'https://cybercrime.gov.in/'])
    if (channel === 'upi') tasks.push(['Find the UPI reference', 'On a safe device, open payment history and select the debit. Save the UPI reference, recipient ID, amount and time. Use Help on that transaction to report fraud. If you approved a payment believing it was a refund, say exactly that to the bank.'])
    if (channel === 'card') tasks.push(['Identify the card charge', 'Use the issuer’s official app to block the affected card. Record the merchant, time and amount. Ask the issuer to open a dispute and confirm the deadline and reference number.'])
  }
  if (has('phone') || has('sim')) {
    tasks.push(['Secure your mobile number', 'Call your operator from another phone using its official contact details. Ask it to check for an unauthorised SIM replacement, suspend the affected SIM and arrange a replacement.'])
    if (!has('money') && !has('bank')) tasks.push(['Check accounts linked to your number', 'Reach your bank through its official app or card number. Ask it to check for unauthorised activity and secure mobile banking while you recover your number.'])
  }
  if (has('phone')) tasks.push(['Lock the missing phone', 'From another trusted device, use Google Find Hub or Apple Find My to mark the phone as lost. Avoid confronting anyone at the location.'],
    ['Report the missing handset', 'File a police report. Keep a copy, the phone’s IMEI from its box or invoice and your replacement SIM ready. Choose Block Lost Mobile on Sanchar Saathi.', 'https://www.sancharsaathi.gov.in/'])
  if (has('threat')) tasks.push(['Keep a record of the threats', 'Save sender handles, dates, demands and message links privately. Avoid copying or forwarding intimate images. Report the account to the platform and, if safe, block it.', 'https://cybercrime.gov.in/'])
  if (has('threat') && pressure === 'authority') tasks.push(['Verify the claimed police contact', 'Police do not place you under digital arrest by video. Contact your local station independently. Keep the claimed station, officer name, call time and demands for your complaint.', 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2020570'])
  if (has('password')) {
    if (email && account !== 'google') tasks.push(['Secure your inbox first', 'Use a trusted device. Change your email password, check recovery numbers and remove unfamiliar forwarding rules. If locked out, start with your email provider’s recovery page.'])
    if (access !== 'retained') tasks.push(['Recover access to ' + service.name, service.help, service.url])
    if (account !== 'whatsapp') tasks.push(['Replace the exposed password', 'Once signed in, set a unique password from the official app. Change it anywhere else you reused it. Never send a reset code to a helper.'])
    tasks.push(['Check who still has access', 'Review signed-in devices and sign out sessions you do not recognise. Check your recovery phone and email. Turn on two-step verification.'])
    if (account === 'whatsapp') tasks.push(['Review WhatsApp linked devices', 'On Android open the three-dot menu, or on iPhone open Settings. Tap Linked devices, log out unfamiliar sessions and warn group admins about requests sent in your name.'])
    if (account === 'instagram') tasks.push(['Review Instagram access', 'Open Accounts Centre → Password and security → Where you’re logged in. Select Instagram and remove unknown sessions. Check Personal details → Contact info for changes to your email or phone.'], ['Check for messages sent in your name', 'Review sent chats, profile changes and posts. Warn friends through another channel. Save evidence before removing unfamiliar activity.'])
    if (account === 'google') tasks.push(['Check Gmail settings', 'Review forwarding, filters and delegated access. Remove rules you did not create that redirect or hide incoming mail.', 'https://support.google.com/accounts/answer/6294825'])
  }
  if (has('aadhaar')) tasks.push(['Check Aadhaar activity', 'Open myAadhaar and review Authentication History. If you suspect biometric misuse, consider locking biometrics. This affects fingerprint, iris and face checks. Call UIDAI on 1947 for help.', 'https://myaadhaar.uidai.gov.in/'])
  if (has('identity') || has('aadhaar')) tasks.push(['Check for unfamiliar mobile connections', 'Use Know Mobile Connections in Your Name on Sanchar Saathi. Flag numbers you never requested and keep the report ID.', 'https://www.sancharsaathi.gov.in/'],
    ['Document identity misuse', 'Record which documents you shared and when. If you see a loan or account you never opened, dispute it directly with the institution and report the misuse.', 'https://cybercrime.gov.in/'])
  if (has('device') && !has('phone')) tasks.push(['Check the device before reconnecting', steps.device[1]])
  if (!risks.length) tasks.push(['Check what the link changed', 'If you only opened a page, close it and check Downloads for unexpected files. If you entered login details, installed anything or approved a payment, edit your answers now to get those steps.'])
  if (!risks.length) tasks.push(['Verify the request', steps.message[0]], ['Keep a record', steps.message[1]])
  tasks.push(['Keep evidence and watch for follow-ups', 'Save screenshots, dates and complaint references privately. Ignore anyone demanding a fee or a verification code to recover your account or money.'])
  return tasks
}


export function ContactHelp({ risks, payment, account }) {
  const [feedback, setFeedback] = useState('')
  const has = id => risks.includes(id)
  const method = { upi: 'UPI', card: 'card' }[payment] || '[payment method]'
  const draft = [
    'I would like to report suspected cyber fraud on [date] at [time] in [city].',
    ...risks.map(id => labels[id][0] + '.'),
    has('threat') && 'The sender threatened [what was threatened] and demanded [what they wanted].',
    has('sim') && 'Mobile service stopped at [time]. My operator reference is [reference].',
    has('money') && 'Payment: ' + method + ', amount [amount], transaction reference [reference].',
    has('password') && account !== 'other' && 'Affected service: ' + services[account].name + '.',
    'The contact started through [app or call]. I have [messages, receipts or screenshots].',
    'Please record my report and provide a reference number and next steps.'
  ].filter(Boolean).join('\n')

  async function copy() {
    try {
      await navigator.clipboard.writeText(draft)
      setFeedback('Copied. Fill in the brackets before sharing.')
    } catch {
      setFeedback('Select the text above and copy it manually.')
    }
  }

  return <section className={s.contacts}>
    <h2>Reach an official in India</h2>
    <p>Choose the route that fits. You can take the same notes to your nearest police station.</p>
    <div className={s.routes}>
      {(has('money') || has('bank')) && <a href="tel:1930"><PhoneCall size={18}/> 1930 · Financial fraud</a>}
      {has('threat') && <a href="tel:112"><PhoneCall size={18}/> 112 · Immediate danger</a>}
      <a href="https://cybercrime.gov.in/" target="_blank" rel="noreferrer"><ExternalLink size={18}/> File a cybercrime report</a>
      {has('aadhaar') && <>
        <a href="tel:1947"><PhoneCall size={18}/> UIDAI · 1947</a>
        <a href="mailto:help@uidai.gov.in?subject=Aadhaar%20assistance&body=I%20suspect%20Aadhaar%20misuse.%20Please%20guide%20me%20on%20checking%20my%20authentication%20history.">Email UIDAI ↗</a>
      </>}
    </div>
    <details>
      <summary>Already reported? Find your state officer</summary>
      <p>If the response to your Report &amp; Track complaint was inadequate, find your state or Union Territory in the official directory. Use its phone or email and include your acknowledgement number.</p>
      <a href="https://www.cybercrime.gov.in/webform/crime_nodalgrivancelist.aspx" target="_blank" rel="noreferrer">State and UT contacts ↗</a>
    </details>
    <h3>What to say or write</h3>
    <p className={s.script}>{draft}</p>
    <small>Replace the brackets yourself. Use a verified address. Never include passwords, PINs, OTPs or full ID numbers. Opening email does not file a complaint.</small>
    <div className={s.actions}>
      <button onClick={copy}><ClipboardList size={17}/> Copy statement</button>
      <a href={'mailto:?subject=Suspected%20cyber%20fraud&body=' + encodeURIComponent(draft)}>Open email draft ↗</a>
    </div>
    <small role="status">{feedback}</small>
  </section>
}
