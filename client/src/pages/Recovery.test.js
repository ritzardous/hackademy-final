import { planFor } from './Recovery'
jest.mock('../utils/api', () => ({ userAPI: {} }))
test('Instagram lockout starts at official recovery unless email was exposed', () => {
  expect(planFor(['password'], 'instagram', 'lost')[0][2]).toBe('https://www.instagram.com/hacked/')
  expect(planFor(['password'], 'instagram', 'lost', true)[0][0]).toMatch(/inbox/)
  expect(planFor(['password'], 'instagram', 'retained')[0][0]).toMatch(/Replace/)
})
test('remote payment fraud prioritises disconnecting and reporting', () => {
  const tasks = planFor(['money','bank','device'], 'other', 'unknown', false, 'upi')
  expect(tasks[0][0]).toMatch(/remote/)
  expect(tasks[2][1]).toContain('1930')
  expect(tasks.flat().join(' ')).toContain('UPI')
})

test('lost phones and SIM failures share one carrier action', () => {
  const plan = planFor(['phone','sim','device'])
  expect(plan.filter(([title]) => title.includes('mobile number'))).toHaveLength(1)
  expect(plan[0][0]).toContain('mobile number')
  expect(plan.flat().join(' ')).toContain('IMEI')
})
test('threats take priority and identity exposure stays separate from payments', () => {
  const plan = planFor(['threat','identity','aadhaar'])
  expect(plan[0][1]).toContain('112')
  expect(plan.flat().join(' ')).toContain('myAadhaar')
  expect(plan.flat().join(' ')).not.toContain('1930')
})
test('authority threats include independent verification', () => {
  expect(planFor(['threat','aadhaar'],'other','unknown',false,'other','authority').flat().join(' ')).toContain('local station')
})
