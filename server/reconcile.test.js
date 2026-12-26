const test = require('node:test')
const assert = require('node:assert/strict')
const reconcile = require('./reconcile')
for (const text of ['maine screen share kiya', 'screen sharing kar di', 'मैंने स्क्रीन शेयर किया', 'I shared my screen']) {
  test(text, () => assert.deepEqual(reconcile(text, {risks:['money']}).risks,['money','device']))
}
for (const text of ['screen share nahi kiya', 'screen share karne ko bola', 'I refused to share my screen']) {
  test(text, () => assert.deepEqual(reconcile(text, {risks:['device','message']}).risks,['message']))
}
