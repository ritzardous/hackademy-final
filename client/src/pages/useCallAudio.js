import { useEffect, useRef } from 'react'

// Browsers require a user gesture before the speaker can be activated.
export default function useCallAudio() {
  const audio = useRef(null)
  const ringing = useRef(null)

  function stop() {
    clearInterval(ringing.current)
    if (audio.current) audio.current.close().catch(() => {})
    audio.current = null
  }

  function play(cue) {
    stop()
    const Audio = window.AudioContext || window.webkitAudioContext
    if (!Audio) return
    try {
      const ctx = new Audio()
      audio.current = ctx
      function tone(hz, delay, length) {
        const osc = ctx.createOscillator()
        const level = ctx.createGain()
        const start = ctx.currentTime + delay
        osc.frequency.value = hz
        level.gain.setValueAtTime(0, start)
        level.gain.linearRampToValueAtTime(.055, start + .012)
        level.gain.exponentialRampToValueAtTime(.0001, start + length)
        osc.connect(level).connect(ctx.destination)
        osc.start(start)
        osc.stop(start + length)
      }
      if (cue === 'ring') {
        const ring = () => {
          for (const time of [0, .38]) {
            tone(440, time, .34)
            tone(480, time, .34)
          }
        }
        ring()
        ringing.current = setInterval(ring, 2900)
      } else if (cue === 'alert') {
        tone(740, 0, .18)
        tone(988, .12, .32)
      } else {
        tone(420, 0, .17)
        tone(420, .22, .17)
      }
    } catch {
      stop()
    }
  }
  useEffect(() => {
    const hide = () => { if (document.hidden) stop() }
    document.addEventListener('visibilitychange', hide)
    return () => {
      document.removeEventListener('visibilitychange', hide)
      stop()
    }
  }, [])
  return { play, stop }
}
