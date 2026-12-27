const User = require('../models/User')
const GameSession = require('../models/GameSession')
const questionData = require('../data/questions')

const shuffle = (array) => {
  let currentIndex = array.length, randomIndex;
  while (currentIndex !== 0) {
    randomIndex = Math.floor(Math.random() * currentIndex);
    currentIndex--;
    [array[currentIndex], array[randomIndex]] = [array[randomIndex], array[currentIndex]];
  }
  return array;
}

const startGameSession = async (req, res) => {
  try {
    const { username, gameType } = req.body;
    
    if (!username || !gameType || gameType !== 'mcq') {
      return res.status(400).json({ success: false, message: 'Invalid start payload' })
    }

    const user = await User.findOne({ username: username.toLowerCase() });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const originalQuestions = JSON.parse(JSON.stringify(questionData[gameType]))
    
    const preparedQuestions = originalQuestions.map((q) => {
      let baseTime = 90; 
      if (q.difficulty === 'medium') baseTime = 120;
      if (q.difficulty === 'hard') baseTime = 150;
      
      if (q.question.length > 200) baseTime += 20;
      const timeLimit = Math.min(baseTime, 180);
      let shuffledOptions = shuffle([...q.options]);

      return {
        id: q.id,
        question: q.question,
        options: shuffledOptions,
        points: 20,
        difficulty: q.difficulty,
        timeLimit: timeLimit,
      }
    });

    const shuffledQuestions = shuffle(preparedQuestions).slice(0, 5); // Take 5 per session for typical gameplay

    const session = await GameSession.create({
      userId: user._id,
      gameType,
      questions: shuffledQuestions, // store the ordered prepared list here.
      status: 'active'
    });

    res.status(200).json({
      success: true,
      data: {
        sessionId: session._id,
        questions: shuffledQuestions,
        totalQuestions: shuffledQuestions.length
      }
    });

  } catch(e) {
    console.error(e)
    res.status(500).json({ success: false, message: 'Server error starting game' })
  }
}

const submitAnswer = async (req, res) => {
  try {
    const { sessionId, questionId, selectedOption, timeTaken } = req.body;

    if (!sessionId || !questionId) {
      return res.status(400).json({ success: false, message: 'Invalid payload' })
    }

    const session = await GameSession.findOne({ _id: sessionId, userId: req.player._id });
    if (!session || session.status !== 'active') {
      return res.status(400).json({ success: false, message: 'Session invalid or already closed' })
    }

    // Check if already answered
    if (session.history.some(h => h.questionId === questionId)) {
      return res.status(400).json({ success: false, message: 'Question already answered' })
    }

    const masterQuestions = questionData[session.gameType];
    const qBase = masterQuestions.find(mq => mq.id === questionId);
    const current = session.questions[session.history.length]
    if (!qBase || current?.id !== questionId || (selectedOption !== '__TIMEOUT__' && !current.options.includes(selectedOption))) {
      return res.status(400).json({ success: false, message: 'Answer the current question' })
    }
    const isCorrect = selectedOption === qBase.options[qBase.correct]
    const timeUsed = Math.min(current.timeLimit, Math.max(0, Number(timeTaken) || 0))
    const earned = isCorrect ? 20 : 0

    if (isCorrect) {
      session.streak += 1;
      if (session.streak > session.longestStreak) {
        session.longestStreak = session.streak;
      }

      session.correctAnswers += 1;
    } else {
      session.streak = 0;
      session.incorrectAnswers += 1;
    }

    const finalPoints = earned;

    session.score += finalPoints;
    session.totalAttempted += 1;
    session.totalDuration += timeUsed;

    session.history.push({
      questionId,
      selectedOption,
      isCorrect,
      pointsEarned: finalPoints,
      timeTaken: timeUsed
    });

    await session.save();

    res.status(200).json({
      success: true,
      data: {
        isCorrect,
        pointsEarned: finalPoints,
        explanation: qBase.explanation,
        correctOption: qBase.options[qBase.correct],
        streak: session.streak,
        basePoints: earned,
        timeBonus: 0,
        streakBonus: 0
      }
    });

  } catch (error) {
    console.error("Submit Answer Error", error);
    res.status(500).json({ success: false, message: 'Server error processing answer' })
  }
}

const finishGameSession = async (req, res) => {
  try {
    const { sessionId, isQuit } = req.body;

    const session = await GameSession.findOne({ _id: sessionId, userId: req.player._id })
    if (!session || session.questions.length !== 5 || session.status === 'quit' || (!isQuit && session.history.length !== session.questions.length)) {
      return res.status(400).json({ success:false, message:'Round incomplete or closed' })
    }
    if (session.status === 'active') {
      session.status = isQuit ? 'quit' : 'completed'
      session.score = session.history.filter(item => item.isCorrect).length * 20
      await session.save()
    }
    const result = session.status === 'completed' ? await require('../arcade').award(req.player, 'mcq', session.score, String(session._id), {
      totalQuestionsAttempted: session.totalAttempted, correctAnswers: session.correctAnswers,
      incorrectAnswers: session.incorrectAnswers, totalResponseTime: session.totalDuration,
      totalQuizDuration: session.totalDuration, longestStreak: session.longestStreak
    }) : {}
    res.status(200).json({
      success: true,
      sessionResults: {
        ...result,
        scoreEarned: session.score,
        correct: session.correctAnswers,
        incorrect: session.incorrectAnswers,
        longestStreak: session.longestStreak,
        totalTime: session.totalDuration,
        status: session.status
      }
    });

  } catch (error) {
    console.error("Finish error", error);
    res.status(500).json({ success: false, message: 'Server error finishing game' })
  }
}

module.exports = {
  startGameSession,
  submitAnswer,
  finishGameSession
}

