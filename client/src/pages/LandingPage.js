import CyberArtwork from '../components/CyberArtwork'
import React, { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowRight, ArrowUpRight, ArrowDown, Shield, ShieldCheck, Terminal, AlertTriangle, Heart, Pause, Play, Gamepad2, Sparkles } from 'lucide-react'
import CyberScene from '../components/CyberScene'
import styles from '../styles/LandingPage.module.css'

gsap.registerPlugin(ScrollTrigger)

const MODULES = [
  { title: 'Learn', description: 'Recognise fake calls, payment requests and suspicious messages in illustrated guides.', art: 'identity', path: '/learn', color: 'purple' },
  { title: 'Play', description: 'Answer a simulated refund call or test your judgement with phishing and link challenges.', art: 'payment', path: '/games', color: 'green' },
  { title: 'Scam Radar', description: 'Watch a year of cyber fraud headlines unfold across India.', art: 'deepfake', path: '/radar', color: 'paper' },
  { title: 'Recovery Coach', description: 'Already shared a code or lost access? Get a recovery plan for your situation.', art: 'brand', path: '/recovery', color: 'dark' },
]

function MagneticLink({ children, className = '', ...props }) {
  const ref = useRef(null)
  const move = event => {
    if (ref.current.closest('[data-motion-paused="true"]') || !window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return
    const rect = ref.current.getBoundingClientRect()
    gsap.to(ref.current, { x: (event.clientX - rect.left - rect.width / 2) * 0.12, y: (event.clientY - rect.top - rect.height / 2) * 0.18, duration: 0.3, overwrite: true })
  }
  const reset = () => gsap.to(ref.current, { x: 0, y: 0, duration: 0.4, overwrite: true })
  useEffect(() => { const element = ref.current; return () => gsap.killTweensOf(element) }, [])
  return <Link ref={ref} className={className} onPointerMove={move} onPointerLeave={reset} onBlur={reset} {...props}>{children}</Link>
}

export default function LandingPage() {
  const root = useRef(null)
  const [paused, setPaused] = React.useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)


  useEffect(() => {
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      if (paused) return
      const context = gsap.context(() => {
        gsap.from('[data-hero-reveal]', { y: 24, opacity: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out' })
        gsap.utils.toArray('[data-reveal]').forEach(element => {
          gsap.from(element, { y: 38, opacity: 0, duration: 0.7, ease: 'power2.out', scrollTrigger: { trigger: element, start: 'top 92%', once: true } })
        })
        gsap.to('[data-orbit-panel]', { y: -45, rotation: 2, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: '650 top', scrub: 1 } })
        gsap.to('[data-marquee]', { xPercent: -12, ease: 'none', scrollTrigger: { trigger: '[data-marquee]', start: 'top bottom', end: 'bottom top', scrub: 1.5 } })
      }, root)
      return () => context.revert()
    })
    return () => media.revert()
  }, [paused])

  const explore = () => document.getElementById('defense-protocols')?.scrollIntoView({ behavior: paused ? 'auto' : 'smooth' })

  return <div ref={root} data-motion-paused={paused} className={`${styles.landingPage} ${paused ? styles.motionPaused : ''}`}>
    <section className={styles.hero} aria-labelledby="hero-title">
      <div className={styles.heroGrid}>
        <div className={styles.heroContent}>
          <h1 id="hero-title" data-hero-reveal>Don’t let a<br /><span className={styles.scammer}>scammer<svg viewBox="0 0 480 20" preserveAspectRatio="none" aria-hidden="true"><path d="M3 12 Q120 0 237 10 T477 7 M13 18 Q210 6 460 16" /></svg></span><br />ruin your day<span className={styles.titleDot}>.</span></h1>
          <p data-hero-reveal className={styles.heroSubtitle}>Practise a suspicious call, explore scam reports across India or get help after a scam.</p>
          <div data-hero-reveal className={styles.ctaGroup}>
            <MagneticLink to="/games" className={styles.primaryBtn}>Start training <ArrowUpRight size={23} /></MagneticLink>
            <button className={styles.secondaryBtn} onClick={explore}>Explore Hackademy <ArrowDown size={17} /></button>
          </div>
        </div>
        <div className={styles.heroArt} data-hero-reveal>
          <div className={styles.visualFrame}>
            <div className={styles.frameHeader}><span><Shield size={18} /> Your digital armor</span><span className={styles.windowDots} aria-hidden="true">● ● ●</span></div>
            <div className={styles.sceneArea}>
              <div className={styles.orbitWord} aria-hidden="true">STAY<br />SHARP.</div>
              <CyberScene paused={paused} />
            </div>
            <div className={styles.frameFooter} aria-hidden="true" />
          </div>
          <div className={styles.threatSticker} data-orbit-panel><span className={styles.stickerIcon}><AlertTriangle size={24} /></span><div><strong>“Your KYC has expired.”</strong><span>Nice try, scammer.</span></div></div>
          <div className={styles.starburst} aria-hidden="true"><ShieldCheck size={37} /></div>
        </div>
      </div>
      <div className={styles.heroBottom}><button onClick={() => setPaused(value => !value)} aria-pressed={paused} className={styles.motionButton} aria-label={paused ? 'Resume animation' : 'Pause animation'}>{paused ? <Play size={15} /> : <Pause size={15} />}</button></div>
    </section>

    <div className={styles.marquee} aria-label="Spot the scam. Break the pattern. Protect your people."><div data-marquee aria-hidden="true">{Array.from({ length: 4 }, (_, i) => <React.Fragment key={i}><span>SPOT THE SCAM</span><Sparkles /><span className={styles.outlineText}>BREAK THE PATTERN</span><Sparkles /><span>PROTECT YOUR PEOPLE</span><Sparkles /></React.Fragment>)}</div></div>

    <section id="defense-protocols" className={styles.modulesSection} aria-labelledby="modules-title">
      <div className={styles.sectionHead} data-reveal><h2 id="modules-title">Explore Hackademy<span className={styles.purpleDot}>.</span></h2></div>
      <div className={styles.moduleGrid}>
        {MODULES.map(({ title, description, art, path, color }) => {
          return <Link key={path} to={path} className={`${styles.moduleCard} ${styles[color]}`} data-reveal>
            <div className={styles.cardTop}><ArrowUpRight size={24} /></div>
            <div className={styles.moduleIcon}><CyberArtwork kind={art} /></div>
            <h3>{title}</h3><p>{description}</p>
          </Link>
        })}
      </div>
    </section>

    <section className={styles.simulationSection} aria-labelledby="simulation-title">
      <div className={styles.simulationIntro} data-reveal><h2 id="simulation-title">Get scammed here.<br /><span>Not out there.</span></h2><MagneticLink to="/practice-call" className={styles.primaryBtn}>Try a practice call <Gamepad2 size={21} /></MagneticLink></div>
      <div className={styles.demoWindow} data-reveal>
        <div className={styles.demoHeader}><span><Terminal size={18} /> Try a threat simulation</span></div>
        <div className={styles.demoBody}><div className={styles.messageSender}><CyberArtwork kind="bank" className={styles.senderAvatar} /><div><strong>“Your bank”</strong><small>Example SMS</small></div><AlertTriangle size={22} /></div><p className={styles.message}>Dear customer, your account will be blocked in 2 hours. Update your KYC immediately:</p><span className={styles.fakeLink}>https://bank-kyc-verify.example</span><p className={styles.demoQuestion}>Trust it or bust it?</p><Link className={styles.primaryBtn} to="/phishing-game">Try the phishing simulator <ArrowRight size={17} /></Link></div>
      </div>
    </section>

    <section className={styles.finalCta}><div className={styles.ctaCross} aria-hidden="true">✳</div><h2 data-reveal>The internet is wild.<br /><span>Be wilder.</span></h2><MagneticLink to="/games" className={styles.darkBtn}>Let’s play defense <ArrowUpRight size={23} /></MagneticLink></section>
    <footer className={styles.footer}><Link to="/" className={styles.footerLogo}><Shield size={22} /> hackademy<span aria-hidden="true">✳</span></Link><div><Link to="/learn">Learn</Link><Link to="/games">Play</Link><Link to="/radar">Radar</Link><Link to="/recovery">Recovery</Link><a href="https://github.com/RiteshJha912" target="_blank" rel="noopener noreferrer">Made with <Heart size={12} /> by Ritzardous <ArrowUpRight size={13} /></a></div></footer>
  </div>
}

