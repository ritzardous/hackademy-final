const express = require('express')
const {
  createUser,
  updateScore,
  getLeaderboard,
  getUserByUsername,
  getStats,
  logoutUser,
} = require('../controllers/userController')

const router = express.Router()

// User routes
router.post('/user', createUser)
router.use(require('../session'))
router.get('/arcade', async (req, res) => {
  const player = await require('../models/User').findById(req.player._id).select('score bestScores gamesPlayed')
  res.json(player)
})
router.get('/session', (req, res) => res.json({ username: req.player.username }))
router.post('/user/logout', logoutUser)
router.get('/user/:username', getUserByUsername)

// Score routes
const privacy = require('../privacy')
router.get('/privacy', (req,res) => res.json(privacy.cases))
router.post('/privacy', privacy.postGame)
const secondSignal = require('../secondSignal')
router.get('/second-signal', (req, res) => res.json(secondSignal.briefings))
router.post('/second-signal', secondSignal.submit)
router.post('/practice-call', require('../controllers/practiceCall'))
router.post('/score', updateScore)

// Leaderboard route
router.get('/leaderboard', getLeaderboard)

// Stats route
router.get('/stats', getStats)

module.exports = router

