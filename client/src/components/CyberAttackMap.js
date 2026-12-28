import { visibleAnimation } from '../utils/visibleAnimation'
import React, { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Globe2 } from 'lucide-react'
import styles from '../styles/CyberAttackMap.module.css'

gsap.registerPlugin(ScrollTrigger)
const cities = [
  { name: 'New Delhi', lat: 28.6, lon: 77.2 }, { name: 'London', lat: 51.5, lon: -0.1 },
  { name: 'San Francisco', lat: 37.8, lon: -122.4 }, { name: 'Tokyo', lat: 35.7, lon: 139.7 },
  { name: 'São Paulo', lat: -23.6, lon: -46.6 }, { name: 'Sydney', lat: -33.9, lon: 151.2 },
  { name: 'Singapore', lat: 1.3, lon: 103.8 }, { name: 'Cape Town', lat: -33.9, lon: 18.4 },
]
const routes = [[1, 0], [2, 3], [4, 1], [0, 6], [5, 0], [7, 4], [3, 5], [6, 2]]
// Lightweight, stylized land outlines; no remote imagery or map service required.
const land = [
  [[-168,70],[-140,72],[-125,60],[-105,72],[-65,58],[-52,48],[-80,25],[-97,16],[-112,29],[-130,50],[-168,60]],
  [[-81,12],[-62,10],[-35,-8],[-40,-23],[-68,-55],[-76,-38],[-80,-8]],
  [[-18,35],[8,37],[35,30],[50,12],[42,-12],[30,-35],[16,-35],[4,-10],[-16,12]],
  [[-10,36],[-10,58],[10,72],[40,70],[65,77],[110,72],[180,62],[160,48],[140,35],[125,20],[105,5],[80,8],[65,25],[40,30],[30,42]],
  [[112,-12],[135,-10],[154,-25],[148,-39],[115,-35]], [[-55,60],[-42,60],[-20,78],[-45,84],[-60,75]],
  [[47,-13],[50,-16],[49,-26],[44,-25]], [[130,33],[142,45],[146,44],[137,32]],
]
const inside = (x, y, polygon) => {
  let hit = false
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i], [xj, yj] = polygon[j]
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit
  }
  return hit
}

export default function CyberAttackMap() {
  const host = useRef(null), panel = useRef(null), interaction = useRef(null)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const element = host.current
    let cancelled = false, cleanup = () => {}
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const intro = gsap.context(() => {
      if (!motion.matches) gsap.from(panel.current, { y: 8, opacity: .85, duration: .24, scrollTrigger: { trigger: panel.current, start: 'top 95%', once: true } })
    }, panel)
    import('three').then(T => {
      if (cancelled) return
      let renderer
      try { renderer = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' }) } catch { return }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
      element.appendChild(renderer.domElement)
      const scene = new T.Scene(), camera = new T.PerspectiveCamera(40, 1, .1, 30)
      camera.position.set(0, .1, 7.1)
      const globe = new T.Group()
      scene.add(globe)
      const materials = []
      const mat = (Type, options) => { const material = new Type(options); materials.push(material); return material }
      const point = (lat, lon, radius = 1.8) => {
        const a = lat * Math.PI / 180, b = lon * Math.PI / 180
        return new T.Vector3(radius * Math.cos(a) * Math.sin(b), radius * Math.sin(a), radius * Math.cos(a) * Math.cos(b))
      }
      globe.add(new T.Mesh(new T.SphereGeometry(1.78, 48, 32), mat(T.MeshBasicMaterial, { color: 0x191d23 })))
      const gridMaterial = mat(T.LineBasicMaterial, { color: 0xae99e7, transparent: true, opacity: .16 })
      for (let lat = -60; lat <= 60; lat += 30) globe.add(new T.LineLoop(new T.BufferGeometry().setFromPoints(Array.from({ length: 96 }, (_, i) => point(lat, i * 360 / 96, 1.8))), gridMaterial))
      for (let lon = 0; lon < 180; lon += 30) globe.add(new T.LineLoop(new T.BufferGeometry().setFromPoints(Array.from({ length: 96 }, (_, i) => point(i * 360 / 96, lon, 1.8))), gridMaterial))
      const atmosphere = mat(T.ShaderMaterial, {
        transparent: true, depthWrite: false, blending: T.AdditiveBlending,
        vertexShader: 'varying vec3 n; varying vec3 v; void main(){ vec4 p=modelViewMatrix*vec4(position,1.0); n=normalize(normalMatrix*normal); v=normalize(-p.xyz); gl_Position=projectionMatrix*p; }',
        fragmentShader: 'varying vec3 n; varying vec3 v; void main(){ float rim=pow(1.0-abs(dot(normalize(n),normalize(v))),3.0); gl_FragColor=vec4(0.58,0.35,1.0,rim*0.65); }',
      })
      globe.add(new T.Mesh(new T.SphereGeometry(1.87, 48, 32), atmosphere))
      const glowCanvas = document.createElement('canvas')
      glowCanvas.width = glowCanvas.height = 64
      const context = glowCanvas.getContext('2d'), gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32)
      gradient.addColorStop(0, '#e9ffbe'); gradient.addColorStop(.2, '#c0f75b'); gradient.addColorStop(.5, '#c0f75b65'); gradient.addColorStop(1, '#c0f75b00')
      context.fillStyle = gradient; context.fillRect(0, 0, 64, 64)
      const glowTexture = new T.CanvasTexture(glowCanvas)
      const glowMaterial = mat(T.SpriteMaterial, { map: glowTexture, transparent: true, blending: T.AdditiveBlending, depthWrite: false })
      const glow = parent => { const sprite = new T.Sprite(glowMaterial); sprite.scale.set(.25, .25, 1); parent.add(sprite) }
      const positions = []
      for (let lat = -56; lat < 82; lat += 2.5) for (let lon = -180; lon < 180; lon += 2.5) {
        if (land.some(polygon => inside(lon, lat, polygon))) positions.push(...point(lat, lon, 1.82).toArray())
      }
      const dots = new T.BufferGeometry()
      dots.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
      globe.add(new T.Points(dots, mat(T.PointsMaterial, { color: 0xc7b6ff, size: .045, sizeAttenuation: true })))
      const nodeMaterial = mat(T.MeshBasicMaterial, { color: 0xc0f75b })
      const pulses = []
      cities.forEach(city => { const node = new T.Mesh(new T.SphereGeometry(.045, 8, 8), nodeMaterial); node.position.copy(point(city.lat, city.lon, 1.85)); glow(node); globe.add(node)
        const pulseMaterial = mat(T.MeshBasicMaterial, { color: 0xc0f75b, transparent: true, opacity: .6, side: T.DoubleSide, depthWrite: false })
        const pulse = new T.Mesh(new T.RingGeometry(.06, .075, 24), pulseMaterial)
        pulse.position.copy(point(city.lat, city.lon, 1.86)); pulse.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), pulse.position.clone().normalize()); globe.add(pulse); pulses.push(pulse)
      })
      const attacks = routes.map(([from, to], index) => {
        const start = point(cities[from].lat, cities[from].lon), end = point(cities[to].lat, cities[to].lon)
        const path = new T.CatmullRomCurve3(Array.from({ length: 33 }, (_, i) => start.clone().lerp(end, i / 32).normalize().multiplyScalar(1.84 + Math.sin(i / 32 * Math.PI) * .65)))
        const material = mat(T.MeshBasicMaterial, { color: index === 0 ? 0xc0f75b : 0xae99e7, transparent: true, opacity: index === 0 ? .95 : .55 })
        globe.add(new T.Mesh(new T.TubeGeometry(path, 64, .009, 4, false), material))
        const packet = new T.Mesh(new T.SphereGeometry(.038, 8, 8), nodeMaterial)
        glow(packet)
        globe.add(packet)
        return { path, material, packet }
      })
      const ringMaterial = mat(T.MeshBasicMaterial, { color: 0xae99e7, transparent: true, opacity: .4 })
      const ring = new T.Mesh(new T.TorusGeometry(2.2, .007, 4, 100), ringMaterial)
      ring.rotation.x = 1.2; ring.rotation.y = .3; scene.add(ring)
      const outer = new T.Mesh(new T.TorusGeometry(2.35, .006, 4, 100), ringMaterial)
      outer.rotation.set(.4, .8, -.4); scene.add(outer)
      const stars = new T.BufferGeometry(), starPositions = []
      for (let i = 0; i < 90; i++) starPositions.push(Math.sin(i * 17.3) * 4.5, Math.cos(i * 13.7) * 3, -1 - (i % 5))
      stars.setAttribute('position', new T.Float32BufferAttribute(starPositions, 3))
      scene.add(new T.Points(stars, mat(T.PointsMaterial, { color: 0xae99e7, size: .025, transparent: true, opacity: .5 })))
      const rotation = { yaw: -.3, pitch: .15, velocity: 0, dragging: false, paused: false, clock: 0, lastInput: -10, dirty: true }
      interaction.current = rotation
      let elapsed = 0, currentRoute = -1, previousX = 0, previousY = 0
      const down = event => {
        if (event.button !== 0 || rotation.dragging) return
        rotation.dragging = true; rotation.velocity = 0; previousX = event.clientX; previousY = event.clientY
        element.setPointerCapture(event.pointerId); element.dataset.dragging = 'true'
      }
      const move = event => {
        if (!rotation.dragging) return
        const dx = event.clientX - previousX, dy = event.clientY - previousY
        rotation.yaw += dx * .008; rotation.pitch = Math.max(-1.1, Math.min(1.1, rotation.pitch + dy * .005))
        rotation.velocity = Math.max(-.06, Math.min(.06, dx * .005)); rotation.dirty = true
        previousX = event.clientX; previousY = event.clientY; rotation.lastInput = elapsed
        animation.update()
      }
      const up = event => {
        rotation.dragging = false; rotation.lastInput = elapsed; delete element.dataset.dragging
        if (element.hasPointerCapture(event.pointerId)) element.releasePointerCapture(event.pointerId)
      }
      element.addEventListener('pointerdown', down); element.addEventListener('pointermove', move)
      element.addEventListener('pointerup', up); element.addEventListener('pointercancel', up)
      const transitionRoute = index => {
        attacks.forEach((attack, i) => {
          const color = new T.Color(i === index ? 0xc0f75b : i === (index + 2) % attacks.length ? 0xe09aff : 0x8062c3)
          gsap.to(attack.material.color, { r: color.r, g: color.g, b: color.b, duration: .9, overwrite: true })
          gsap.to(attack.material, { opacity: i === index ? 1 : .38, duration: .9, overwrite: true })
        })
      }
      globe.rotation.set(.15, -.3, -.12)
      const resize = new ResizeObserver(() => {
        const { width, height } = element.getBoundingClientRect()
        if (!width || !height) return
        camera.aspect = width / height; camera.updateProjectionMatrix(); renderer.setSize(width, height); renderer.render(scene, camera)
      })
      resize.observe(element)
      let contextAvailable = true
      const animation = visibleAnimation(element, () => contextAvailable && (rotation.dirty || (!rotation.paused && !motion.matches)), delta => {
        if (!rotation.paused && !motion.matches) {
          elapsed += delta; rotation.clock = elapsed
          const nextRoute = Math.floor(elapsed / 3.5) % attacks.length
          if (nextRoute !== currentRoute) { currentRoute = nextRoute; transitionRoute(currentRoute) }
          if (!rotation.dragging) {
            rotation.yaw += rotation.velocity * delta * 60
            rotation.velocity *= Math.pow(.94, delta * 60)
            if (elapsed - rotation.lastInput > 3) rotation.yaw += delta * .11
          }
          ring.rotation.z = elapsed * .08; outer.rotation.y = .8 + Math.sin(elapsed * .17) * .3
          pulses.forEach((pulse, i) => { const phase = (elapsed * .5 + i / pulses.length) % 1; pulse.scale.setScalar(1 + phase * 5); pulse.material.opacity = (1 - phase) * .7 })
        }
        rotation.dirty = false
        globe.rotation.y = rotation.yaw; globe.rotation.x = rotation.pitch
        attacks.forEach((attack, i) => {
          attack.path.getPointAt((elapsed * (.2 + i * .015) + i / 8) % 1, attack.packet.position)
          attack.packet.scale.setScalar(i === currentRoute ? 1.8 : 1)
        })
        renderer.render(scene, camera)
      })
      rotation.requestRender = animation.update
      motion.addEventListener('change', animation.update)
      setReady(true)
      const lost = event => { event.preventDefault(); contextAvailable = false; animation.update(); setReady(false) }
      renderer.domElement.addEventListener('webglcontextlost', lost)
      cleanup = () => {
        animation.dispose(); motion.removeEventListener('change', animation.update); resize.disconnect(); attacks.forEach(attack => { gsap.killTweensOf(attack.material); gsap.killTweensOf(attack.material.color) }); interaction.current = null
        element.removeEventListener('pointerdown', down); element.removeEventListener('pointermove', move); element.removeEventListener('pointerup', up); element.removeEventListener('pointercancel', up)
        renderer.domElement.removeEventListener('webglcontextlost', lost)
        scene.traverse(object => object.geometry?.dispose()); materials.forEach(material => material.dispose()); glowTexture.dispose()
        renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove()
      }
    }).catch(() => { /* Keep the static globe when WebGL is unavailable. */ })
    return () => { cancelled = true; cleanup(); intro.revert() }
  }, [])
  const rotateWithKeys = event => {
    const rotation = interaction.current
    if (!rotation) return
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(event.key)) {
      event.preventDefault()
      if (event.key === ' ') rotation.paused = !rotation.paused
      if (event.key === 'ArrowLeft') rotation.yaw -= .15
      if (event.key === 'ArrowRight') rotation.yaw += .15
      if (event.key === 'ArrowUp') rotation.pitch = Math.max(-1.1, rotation.pitch - .1)
      if (event.key === 'ArrowDown') rotation.pitch = Math.min(1.1, rotation.pitch + .1)
      rotation.velocity = 0; rotation.dirty = true; rotation.lastInput = rotation.clock
      rotation.requestRender()
    }
  }
  return <section className={styles.panel} ref={panel} aria-labelledby="attack-map-title">
    <h2 id="attack-map-title">Threats move fast.<br /><span>So do we.</span></h2>
    <div className={styles.visual} ref={host} tabIndex={0} role="img" aria-label="Interactive cyber globe. Drag or use arrow keys to rotate. Space pauses or resumes animation." onKeyDown={rotateWithKeys}>
      {!ready && <div className={styles.fallback}><Globe2 size={180} strokeWidth={.6} /></div>}
    </div>
  </section>
}
