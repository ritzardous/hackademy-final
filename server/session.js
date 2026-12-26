const User = require('./models/User')

module.exports = async function session(req, res, next) {
  const key = req.get('Authorization')?.match(/^Bearer ([a-f0-9]{64})$/)?.[1]
  if (!key) return res.sendStatus(401)
  const player = await User.findOne({ sessionKey: key, isActive: true }).select('username')
  if (!player) return res.sendStatus(401)
  req.player = player
  if (req.method === 'POST') {
    req.body = req.body || {}
    req.body.username = player.username
  }
  res.set('Cache-Control', 'private, no-store')
  next()
}
