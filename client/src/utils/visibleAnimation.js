// Schedule canvas frames only while the canvas can be seen and has work to do.
export function visibleAnimation(element, shouldRender, render) {
  let visible = false
  let frame = null
  let previousTime = null

  function update() {
    if (visible && !document.hidden && shouldRender()) {
      if (frame === null) frame = requestAnimationFrame(tick)
      return
    }
    if (frame !== null) cancelAnimationFrame(frame)
    frame = null
    previousTime = null
  }

  function tick(time) {
    frame = null
    const delta = previousTime === null ? 0 : Math.min((time - previousTime) / 1000, .05)
    previousTime = time
    render(delta)
    update()
  }

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    update()
  })
  observer.observe(element)
  document.addEventListener('visibilitychange', update)

  return {
    update,
    dispose() {
      observer.disconnect()
      document.removeEventListener('visibilitychange', update)
      visible = false
      update()
    }
  }
}
