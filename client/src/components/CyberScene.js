import React, { useEffect, useRef, useState } from 'react'
import { visibleAnimation } from '../utils/visibleAnimation'
import { KeyRound, LockKeyhole, ShieldCheck } from 'lucide-react'
import styles from '../styles/LandingPage.module.css'

// The hero content and CSS fallback work independently of the WebGL chunk.
export default function CyberScene({ paused }) {
  const hostRef = useRef(null)
  const pauseRef = useRef(paused)
  const animationRef = useRef(null)
  const toggleLockRef = useRef(null)
  const [ready, setReady] = useState(false)
  const [lockState, setLockState] = useState('locked')
  useEffect(() => {
    pauseRef.current = paused
    animationRef.current?.update()
  }, [paused])
  useEffect(() => {
    const host = hostRef.current
    let disposed = false
    let cleanup = () => {}
    import('three').then(THREE => {
      if (disposed) return
      let renderer
      try { renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' }) } catch { return }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
      renderer.setClearColor(0x000000, 0)
      renderer.domElement.setAttribute('aria-hidden', 'true')
      host.appendChild(renderer.domElement)
      const scene = new THREE.Scene()
      const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 30)
      camera.position.set(0, 0.25, 8.5)
      scene.add(new THREE.HemisphereLight(0xffffff, 0x52642a, 2.8))
      const frontLight = new THREE.DirectionalLight(0xffffff, 4)
      frontLight.position.set(-3, 5, 6)
      scene.add(frontLight)
      const rim = new THREE.DirectionalLight(0xa99aff, 3)
      rim.position.set(4, 1, -2)
      scene.add(rim)
      const lock = new THREE.Group()
      scene.add(lock)
      const green = new THREE.MeshStandardMaterial({ color: 0xc2ff4a, roughness: 0.26, metalness: 0.28 })
      const dark = new THREE.MeshStandardMaterial({ color: 0x242721, roughness: 0.4, metalness: 0.35 })
      const chrome = new THREE.MeshStandardMaterial({ color: 0xdddde4, roughness: 0.22, metalness: 0.65 })
      const shape = new THREE.Shape()
      const w = 1.04, h = 0.79, r = 0.23
      shape.moveTo(-w + r, -h)
      shape.lineTo(w - r, -h)
      shape.quadraticCurveTo(w, -h, w, -h + r)
      shape.lineTo(w, h - r)
      shape.quadraticCurveTo(w, h, w - r, h)
      shape.lineTo(-w + r, h)
      shape.quadraticCurveTo(-w, h, -w, h - r)
      shape.lineTo(-w, -h + r)
      shape.quadraticCurveTo(-w, -h, -w + r, -h)
      const body = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.55, bevelEnabled: true, bevelSegments: 4, steps: 1, bevelSize: 0.09, bevelThickness: 0.09 }), green)
      body.position.set(0, -0.43, -0.27)
      lock.add(body)
      // Pivot around the longer leg so it stays seated while the other end swings free.
      const hinge = new THREE.Group()
      hinge.position.set(-0.64, 0, 0)
      lock.add(hinge)
      const shackle = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.15, 16, 56, Math.PI), chrome)
      shackle.position.set(0.64, 0.83, 0)
      hinge.add(shackle)
      for (const [x, length] of [[0, 1], [1.28, 0.54]]) {
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, length, 16), chrome)
        stem.position.set(x, 0.83 - length / 2, 0)
        hinge.add(stem)
      }

      const keyway = new THREE.Group()
      keyway.position.set(0, -0.32, 0.385)
      lock.add(keyway)
      keyway.add(new THREE.Mesh(new THREE.CircleGeometry(0.2, 32), dark))
      const slot = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.3), dark)
      slot.position.set(0, -0.19, 0.005)
      keyway.add(slot)

      const brass = new THREE.MeshStandardMaterial({ color: 0xffbe56, roughness: 0.29, metalness: 0.46 })
      const key = new THREE.Group()
      key.visible = false
      lock.add(key)
      const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.12, 0.65), brass)
      shaft.position.z = 0.32
      key.add(shaft)
      for (const [z, height] of [[0.08, 0.18], [0.22, 0.13]]) {
        const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.11, height, 0.08), brass)
        tooth.position.set(0, -height / 2, z)
        key.add(tooth)
      }
      const bow = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.047, 12, 32), brass)
      bow.position.z = 0.67
      key.add(bow)

      const unlockDuration = 2.35
      const relockDuration = 0.55
      const ease = THREE.MathUtils.smoothstep

      function animateUnlock(time) {
        const approach = ease(time, 0, 0.52)
        const insert = ease(time, 0.40, 0.71)
        const turn = ease(time, 0.78, 1.10) * (1 - ease(time, 1.49, 1.72))
        const withdraw = ease(time, 1.72, 2.02)
        const depart = ease(time, 1.92, unlockDuration)
        const lift = ease(time, 1.06, 1.24)
        const settle = ease(time, 1.24, 1.44)
        key.visible = time < unlockDuration
        key.position.set(2.35 * (1 - approach + depart), -0.32 - 0.24 * depart,
          0.20 + 0.57 * (1 - insert + withdraw))
        key.rotation.set(0, 0.92 * (approach - 1 - depart), -1.35 * turn)
        hinge.position.y = 0.49 * lift - 0.07 * settle
        hinge.rotation.y = 1.25 * ease(time, 1.22, 1.65)
      }

      function animateRelock(time) {
        hinge.rotation.y = 1.25 * (1 - ease(time, 0, 0.28))
        hinge.position.y = 0.42 * (1 - ease(time, 0.28, relockDuration))
      }

      const orbit = new THREE.Group()
      scene.add(orbit)
      const orbitMaterial = new THREE.MeshBasicMaterial({ color: 0x32362d, transparent: true, opacity: 0.28 })
      for (let i = 0; i < 2; i++) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(2.13, 0.008, 6, 100), orbitMaterial)
        ring.rotation.set(0.8 + i * 0.8, 0.3 + i, 0.2)
        orbit.add(ring)
      }
      const bits = []
      const bitMaterial = new THREE.MeshStandardMaterial({ color: 0x9e88f0, roughness: 0.4 })
      for (let i = 0; i < 7; i++) {
        const bit = new THREE.Mesh(new THREE.OctahedronGeometry(0.08 + (i % 3) * 0.04), bitMaterial)
        const angle = (i / 7) * Math.PI * 2
        bit.position.set(Math.cos(angle) * 2.1, Math.sin(angle) * 1.7, Math.sin(i) * 0.7)
        scene.add(bit)
        bits.push(bit)
      }
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
      const pointer = { x: 0, y: 0 }
      const move = event => {
        if (event.pointerType !== 'mouse' || pauseRef.current || reducedMotion.matches) return
        const rect = host.getBoundingClientRect()
        pointer.x = ((event.clientX - rect.left) / rect.width - 0.5) * 0.65
        pointer.y = ((event.clientY - rect.top) / rect.height - 0.5) * 0.3
      }
      const leave = () => { pointer.x = 0; pointer.y = 0 }
      host.addEventListener('pointermove', move)
      host.addEventListener('pointerleave', leave)
      let elapsed = 0
      let open = false
      let transition = null

      function finishTransition() {
        const { opening, duration, renderPose } = transition
        renderPose(duration)
        transition = null
        open = opening
        setLockState(open ? 'unlocked' : 'locked')
      }

      toggleLockRef.current = () => {
        if (transition) return
        transition = {
          opening: !open,
          time: 0,
          duration: open ? relockDuration : unlockDuration,
          renderPose: open ? animateRelock : animateUnlock,
        }
        if (pauseRef.current || reducedMotion.matches) {
          finishTransition()
          renderer.render(scene, camera)
          return
        }
        transition.renderPose(0)
        setLockState(open ? 'locking' : 'unlocking')
      }
      let contextAvailable = true
      const resize = new ResizeObserver(() => {
        const { width, height } = host.getBoundingClientRect()
        if (!width || !height) return
        camera.aspect = width / height
        camera.updateProjectionMatrix()
        renderer.setSize(width, height)
        renderer.render(scene, camera)
      })
      resize.observe(host)
      lock.rotation.set(-0.12, -0.38, -0.16)
      const animation = visibleAnimation(host, () => contextAvailable && !pauseRef.current && !reducedMotion.matches, delta => {
        elapsed += delta
        if (transition) {
          transition.time += delta
          if (transition.time >= transition.duration) finishTransition()
          else transition.renderPose(transition.time)
        }
        const damping = 1 - Math.exp(-4 * delta)
        const facing = transition ? -0.13 : -0.38
        lock.rotation.y += (facing + (transition ? 0 : pointer.x) - lock.rotation.y) * damping
        lock.rotation.x += (-0.12 + (transition ? 0 : pointer.y) - lock.rotation.x) * damping
        lock.position.y = Math.sin(elapsed * 1.2) * 0.08
        orbit.rotation.y = elapsed * 0.08
        bits.forEach((bit, i) => { bit.rotation.x = elapsed * 0.3 + i; bit.rotation.y = elapsed * 0.4 })
        renderer.render(scene, camera)
      })
      animationRef.current = animation
      const motionChanged = () => {
        if (contextAvailable && reducedMotion.matches && transition) {
          finishTransition()
          renderer.render(scene, camera)
        }
        animation.update()
      }
      reducedMotion.addEventListener('change', motionChanged)
      renderer.render(scene, camera)
      setReady(true)
      const contextLost = event => { event.preventDefault(); contextAvailable = false; animation.update(); setReady(false) }
      renderer.domElement.addEventListener('webglcontextlost', contextLost)
      cleanup = () => {
        animation.dispose()
        animationRef.current = null
        toggleLockRef.current = null
        reducedMotion.removeEventListener('change', motionChanged)
        resize.disconnect()
        host.removeEventListener('pointermove', move)
        host.removeEventListener('pointerleave', leave)
        renderer.domElement.removeEventListener('webglcontextlost', contextLost)
        scene.traverse(object => { if (object.geometry) object.geometry.dispose() })
        ;[green, dark, chrome, brass, orbitMaterial, bitMaterial].forEach(material => material.dispose())
        renderer.dispose()
        renderer.forceContextLoss()
        renderer.domElement.remove()
      }
    }).catch(() => { /* Keep the CSS fallback if WebGL cannot initialize. */ })
    return () => { disposed = true; cleanup() }
  }, [])
  const busy = lockState === 'unlocking' || lockState === 'locking'
  const opened = lockState === 'unlocked' || lockState === 'locking'
  const label = opened ? (busy ? 'Locking…' : 'Lock again') : (busy ? 'Unlocking…' : 'Unlock')

  return (
    <div className={styles.scene} ref={hostRef}>
      <div aria-hidden="true" className={`${styles.lockFallback} ${ready ? styles.fallbackHidden : ''}`}>
        <ShieldCheck size={130} strokeWidth={1.4} />
      </div>
      {ready && (
        <button type="button" className={styles.unlockLock} aria-disabled={busy} onClick={() => toggleLockRef.current?.()}>
          <span aria-live="polite">{opened ? <LockKeyhole size={15} aria-hidden="true" /> : <KeyRound size={15} aria-hidden="true" />} {label}</span>
        </button>
      )}
    </div>
  )
}
