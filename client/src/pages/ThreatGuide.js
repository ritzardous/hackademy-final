import React, { useEffect, useState } from 'react'
import { Play, Square } from 'lucide-react'
import GuideExample, { examples } from '../components/GuideExample'
import ArticleLayout from '../components/ArticleLayout'
import GuideIcon from '../components/GuideIcon'
import styles from '../styles/ArticlePage.module.css'

export const guides = [
  {
    slug: 'whatsapp-device-linking',
    kind: 'pairing',
    title: 'WhatsApp account takeover',
    summary: 'A friend sends a photo link. Why does viewing it require linking a device?',
    story: 'A cousin sends you a link after a family function. The page asks for your mobile number. Then WhatsApp asks you to link a device. You still have your phone and your chats look normal.',
    clue: 'Linking a device lets another screen access your account. Someone could read messages and ask your contacts for money while you continue using WhatsApp. A familiar sender may have lost control of their own account.',
    check: 'Close the page. Call your cousin using a number you already know. Ask them to send the photo directly. Only approve a link when you started the process on a device you control.',
    recovery: 'Open WhatsApp settings or the three-dot menu and choose Linked devices. Tap any unfamiliar session and log it out. Warn your contacts by phone to ignore recent money requests. Turn on two-step verification in Account settings.',
    source: 'CERT-In · WhatsApp device linking',
    url: 'https://www.cert-in.org.in/s2cMainServlet?VLCODE=CIAD-2025-0055&pageid=PUBVLNOTES02'
  },
  {
    slug: 'wedding-invitation-app',
    kind: 'invitation',
    title: 'Fake wedding invitations',
    summary: 'A digital invitation asks you to install an Android app. Learn to spot the difference between a card and an installer.',
    story: 'A wedding card arrives in a group chat. You tap the attachment expecting a picture. Android asks whether you want to install an app. The file name ends in .apk.',
    clue: 'An APK is a package for installing Android software. An invitation app that asks to read text messages or notifications could expose bank alerts and one-time passwords. Even a wedding photo on the icon tells you little about what the app does.',
    check: 'Cancel the installation. Ask the family for the venue and date in a plain message or photo. If you only downloaded the file, delete it from Downloads without opening it.',
    recovery: 'If you installed it, disconnect the phone from Wi-Fi and mobile data. Use a different trusted device to contact your bank and change affected passwords. Get help removing the app if its icon has disappeared. Tell the group which attachment to avoid.',
    source: 'CERT-In · SpyMax Android alert',
    url: 'https://www.cert-in.org.in/s2cMainServlet?VACODE=CIVA-2025-2216&pageid=PUBVA01'
  },
  {
    slug: 'ai-voice-emergency',
    kind: 'voice',
    title: 'AI voice calls from “family”',
    summary: 'When a voice sounds like someone you love, how do you check an emergency money request?',
    story: 'You hear what sounds like your son on a new number. He sounds shaken. He says he has had an accident and needs you to pay someone immediately. He asks you to keep it between you.',
    clue: 'AI can imitate a familiar voice from an audio sample. A convincing voice and a family nickname can feel reassuring. The pressure to keep everyone else out of the conversation makes checking harder.',
    check: 'Say “I’ll call you back.” Hang up and dial the saved number yourself. If there is no answer, call someone who may be with him. If you believe someone is in immediate danger, contact local emergency services directly.',
    recovery: 'If you sent money, contact your bank immediately. Keep the call time, number and payment receipt. Let the person being impersonated know so they can warn the family. Agree together on who else to call next time.',
    source: 'US Federal Trade Commission · Family emergency calls',
    url: 'https://consumer.ftc.gov/consumer-alerts/2023/03/scammers-use-ai-enhance-their-family-emergency-schemes'
  },
  {
    slug: 'parcel-redelivery',
    kind: 'delivery',
    title: 'The ₹5 redelivery text',
    summary: 'A parcel is on its way and a text asks for a tiny fee. Check which delivery the message actually refers to.',
    story: 'You ordered a gift yesterday. A text says your flat number is missing and asks for ₹5 to reschedule delivery. The page shows a courier logo and asks for your full card details.',
    clue: 'The small amount makes it easy to rush. The information you type can be worth much more than ₹5. A message that happens to arrive while you are expecting a parcel may have gone to many people.',
    check: 'Open the shopping app yourself. Choose the order and look at its tracking history. If the status is unclear, contact support from that order. Leave the text link closed even if you really did forget the flat number.',
    recovery: 'If you typed card details, contact the bank using the number on your card and ask it to secure the card. Check for unfamiliar charges. If you entered a password you reuse elsewhere, change it on those accounts too.',
    source: 'US Federal Trade Commission · Delivery texts',
    url: 'https://consumer.ftc.gov/consumer-alerts/2025/04/think-text-message-usps-it-could-be-scam'
  },
  {
    slug: 'parking-qr-stickers',
    kind: 'parking',
    title: 'Swapped parking QR codes',
    summary: 'A sticker on a parking sign can quietly change where your money goes.',
    story: 'At a car park you scan the code beside the printed fee. Your phone opens a page asking for card details. Looking closer, you see the edge of another code underneath the sticker.',
    clue: 'A QR code can open a website or fill in payment details. Someone can cover the original sign with their own code. A familiar location can make the destination feel trustworthy.',
    check: 'Close the page. Ask at the staffed counter how to pay or use the parking app you already know. For a UPI payment, compare the recipient and amount on your screen with what the operator confirms before paying.',
    recovery: 'If you only scanned the code, close the page and alert the operator. If you entered payment details or sent money to the wrong recipient, contact your bank promptly. Save the receipt and a photo of the sign if safe.',
    source: 'US Federal Trade Commission · Parking QR codes',
    url: 'https://consumer.ftc.gov/consumer-alerts/2026/09/see-qr-code-parked-somewhere-dont-scan-ityet'
  },
  {
    slug: 'bank-account-rental',
    kind: 'rental',
    title: 'Renting out your bank account',
    summary: 'A side job offers commission for moving money through your account. Learn why the bank may come looking for you.',
    story: 'A recruiter offers ₹300 for every ₹10,000 you receive and pass on. They call it payment processing. You can keep your phone and never have to share a password.',
    clue: 'The money could belong to someone who was cheated. A person whose account moves stolen money is sometimes called a money mule. The transfer record points back to your account even if someone else chose the destination.',
    check: 'Refuse to move strangers’ funds through your personal account. If an unexpected credit arrives, ask your bank to investigate. Let the bank handle any reversal, especially if the sender wants a refund to a different account.',
    recovery: 'Stop forwarding money. Leave any remaining funds untouched and contact your bank’s fraud team. Save the offer, chat history and transaction references so you can explain who gave you instructions.',
    source: 'Reserve Bank of India · BE(A)WARE, Money mules',
    url: 'https://www.rbi.org.in/commonman/Upload/english/Content/PDFs/English%20BEAWARE.pdf#page=19'
  }
]

export default function ThreatGuide({ guide }) {
  const [reading, setReading] = useState(false)
  const voice = window.speechSynthesis
  useEffect(() => () => voice?.cancel(), [voice, guide])
  const example = examples[guide.kind]
  const sections = [
    ['Imagine this', guide.story],
    ['What gives it away?', guide.clue],
    [example.lesson, example.detail],
    ['How to check', guide.check],
    ['If you already acted', guide.recovery],
    ['What would you do?', example.question]
  ]
  const help = 'In India, call 1930 immediately for financial cyber fraud and file a report at cybercrime.gov.in.'
  function toggleReading() {
    voice.cancel()
    setReading(false)
    if (reading) return
    const speech = new SpeechSynthesisUtterance([guide.title, ...sections.flat(), example.answer, help].join('. ').replace(/₹/g, 'rupees '))
    speech.lang = 'en-IN'
    speech.rate = 0.9
    speech.onend = speech.onerror = () => setReading(false)
    setReading(true)
    voice.speak(speech)
  }

  return (
    <ArticleLayout>
      <div className={styles.articleHero}>
        <GuideIcon kind={guide.kind} className={styles.articleIcon} />
        <h1>{guide.title}</h1>
        <p>{guide.summary}</p>
        {voice && window.SpeechSynthesisUtterance &&
          <button className={styles.readAloudButton} onClick={toggleReading}>
            {reading ? <Square size={18} /> : <Play size={18} />}
            {reading ? 'Stop reading' : 'Read aloud'}
          </button>}
      </div>
      <div className={styles.bentoGrid}>
        {sections.map(([heading, body]) => (
          <section key={heading} className={styles.bentoCard}>
            <h2>{heading}</h2>
            <p>{body}</p>
            {body === guide.story && <GuideExample kind={guide.kind} />}
            {body === guide.check && guide.kind === 'rental' && (
              <figure className={styles.example}>
                <a href="/images/learn/mules.png"><img src="/images/learn/mules.png" alt="Reserve Bank of India advisory on money mules and precautions" loading="lazy" /></a>
                <figcaption>How money moves through a rented account · <a href={guide.url}>Reserve Bank of India, BE(A)WARE, page 19</a></figcaption>
              </figure>
            )}
            {body === example.question && (
              <details className={styles.answer}>
                <summary>Check your answer</summary>
                <p>{example.answer}</p>
              </details>
            )}
          </section>
        ))}
        <section className={styles.bentoCard}>
          <h2>Reporting in India</h2>
          <p>For financial cyber fraud, call <a href="tel:1930">1930</a> immediately and file a report at <a href="https://cybercrime.gov.in/">cybercrime.gov.in</a>.</p>
          <p>Further reading · <a href={guide.url}>{guide.source}</a></p>
        </section>
      </div>
    </ArticleLayout>
  )
}



