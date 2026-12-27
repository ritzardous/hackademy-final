const cases = [
  {
    title: 'Concert ticket', tag: 'Admit one',
    goal: 'Show friends the artist and city. Keep your ticket usable only by you.',
    fields: [['Artist', 'Neon Monsoon'], ['Entry code', 'PASS-7KM4'], ['City', 'Pune'], ['Booking ID', 'TKT-8492']],
    hide: [1,3], why: 'Someone could copy the entry code and reach the gate first. The booking ID also identifies your order.'
  },
  {
    title: 'Parcel label', tag: 'Express delivery',
    goal: 'Recommend the shop and show what you bought. Keep delivery details private.',
    fields: [['Deliver to', '12 Sample Lane, Flat 6'], ['Shop', 'Paper Kite Books'], ['Mobile', '+91 ••••• 64218'], ['Contents', 'Sketchbook']],
    hide: [0,2], why: 'A partial number paired with a home address gives a fake courier details to quote when calling you.'
  },
  {
    title: 'Payment receipt', tag: 'UPI · Paid',
    goal: 'Show the fundraiser and your donation amount. Keep your personal payment details private.',
    fields: [['Cause', 'School library'], ['Amount', '₹750'], ['Your UPI ID', 'reader@demo'], ['Transaction ID', 'UPI 048 327 190']],
    hide: [2,3], why: 'A transaction reference can make a fake support call sound convincing. Your UPI ID also gives strangers a way to identify you.'
  },
  {
    title: 'First day at work', tag: 'Staff pass',
    goal: 'Announce your role and company. Keep staff identifiers off social media.',
    fields: [['Badge number', 'EMP-2907'], ['Role', 'Designer'], ['Desk extension', 'Ext. 348'], ['Company', 'Paper Kite Studio']],
    hide: [0,2], why: 'Internal numbers can help an impersonator sound like a colleague. Check the background of a real badge photo too.'
  },
  {
    title: 'A new connection', tag: 'Wi-Fi settings',
    goal: 'Share the network speed and signal strength. Keep others from joining your network.',
    fields: [['Link speed', '300 Mbps'], ['Signal', 'Excellent'], ['Join code', 'WIFI-DEMO-92'], ['Password', 'sample-only!']],
    hide: [2,3], why: 'A join code can carry the same credentials as a password. Covering just the password may still let someone connect.'
  }
]

function grade(answers) {
  if (!Array.isArray(answers) || answers.length !== cases.length) return null
  let points = 0
  for (const [index, choice] of answers.entries()) {
    if (!Array.isArray(choice) || choice.some(id => !Number.isInteger(id) || id < 0 || id >= cases[index].fields.length)) return null
    const hidden = new Set(choice)
    if (cases[index].hide.every(id => hidden.has(id))) points += hidden.size === cases[index].hide.length ? 20 : 10
  }
  return points
}

async function postGame(req, res) {
  const points = grade(req.body.answers)
  if (points === null) return res.sendStatus(400)
  const User = require('./models/User')
  const player = await User.findByIdAndUpdate(req.player._id, [
    { $set: {
      'bestScores.privacy': { $max: [points, { $ifNull: ['$bestScores.privacy', 0] }] },
      gamesPlayed: { $add: ['$gamesPlayed', 1] }, lastPlayed: '$$NOW'
    } },
    { $set: { score: { $add: ['mcq','phishing','linkDecoder','practiceCall','privacy'].map(
      id => ({ $ifNull: ['$bestScores.' + id, 0] })
    ) } } }
  ], { new: true }).select('score bestScores.privacy')
  if (!player) return res.sendStatus(401)
  res.json({ points, best: player.bestScores.privacy, total: player.score })
}

module.exports = { cases, grade, postGame }
