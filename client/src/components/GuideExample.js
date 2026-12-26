import { artwork, sourceFor } from '../pages/aiGuides'
import React from 'react'

import styles from '../styles/ArticlePage.module.css'

export const examples = {
  pairing: {
    lesson: 'Why your phone still works',
    detail: 'Think of WhatsApp Web on a shared computer. You can keep chatting on your phone while another person sees the conversation on that computer. That is why waiting for your phone to stop working can leave you unaware of the problem.',
    question: 'A friend asks for ₹2,000 in the same chat where you spoke yesterday. Would sending a reply asking “Is it really you?” settle it?',
    answer: 'Anyone reading the chat can reply. Make a regular phone call to your friend’s saved number. If they deny the request, tell them to check Linked devices.'
  },
  invitation: {
    lesson: 'What an invitation could see',
    detail: 'Imagine a bank message appearing briefly at the top of your screen. An app with permission to read notifications may see that message too. It can happen even if you never type a bank password into the invitation.',
    question: 'You tapped the attachment and saw an installation screen. You pressed Cancel. Did you give the app access to your messages?',
    answer: 'Cancelling at the installation prompt stops that installation. Delete the downloaded file. If you remember installing it earlier, follow the recovery steps below.'
  },
  voice: {
    lesson: 'A plan for the first minute',
    detail: 'When you hear distress, it is hard to remember a list of warning signs. Practise one sentence with your family: “I’m going to hang up and call you back.” Decide who lives or works nearby and save their number today.',
    question: 'The caller knows your daughter’s school and her pet’s name. Would you transfer money to a new account?',
    answer: 'Those details may be visible in posts or family chats. Check through your daughter’s usual number or a trusted person nearby. You can start arranging help while you check.'
  },
  delivery: {
    lesson: 'Follow the order you placed',
    detail: 'Start with the shop where you paid. Find the product, the delivery address and the tracking number together. If the order went to a family member, check which address you used before making changes. A logo on a separate page cannot answer those questions.',
    question: 'The courier text arrived ten minutes after a real dispatch alert. Does that timing prove both came from the shop?',
    answer: 'No. Check whether the order itself shows a delivery problem. Even if it does, resolve it through the shopping app or the courier’s independently verified contact.'
  },
  parking: {
    lesson: 'Read the last screen before paying',
    detail: 'A shop may use the proprietor’s name for payments. That makes a mismatch worth checking before you pay. Ask the attendant to tell you the registered name and fee before you show them your screen. If the answer is unclear, use the staffed counter.',
    question: 'You scanned a sticker and a browser opened. You closed it without entering anything. Have you already paid?',
    answer: 'Opening a page alone does not authorise a UPI payment. Check your transaction history if you are unsure. Show the sticker to the operator so they can inspect it.'
  },
  rental: {
    lesson: 'Follow one transfer',
    detail: 'Suppose ₹10,000 comes in and you send ₹9,700 to a different person. Your statement now connects two people you have never met. If the first person reports fraud, your bank may ask why you received their money. The recruiter’s promise to take responsibility cannot explain the transactions for you.',
    question: 'Someone says they paid you by mistake. They send a screenshot and ask you to return the money to their brother. What would you check first?',
    answer: 'Check your own account for the credit. Even if it is there, ask the bank to handle the issue. A fresh transfer to another person creates a separate payment.'
  }
}

export default function GuideExample({ kind }) {
  const [file, credit, alt, caption] = kind === 'invitation'
    ? ['spy1', 'Cyber Swachhta Kendra', 'Wedding invitation with an APK attachment', 'This invitation ends in .apk. Opening the installer can add software to your Android phone.']
    : artwork[kind]
  const url = kind === 'invitation' ? 'https://www.csk.gov.in/alerts/SpyMax_android_malware.html' : sourceFor(file)
  return (
    <figure className={styles.example}>
      <a href={'/images/learn/' + file + '.webp'} target="_blank" rel="noreferrer">
        <img src={'/images/learn/' + file + '.webp'} alt={alt} loading="lazy" />
      </a>
      <figcaption>{caption} <a href={url}>{credit} · {alt} ↗</a></figcaption>
    </figure>
  )
}
