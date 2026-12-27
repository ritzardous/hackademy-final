import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { CallRound } from './PracticeCall'
import { userAPI } from '../utils/api'
jest.mock('../utils/api', () => ({ newRound: () => 'test-round', userAPI: { practiceCall: jest.fn(() => new Promise(() => {})) } }))

test('hanging up preserves the request and replay allows independent verification', () => {
  userAPI.practiceCall.mockImplementation(() => new Promise(() => {}))
  global.IS_REACT_ACT_ENVIRONMENT = true
  const host = document.createElement('div')
  const root = createRoot(host)
  act(() => root.render(<MemoryRouter><CallRound currentUser="player" /></MemoryRouter>))
  function tap(label) {
    act(() => Array.from(host.querySelectorAll('button')).find(button => button.textContent.includes(label)).click())
  }
  tap('Answer')
  tap('Why')
  tap('Hang up')
  tap('Inspect')
  tap('Pay ₹500')
  tap('Confirm simulated')
  expect(host.textContent).toContain('left your practice account')
  tap('Try the request again')
  tap('Check my bank')
  tap('Inspect')
  tap('Decline')
  expect(host.textContent).toContain('You kept')
  expect(userAPI.practiceCall.mock.calls.map(call => call.slice(0, 3))).toEqual([['player', 'approved', 'test-round'], ['player', 'declined', 'test-round']])
  tap('Restart')
  expect(host.textContent).toContain('Unknown caller')
  act(() => root.unmount())
})




