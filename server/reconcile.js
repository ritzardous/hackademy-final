function reconcile(text, result) {
  const risks = new Set(result.risks)
  const parts = text.toLowerCase().split(/[,।.!?;]|\b(?:but|lekin|par maine|aur phir)\b/)
  const sharing = parts.filter(part => /screen[ -]?(?:share|sharing)|share(?:d|ing)? (?:my |the )?screen|स्क्रीन शेयर/.test(part))
  const refused = /nahi|nhi|nahin|नहीं|mana kar|refused|didn.t|did not|never|asked me to|bola tha|karne ko|karu kya/
  if (sharing.some(part => !refused.test(part) && /kiya|ki thi|kar di|kar diya|ki hai|chalu|shared|sharing now|started|किया|कर दी|की थी/.test(part))) risks.add('device')
  else if (sharing.length && sharing.every(part => refused.test(part)) && !/install|remote access|anydesk|apk|teamviewer|app download/.test(text.toLowerCase())) risks.delete('device')
  if (parts.some(part => /paise (kat|katt|cut) (gaye|gye)|पैसे कट गए/.test(part) && !/nahi|nhi|नहीं/.test(part))) risks.add('money')
  if (risks.size > 1) {
    risks.delete('message')
    risks.delete('unclear')
  }
  return { ...result, risks: [...risks] }
}
module.exports = reconcile

