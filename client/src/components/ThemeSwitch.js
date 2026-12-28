import React, { useRef, useState } from 'react'
import { Moon, Sun } from 'lucide-react'
import styles from './ThemeSwitch.module.css'

export default function ThemeSwitch() {
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme === 'dark')
  const busy = useRef(false)

  function toggle(event) {
    if (busy.current) return
    const button = event.currentTarget
    const root = document.documentElement
    const next = !dark
    const apply = () => {
      root.dataset.theme = next ? 'dark' : 'light'
      setDark(next)
      try { localStorage.setItem('hackademy-theme', root.dataset.theme) } catch {}
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      apply()
      return
    }

    button.animate?.([
      { transform: 'scale(1)' },
      { transform: 'scale(1.17,.78) rotate(-7deg)', offset: .32 },
      { transform: 'scale(.96,1.09) rotate(3deg)', offset: .68 },
      { transform: 'scale(1)' }
    ], { duration: 310, easing: 'ease-out' })

    if (!document.startViewTransition) {
      apply()
      return
    }
    const rect = button.getBoundingClientRect()
    const x = rect.left + rect.width / 2
    const y = rect.top + rect.height / 2
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
    busy.current = true
    const transition = document.startViewTransition(apply)
    transition.ready.then(() => {
      root.animate({ clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + radius + 'px at ' + x + 'px ' + y + 'px)'] },
        { duration: 520, easing: 'cubic-bezier(.22,.72,.2,1)', pseudoElement: '::view-transition-new(root)' })
    }).catch(() => {})
    transition.finished.finally(() => { busy.current = false }).catch(() => {})
  }

  return (
    <button type="button" role="switch" aria-label="Dark mode" aria-checked={dark} onClick={toggle} className={styles.switch}>
      <Sun size={14} aria-hidden="true" />
      <Moon size={14} aria-hidden="true" />
      <span aria-hidden="true" />
    </button>
  )
}
