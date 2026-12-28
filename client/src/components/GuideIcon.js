import React from 'react'
import {
  MonitorSmartphone, MailOpen, AudioLines, PackageOpen, QrCode,
  Fingerprint, Landmark, Siren, Smartphone, Contact, Briefcase, TrendingUp
} from 'lucide-react'

const topics = {
  fakeTool: [Smartphone, '#ffae99', '#ffede6'],
  shares: [TrendingUp, '#bba3fa', '#efe9ff'],
  benefits: [Landmark, '#ffd367', '#fff5d7'],
  bot: [MonitorSmartphone, '#93cefa', '#e5f3ff'],
  privacy: [Fingerprint, '#94e2be', '#e7f7ee'],
  pairing: [MonitorSmartphone, '#94e2be', '#e7f7ee'],
  invitation: [MailOpen, '#ffae99', '#ffede6'],
  voice: [AudioLines, '#bba3fa', '#efe9ff'],
  delivery: [PackageOpen, '#ffd367', '#fff5d7'],
  parking: [QrCode, '#93cefa', '#e5f3ff'],
  rental: [Landmark, '#c0f75b', '#f0fad9'],
  arrest: [Siren, '#ffae99', '#ffede6'],
  payment: [Smartphone, '#c0f75b', '#f0fad9'],
  identity: [Contact, '#93cefa', '#e5f3ff'],
  job: [Briefcase, '#ffd367', '#fff5d7'],
  phishing: [TrendingUp, '#bba3fa', '#efe9ff']
}

export default function GuideIcon({ kind, className }) {
  const [Icon, accent, tint] = topics[kind]
  return (
    <span className={className} style={{ '--accent': accent, '--tint': tint, color: 'var(--art-ink, #242129)' }} aria-hidden="true">
      <Icon size={34} strokeWidth={2.1} />
    </span>
  )
}
