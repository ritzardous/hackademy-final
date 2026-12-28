const games = ['mcq', 'phishing', 'linkDecoder', 'practiceCall', 'privacy', 'secondSignal']
const keys = {
  phishing: [false, true, false, true, true, false, true, true],
  linkDecoder: [0, 1, 0, 1, 2, 1]
}

function grade(game, answers) {
  if (!Object.hasOwn(keys, game) || !Array.isArray(answers)) return null
  const key = keys[game]
  if (answers.length !== key.length) return null
  let correct = 0
  for (const [i, answer] of answers.entries()) {
    if (game === 'phishing' ? typeof answer !== 'boolean' : ![0,1,2].includes(answer)) return null
    if (answer === key[i]) correct++
  }
  return Math.round(100 * correct / key.length)
}

const total = { $set: { score: { $add: games.map(game => ({ $ifNull: ['$bestScores.' + game, 0] })) } } }

// Legacy rounds included random bonuses and lacked a common denominator.
// Preserve earned credit up to the new cap and retain the original record.
async function migrate(User) {
  const bestScores = Object.fromEntries(games.map(game => [game,
    { $min: [100, { $max: [0, { $convert: { input: '$bestScores.' + game, to: 'int', onError: 0, onNull: 0 } }] }] }
  ]))
  await User.collection.updateMany({ arcadeVersion: { $ne: 2 } }, [
    { $set: { legacyArcade: { score: '$score', bestScores: '$bestScores' }, bestScores, arcadeVersion: 2 } },
    total
  ])
}

async function award(player, game, points, roundId, stats = {}) {
  if (!games.includes(game) || !Number.isInteger(points) || points < 0 || points > 100 ||
      typeof roundId !== 'string' || !/^[a-f0-9-]{24,64}$/i.test(roundId)) {
    throw Object.assign(new Error('Invalid round'), { status: 400 })
  }
  const key = game + ':' + roundId.toLowerCase()
  const User = require('./models/User')
  const changes = {
    ['bestScores.' + game]: { $max: [points, { $ifNull: ['$bestScores.' + game, 0] }] },
    recentRounds: { $slice: [{ $concatArrays: [{ $ifNull: ['$recentRounds', []] }, [key]] }, -64] },
    gamesPlayed: { $add: [{ $ifNull: ['$gamesPlayed', 0] }, 1] },
    lastPlayed: '$$NOW'
  }
  for (const [field, value] of Object.entries(stats)) {
    changes[field] = { [field === 'longestStreak' ? '$max' : '$add']: [{ $ifNull: ['$' + field, 0] }, value] }
  }
  const fields = 'score bestScores'
  const updated = await User.findOneAndUpdate({ _id: player._id, recentRounds: { $ne: key } },
    [{ $set: changes }, total], { new: true }).select(fields)
  const user = updated || await User.findById(player._id).select(fields)
  if (!user) throw new Error('Player unavailable')
  return { points, best: user.bestScores[game], total: user.score }
}

module.exports = { games, grade, award, migrate }
