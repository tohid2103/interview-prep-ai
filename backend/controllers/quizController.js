const Session = require("../models/Session");
const QuizResult = require("../models/QuizResult");
const { generateQuizFromQuestions } = require("../utils/openai");

// @route POST /api/sessions/:id/quiz/generate
const generateQuiz = async (req, res) => {
  try {
    const { difficulty, numberOfQuestions } = req.body;
    const session = await Session.findOne({ _id: req.params.id, user: req.user._id });
    if (!session) return res.status(404).json({ message: "Session not found" });

    if (!session.questions.length) {
      return res.status(400).json({
        message: "This session has no questions yet. Generate some first.",
      });
    }

    let sourceQuestions = session.questions;
    if (numberOfQuestions && numberOfQuestions < sourceQuestions.length) {
      sourceQuestions = [...sourceQuestions]
        .sort(() => Math.random() - 0.5)
        .slice(0, numberOfQuestions);
    }

    const quiz = await generateQuizFromQuestions({
      questions: sourceQuestions,
      difficulty: difficulty || session.difficulty,
    });

    res.json({ sessionId: session._id, difficulty: difficulty || session.difficulty, quiz });
  } catch (err) {
    console.error("generateQuiz error:", err.message);
    res.status(500).json({ message: "Failed to generate quiz", error: err.message });
  }
};

// @route POST /api/sessions/:id/quiz/submit
// Body: { difficulty, timerEnabled, timeTakenSeconds, answers: [{ question, options, correctAnswer, userAnswer, fullAnswer }] }
const submitQuiz = async (req, res) => {
  try {
    const { difficulty, timerEnabled, timeTakenSeconds, answers } = req.body;
    const session = await Session.findOne({ _id: req.params.id, user: req.user._id });
    if (!session) return res.status(404).json({ message: "Session not found" });

    const gradedAnswers = answers.map((a) => ({
      ...a,
      isCorrect: a.userAnswer === a.correctAnswer,
    }));

    const correctCount = gradedAnswers.filter((a) => a.isCorrect).length;
    const scorePercent = Math.round((correctCount / gradedAnswers.length) * 100);

    const result = await QuizResult.create({
      user: req.user._id,
      session: session._id,
      difficulty: difficulty || session.difficulty,
      totalQuestions: gradedAnswers.length,
      correctCount,
      scorePercent,
      timerEnabled: timerEnabled || false,
      timeTakenSeconds: timeTakenSeconds || 0,
      answers: gradedAnswers,
    });

    res.status(201).json(result);
  } catch (err) {
    res.status(500).json({ message: "Failed to submit quiz", error: err.message });
  }
};

// @route GET /api/quiz/history
const getQuizHistory = async (req, res) => {
  try {
    const results = await QuizResult.find({ user: req.user._id })
      .populate("session", "role experience")
      .sort({ createdAt: -1 });
    res.json(results);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

module.exports = { generateQuiz, submitQuiz, getQuizHistory };