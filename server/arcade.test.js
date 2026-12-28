const test = require('node:test')
const assert = require('node:assert/strict')
const { grade, award, migrate, games } = require('./arcade')
const User = require('./models/User')

test('only complete, typed answers receive a normalized score', () => {
  assert.equal(grade('phishing',[false,true,false,true,true,false,true,true]),100)
  assert.equal(grade('linkDecoder',[0,1,0,1,2,1]),100)
  assert.equal(grade('linkDecoder',[0,1,0,1,2,2]),83)
  assert.equal(grade('phishing',Array(8).fill('false')),null)
  assert.equal(grade('linkDecoder',[0,1]),null)
  assert.equal(grade('score',500),null)
})
test('all games use the same capped best and atomic scoreboard', async t => {
  let total
  t.mock.method(User, 'findOneAndUpdate', (query, pipeline) => {
    const game = query.recentRounds.$ne.split(':')[0]
    const update = pipeline[0].$set
    assert.equal(update['bestScores.' + game].$max[0],90)
    assert.deepEqual(pipeline[1].$set.score.$add.map(term => term.$ifNull[0]), games.map(id => '$bestScores.' + id))
    total = pipeline[1]
    return { select: () => ({ score:490, bestScores:{ [game]:100 } }) }
  })
  for (const game of games) {
    assert.deepEqual(await award({_id:1},game,90,'a'.repeat(32)),{points:90,best:100,total:490})
  }
  await migrate({collection:{updateMany:(filter,pipeline)=>{
    assert.equal(filter.arcadeVersion.$ne,2)
    assert.equal(pipeline[1],total)
    assert.equal(pipeline[0].$set.legacyArcade.score,'$score')
  }}})
  for (const bad of [-1,101,NaN,1.5,'100']) await assert.rejects(award({},'mcq',bad,'a'.repeat(32)))
})
test('practice call requires a legal path to a terminal choice', () => {
  const { gradeCall } = require('./controllers/practiceCall')
  assert.equal(gradeCall(['incoming','ended','safe']),100)
  assert.equal(gradeCall(['incoming','offer','request','declined']),75)
  assert.equal(gradeCall(['incoming','offer','pending','offline','confirm','approved']),0)
  assert.equal(gradeCall(['incoming','safe']),undefined)
  assert.equal(gradeCall(['incoming','offer']),undefined)
})
