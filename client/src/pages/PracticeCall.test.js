import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import PracticeCall from './PracticeCall'

test('hanging up preserves the request and replay allows independent verification', () => {
  global.IS_REACT_ACT_ENVIRONMENT = true
  const host = document.createElement('div')
  const root = createRoot(host)
  act(() => root.render(<MemoryRouter><PracticeCall /></MemoryRouter>))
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
  tap('Restart')
  expect(host.textContent).toContain('Unknown caller')
  act(() => root.unmount())
})


