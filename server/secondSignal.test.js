const test = require('node:test')
const assert = require('node:assert/strict')
const { briefings, review } = require('./secondSignal')

test('Second Signal grades verification and response separately', () => {
  const full = [[1, 0], [0, 1], [2, 2], [1, 1], [0, 2]]
  assert.deepEqual(review(full).map(item => item.points), [20, 20, 20, 20, 20])
  assert.deepEqual(review([[0, 0], [0, 0], ...full.slice(2)]).map(item => item.points), [10, 10, 20, 20, 20])
  assert.equal(review([[3, 0], ...full.slice(1)]), null)
  assert.equal(review([[1, '0'], ...full.slice(1)]), null)
  assert.equal(review(full.slice(1)), null)
  assert.equal(briefings.length, 5)
  assert.ok(briefings.every(item => !('check' in item) && !('action' in item)))
})
