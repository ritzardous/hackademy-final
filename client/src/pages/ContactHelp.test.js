import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { ContactHelp } from './Recovery'
jest.mock('../utils/api', () => ({ userAPI: {} }))

test('contact options and draft match the confirmed incident', () => {
  global.IS_REACT_ACT_ENVIRONMENT = true
  const host = document.createElement('div')
  const root = createRoot(host)
  act(() => root.render(<ContactHelp risks={['money']} payment="upi"/>))
  expect(host.querySelector('a[href="tel:1930"]')).toBeTruthy()
  expect(host.querySelector('a[href^="mailto:"]').href).toContain('UPI')
  act(() => root.render(<ContactHelp risks={['aadhaar','threat']}/>))
  expect(host.querySelector('a[href="tel:1930"]')).toBeNull()
  expect(host.querySelector('a[href="tel:112"]')).toBeTruthy()
  expect(host.querySelector('a[href="tel:1947"]')).toBeTruthy()
  expect(host.querySelector('a[href^="mailto:help@uidai.gov.in"]')).toBeTruthy()
  act(() => root.unmount())
})
