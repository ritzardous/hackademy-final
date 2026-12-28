import { userAPI } from './utils/api'
import SecondSignal from './pages/SecondSignal'
import PrivacyGame from './pages/PrivacyGame'
import PracticeCall from './pages/PracticeCall'
import React, { useState, useEffect } from 'react'
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation, Navigate, Outlet,
} from 'react-router-dom'
import LandingPage from './pages/LandingPage'
import UsernamePage from './pages/UsernamePage'
import MCQGamePage from './pages/MCQGamePage'
import LeaderboardPage from './pages/LeaderboardPage'
import ThreatGuide, { guides } from './pages/ThreatGuide'
import Recovery from './pages/Recovery'
import RadarPage from './pages/RadarPage'
import LearnPage from './pages/LearnPage'
import DigitalArrestScamPage from './pages/DigitalArrestScamPage'
import UPIScamPage from './pages/UPIScamPage'
import PhishingGamePage from './pages/PhishingGamePage'
import LinkDecoderGamePage from './pages/LinkDecoderGamePage'
import GamesHubPage from './pages/GamesHubPage'
import EKYCPage from './pages/EKYCPage'
import FakeJobScamPage from './pages/FakeJobScamPage'
import WhatsAppStockScamPage from './pages/WhatsAppStockScam'
import Navbar from './components/Navbar'
import styles from './styles/App.module.css'
import './styles/common.module.css'

function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return null
}

function RequireLogin({ currentUser, status }) {
  const location = useLocation()
  if (!currentUser || status === 'login') {
    return <Navigate replace to="/username" state={{ from: location.pathname + location.search + location.hash }} />
  }
  if (status === 'offline') return <button onClick={() => window.location.reload()}>Unable to verify login. Retry</button>
  return status === 'ready' ? <Outlet /> : <div className={styles.loading} role="status" aria-label="Loading"><span /></div>
}

function App() {
  // sessionStorage = clears when browser closes (fixes persistent login)
  // visitorToken stays in localStorage so returning users can reclaim their handle
  const [currentUser, setCurrentUser] = useState(
    sessionStorage.getItem('currentUser') || ''
  )

  const [status, setStatus] = useState(currentUser ? 'checking' : 'login')
  useEffect(() => {
    if (!currentUser || status !== 'checking') return
    let active = true
    userAPI.session().then(data => {
      if (active) setStatus(data.username === currentUser ? 'ready' : 'login')
    }).catch(error => {
      if (active) setStatus(error.response?.status === 401 ? 'login' : 'offline')
    })
    return () => { active = false }
  }, [currentUser, status])
  const setUser = (username, token = null) => {
    setStatus(username ? 'ready' : 'login')
    setCurrentUser(username)
    if (username) {
      sessionStorage.setItem('currentUser', username)
      if (token) {
        localStorage.setItem(`visitorToken_${username}`, token)
      }
    } else {
      sessionStorage.removeItem('currentUser')
      sessionStorage.removeItem('sessionKey')
    }
  }

  return (
    <Router>
      <div className={styles.app}>
        <Navbar currentUser={status === 'ready' ? currentUser : ''} setUser={setUser} />
        <main className={styles.mainContent}>
          <div className={styles.pageContainer}>
            <ScrollToTop />
            <Routes>
              <Route path='/' element={<LandingPage />} />
              <Route
                path='/username'
                element={<UsernamePage setUser={setUser} />}
              />
              <Route element={<RequireLogin status={status} key={currentUser} currentUser={currentUser} />}>
              <Route path='/recovery' element={<Recovery />} />
              <Route path='/radar' element={<RadarPage />} />
              {guides.map(guide => (
                <Route key={guide.slug} path={'/learn/' + guide.slug} element={<ThreatGuide guide={guide} />} />
              ))}<Route path="/before-you-post" element={<PrivacyGame />} />
              <Route path="/second-signal" element={<SecondSignal />} />
              <Route path="/practice-call" element={<PracticeCall currentUser={currentUser} />} />
              <Route
                path='/games'
                element={<GamesHubPage currentUser={currentUser} />}
              />
              <Route
                path='/game'
                element={<MCQGamePage currentUser={currentUser} />}
              />
              <Route
                path='/phishing-game'
                element={<PhishingGamePage currentUser={currentUser} />}
              />
              <Route
                path='/link-decoder'
                element={<LinkDecoderGamePage currentUser={currentUser} />}
              />
              <Route path='/leaderboard' element={<LeaderboardPage currentUser={currentUser} />} />
              <Route
                path='/learn'
                element={<LearnPage currentUser={currentUser} />}
              />
              <Route
                path='/learn/digital-arrest-scam'
                element={<DigitalArrestScamPage />}
              />
              <Route
                path='/learn/upi-payment-scams'
                element={<UPIScamPage />}
              />
              <Route path='/learn/ekyc-sim-swap' element={<EKYCPage />} />
              <Route
                path='/learn/fake-job-scams'
                element={<FakeJobScamPage />}
              />
              <Route
                path='/learn/whatsapp-stock-scam'
                element={<WhatsAppStockScamPage />}
              />
              </Route>
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </main>
      </div>
    </Router>
  )
}

export default App





