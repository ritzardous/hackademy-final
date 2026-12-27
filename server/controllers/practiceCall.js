const User = require('../models/User')

module.exports = async function practiceCall(req, res) {
  const { username, token, outcome } = req.body
  if (typeof username !== 'string' || typeof token !== 'string' || !token) {
    return res.sendStatus(401)
  }
  const owner = { username: username.toLowerCase(), visitorToken: token, isActive: true }
  if (outcome === undefined) {
    return res.sendStatus(await User.exists(owner) ? 204 : 401)
  }
  const points = new Map([['safe', 100], ['declined', 75], ['approved', 0]]).get(outcome)
  if (points === undefined) return res.sendStatus(400)

  const user = await User.findOneAndUpdate(owner, [
    { $set: {
      'bestScores.practiceCall': { $max: [points, { $ifNull: ['$bestScores.practiceCall', 0] }] },
      gamesPlayed: { $add: ['$gamesPlayed', 1] },
      lastPlayed: '$$NOW'
    } },
    { $set: { score: { $add: ['mcq', 'phishing', 'linkDecoder', 'practiceCall', 'privacy'].map(
      key => ({ $ifNull: ['$bestScores.' + key, 0] })
    ) } } }
  ], { new: true }).select('bestScores.practiceCall score')
  if (!user) return res.sendStatus(401)
  res.json({ points, best: user.bestScores.practiceCall, total: user.score })
}
