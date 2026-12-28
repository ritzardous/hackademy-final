import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import SecondSignal from './SecondSignal'
import { newRound, userAPI } from '../utils/api'

jest.mock('../utils/api', () => ({
  newRound: jest.fn(() => 'round-id'),
  userAPI: { signalCases: jest.fn(), finishSignal: jest.fn() },
}))

test('the player checks evidence before deciding and retries with the same round ID', async () => {
  newRound.mockReturnValue('round-id')
  userAPI.signalCases.mockResolvedValue([{
    title: 'Case file', sender: 'Inbox', message: 'An unexpected payment request.',
    checks: [['Call a known number', 'They did not request money.']],
    actions: ['Hold payment'],
  }])
  userAPI.finishSignal.mockRejectedValueOnce(new Error('Connection lost')).mockResolvedValueOnce({
    points: 100, best: 100, total: 100, reviews: [],
  })
  const host = document.createElement('div')
  document.body.appendChild(host)
  const root = createRoot(host)
  const original = global.IS_REACT_ACT_ENVIRONMENT
  global.IS_REACT_ACT_ENVIRONMENT = true

  async function click(label) {
    const button = [...host.querySelectorAll('button')].find(node => node.textContent === label)
    expect(button).toBeDefined()
    await act(async () => button.click())
  }

  try {
    await act(async () => root.render(
      <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><SecondSignal /></MemoryRouter>
    ))
    expect(host.textContent).not.toContain('Hold payment')
    await click('Call a known number')
    expect(document.activeElement.textContent.trim()).toBe('Call a known number')
    expect(host.textContent).toContain('They did not request money.')
    await click('Hold payment')
    await click('Retry saving')
    expect(newRound).toHaveBeenCalledTimes(1)
    expect(userAPI.finishSignal.mock.calls).toEqual([[[[0, 0]], 'round-id'], [[[0, 0]], 'round-id']])
    expect(host.textContent).toContain('Personal best 100/100')
  } finally {
    await act(async () => root.unmount())
    host.remove()
    global.IS_REACT_ACT_ENVIRONMENT = original
  }
})
