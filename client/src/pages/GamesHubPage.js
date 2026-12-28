import { ARCADE_GAME_COUNT, ARCADE_MAX_POINTS } from '../utils/arcade'
import CyberArtwork from '../components/CyberArtwork'
import { userAPI } from '../utils/api'
import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Play, BookOpen, Trophy, Star, ArrowUpRight } from 'lucide-react'
import styles from '../styles/GamesHubPage.module.css'

const games = [
  ['practiceCall', 'UPI call'], ['privacy', 'Before You Post'], ['mcq', 'Knowledge'],
  ['phishing', 'Phishing'], ['linkDecoder', 'Links'], ['secondSignal', 'Second Signal']
]

function Scoreboard({ profile }) {
  const mastered = games.filter(([id]) => profile.bestScores[id] === 100).length
  return <section className={styles.board} aria-label="Arcade progress">
    <div className={styles.total}>
      <strong><Trophy size={18}/> Arcade score</strong>
      <div>{profile.score}<small> / {ARCADE_MAX_POINTS}</small></div>
    </div>
    <div className={styles.breakdown}>
      <div className={styles.summary}>
        <strong><Star size={17} fill="currentColor"/> {mastered} of {ARCADE_GAME_COUNT} mastered</strong>
        <Link to="/leaderboard">Leaderboard <ArrowUpRight size={17}/></Link>
      </div>
      <div className={styles.meters}>
        {games.map(([id, name]) => {
          const best = profile.bestScores[id] || 0
          return <div key={id}>
            <div className={styles.track} role="meter" aria-label={name} aria-valuenow={best} aria-valuemin={0} aria-valuemax={100}>
              <i style={{width: best + '%', background:best === 100 ? 'var(--meter-complete)' : 'var(--violet-text)'}}/>
            </div>
            <span>{name}</span>
          </div>
        })}
      </div>
    </div>
  </section>
}

const GamesHubPage = ({ currentUser }) => {
  const navigate = useNavigate()
  const [profile, setProfile] = useState(null)
  useEffect(() => {
    let active = true
    userAPI.arcade().then(data => { if (active) setProfile(data) }).catch(() => {})
    return () => { active = false }
  }, [currentUser])

  useEffect(() => {
    if (!currentUser) {
      navigate('/username')
    }
  }, [currentUser, navigate])

  if (!currentUser) return null

  return (
    <div className={styles.hubPage}>
      <div className={styles.ambientLight} />
      
      <div className={styles.hubHeader}>
        <h1>@{currentUser}'s Arcade</h1>
        <p>{ARCADE_GAME_COUNT} games · 100 points each · Only your best round in each counts.</p>
        {profile && <Scoreboard profile={profile}/>}
      </div>

      <div className={styles.gamesGrid}>
        <Link to="/second-signal" className={`${styles.gameCard} ${styles.secondSignal}`}>
          <div className={styles.iconWrapper}><CyberArtwork kind="secondSignal" className={styles.gameIcon} /></div>
          <h2 className={styles.gameTitle}>Second Signal</h2>
          {profile && <span className={styles.best} data-mastered={profile.bestScores.secondSignal === 100}>
            {profile.bestScores.secondSignal === 100 ? <><Star size={15} fill="currentColor"/> Mastered · 100</> : <>Best <b>{profile.bestScores.secondSignal || 0}/100</b></>}
          </span>}
          <p className={styles.gameDescription}>Work an inbox full of believable requests. Pick one way to verify each story, then decide what to do.</p>
          <div className={styles.playButton}><Play className={styles.playButtonIcon}/> Open the case files</div>
        </Link>
        <Link to="/practice-call" className={`${styles.gameCard} ${styles.refundCall}`}>
          <div className={styles.iconWrapper}><CyberArtwork kind="refundCall" className={styles.gameIcon} /></div>
          <h2 className={styles.gameTitle}>UPI Practice Call</h2>
          {profile && <span className={styles.best} data-mastered={profile.bestScores.practiceCall === 100}>
            {profile.bestScores.practiceCall === 100 ? <><Star size={15} fill="currentColor"/> Mastered · 100</> : <>Best <b>{profile.bestScores.practiceCall || 0}/100</b></>}
          </span>}
          <p className={styles.gameDescription}>A caller promises a ₹500 refund. Check the payment request and decide what to do at your own pace.</p>
          <div className={styles.playButton}><Play className={styles.playButtonIcon} /> Try a practice call</div>
        </Link>
        
        <Link to="/before-you-post" className={`${styles.gameCard} ${styles.privatePost}`}>
          <div className={styles.iconWrapper}><CyberArtwork kind="privatePost" className={styles.gameIcon} /></div>
          <h2 className={styles.gameTitle}>Before You Post</h2>
          {profile && <span className={styles.best} data-mastered={profile.bestScores.privacy === 100}>
            {profile.bestScores.privacy === 100 ? <><Star size={15} fill="currentColor"/> Mastered · 100</> : <>Best <b>{profile.bestScores.privacy || 0}/100</b></>}
          </span>}
          <p className={styles.gameDescription}>Cover private details on tickets, receipts and photos. Can you keep the useful bits visible?</p>
          <div className={styles.playButton}><Play className={styles.playButtonIcon}/> Play five rounds</div>
        </Link>
        <Link to="/game" className={styles.gameCard}>
          <div className={styles.iconWrapper}>
            <CyberArtwork kind="arcade" className={styles.gameIcon} />
          </div>
          <h2 className={styles.gameTitle}>Knowledge Check</h2>
          {profile && <span className={styles.best} data-mastered={profile.bestScores.mcq === 100}>
            {profile.bestScores.mcq === 100 ? <><Star size={15} fill="currentColor"/> Mastered · 100</> : <>Best <b>{profile.bestScores.mcq || 0}/100</b></>}
          </span>}
          <p className={styles.gameDescription}>
            Answer rapid-fire multiple choice questions about common cybersecurity threats, scams, and best practices.
          </p>
          <div className={styles.playButton}>
            <Play className={styles.playButtonIcon} /> Play Game
          </div>
        </Link>

        {/* Game 2: Phishing Simulator */}
        <Link to="/phishing-game" className={`${styles.gameCard} ${styles.phishing}`}>
          <div className={styles.iconWrapper}>
            <CyberArtwork kind="phishing" className={styles.gameIcon} />
          </div>
          <h2 className={styles.gameTitle}>Phishing Simulator</h2>
          {profile && <span className={styles.best} data-mastered={profile.bestScores.phishing === 100}>
            {profile.bestScores.phishing === 100 ? <><Star size={15} fill="currentColor"/> Mastered · 100</> : <>Best <b>{profile.bestScores.phishing || 0}/100</b></>}
          </span>}
          <p className={styles.gameDescription}>
            Analyze real-world emails and text messages to determine if they are legitimate communications or dangerous scams.
          </p>
          <div className={styles.playButton}>
            <Play className={styles.playButtonIcon} /> Start Training
          </div>
        </Link>

        {/* Game 3: Link Decoder */}
        <Link to="/link-decoder" className={`${styles.gameCard} ${styles.linkDecoder}`}>
          <div className={styles.iconWrapper}>
            <CyberArtwork kind="link" className={styles.gameIcon} />
          </div>
          <h2 className={styles.gameTitle}>The Link Decoder</h2>
          {profile && <span className={styles.best} data-mastered={profile.bestScores.linkDecoder === 100}>
            {profile.bestScores.linkDecoder === 100 ? <><Star size={15} fill="currentColor"/> Mastered · 100</> : <>Best <b>{profile.bestScores.linkDecoder || 0}/100</b></>}
          </span>}
          <p className={styles.gameDescription}>
            Hone your visual literacy. Spot the tiny differences between a safe website and a scammer's trap.
          </p>
          <div className={styles.playButton}>
            <Play className={styles.playButtonIcon} /> Analyze Links
          </div>
        </Link>
        
      </div>

      <div className={styles.refresherContainer}>
        <h2>Need a Refresher?</h2>
        <p>Before jumping into the arena, you can review our defense modules to learn about the latest scams.</p>
        <Link to="/learn" className={styles.refresherBtn}>
          <BookOpen size={20} /> Read the Survival Guide
        </Link>
      </div>

    </div>
  )
}

export default GamesHubPage
