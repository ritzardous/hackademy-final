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
  const points = gradeCall(req.body.path)
  if (points === undefined || req.body.path.at(-1) !== outcome) return res.sendStatus(400)
  res.json(await require('../arcade').award(req.player, 'practiceCall', points, req.body.roundId))
}

const transitions = {
  incoming: ['ended','offer'],
  ended: ['safe'],
  offer: ['pressure','pending','request'],
  pressure: ['pending','request'],
  pending: ['checked','order','offline'],
  checked: ['order','offline'],
  order: ['safe','offline'],
  request: ['declined','liveConfirm','offline'],
  liveConfirm: ['request','approved','offline'],
  offline: ['declined','confirm','checked'],
  confirm: ['offline','approved']
}

function gradeCall(path) {
  if (!Array.isArray(path) || path[0] !== 'incoming' || path.length > 256) return undefined
  for (let i = 1; i < path.length; i++) {
    if (!transitions[path[i - 1]]?.includes(path[i])) return undefined
  }
  return new Map([['safe',100],['declined',75],['approved',0]]).get(path.at(-1))
}
module.exports.gradeCall = gradeCall
