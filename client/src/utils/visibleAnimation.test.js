import { visibleAnimation } from './visibleAnimation'

test('canvas schedules frames only when visible and active, and resets time when paused', () => {
  let intersect
  const frames = new Map()
  let nextId = 0
  const originalObserver = global.IntersectionObserver
  global.IntersectionObserver = class {
    constructor(callback) { intersect = callback }
    observe() {}
    disconnect() {}
  }
  const request = jest.spyOn(window, 'requestAnimationFrame').mockImplementation(callback => {
    frames.set(++nextId, callback)
    return nextId
  })
  const cancel = jest.spyOn(window, 'cancelAnimationFrame').mockImplementation(id => frames.delete(id))
  const hidden = jest.spyOn(document, 'hidden', 'get').mockReturnValue(false)
  let active = true
  const render = jest.fn()
  const animation = visibleAnimation(document.createElement('div'), () => active, render)
  const advance = time => {
    const [id, callback] = frames.entries().next().value
    frames.delete(id)
    callback(time)
  }
  try {
    expect(frames.size).toBe(0)
    intersect([{ isIntersecting: true }])
    advance(100)
    advance(116)
    expect(render.mock.calls).toEqual([[0], [.016]])
    active = false
    animation.update()
    expect(frames.size).toBe(0)
    active = true
    animation.update()
    advance(1000)
    expect(render).toHaveBeenLastCalledWith(0)
    hidden.mockReturnValue(true)
    document.dispatchEvent(new Event('visibilitychange'))
    expect(frames.size).toBe(0)
    hidden.mockReturnValue(false)
    document.dispatchEvent(new Event('visibilitychange'))
    expect(frames.size).toBe(1)
    intersect([{ isIntersecting: false }])
    expect(frames.size).toBe(0)
  } finally {
    animation.dispose()
    hidden.mockRestore()
    request.mockRestore()
    cancel.mockRestore()
    global.IntersectionObserver = originalObserver
  }
})
