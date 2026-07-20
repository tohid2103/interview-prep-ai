const Session = require("../models/Session");
const QuizResult = require("../models/QuizResult");
const {
  generateInterviewQuestions,
  generateConceptExplanation,
} = require("../utils/openai");

// @route POST /api/sessions
// Creates a session with no questions yet - AI generation happens afterwards
// via the "Generate" button on the session detail page.
const createSession = async (req, res) => {
  try {
    const { role, experience, topicsToFocus, difficulty, description } = req.body;

    if (!role || !experience) {
      return res.status(400).json({ message: "Role and experience are required" });
    }

    const session = await Session.create({
      user: req.user._id,
      role,
      experience,
      topicsToFocus: topicsToFocus || "",
      difficulty: difficulty || "Medium",
      description: description || "",
      questions: [],
    });

    res.status(201).json(session);
  } catch (err) {
    console.error("createSession error:", err);
    res.status(500).json({ message: "Failed to create session", error: err.message });
  }
};

// @route GET /api/sessions
const getSessions = async (req, res) => {
  try {
    const sessions = await Session.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(sessions);
  } catch (err) {
    console.error("getSessions error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// @route GET /api/sessions/:id
const getSessionById = async (req, res) => {
  try {
    const session = await Session.findOne({ _id: req.params.id, user: req.user._id });
    if (!session) return res.status(404).json({ message: "Session not found" });
    res.json(session);
  } catch (err) {
    console.error("getSessionById error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// @route DELETE /api/sessions/:id
const deleteSession = async (req, res) => {
  try {
    const session = await Session.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!session) return res.status(404).json({ message: "Session not found" });

    // Cascade delete: remove any quiz history tied to this session too,
    // so deleted sessions don't linger as orphaned entries in the History tab.
    await QuizResult.deleteMany({ session: session._id, user: req.user._id });

    res.json({ message: "Session deleted" });
  } catch (err) {
    console.error("deleteSession error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// @route POST /api/sessions/:id/generate
// "Generate" button on session page — adds MORE questions to an existing session.
const generateMoreQuestions = async (req, res) => {
  try {
    const { numberOfQuestions } = req.body;
    const session = await Session.findOne({ _id: req.params.id, user: req.user._id });
    if (!session) return res.status(404).json({ message: "Session not found" });

    const aiQuestions = await generateInterviewQuestions({
      role: session.role,
      experience: session.experience,
      topicsToFocus: session.topicsToFocus,
      difficulty: session.difficulty,
      numberOfQuestions: numberOfQuestions || 5,
    });

    session.questions.push(
      ...aiQuestions.map((q) => ({ question: q.question, answer: q.answer }))
    );
    await session.save();

    res.json(session);
  } catch (err) {
    console.error("generateMoreQuestions error:", err);
    res.status(500).json({ message: "Failed to generate questions", error: err.message });
  }
};

// @route POST /api/sessions/:id/questions/:qId/explain
// "Learn More" button — deep dive explanation for one question.
const explainQuestion = async (req, res) => {
  try {
    const session = await Session.findOne({ _id: req.params.id, user: req.user._id });
    if (!session) return res.status(404).json({ message: "Session not found" });

    const question = session.questions.id(req.params.qId);
    if (!question) return res.status(404).json({ message: "Question not found" });

    const explanation = await generateConceptExplanation({ question: question.question });

    question.isExplained = true;
    await session.save();

    res.json(explanation);
  } catch (err) {
    console.error("explainQuestion error:", err);
    res.status(500).json({ message: "Failed to explain question", error: err.message });
  }
};

// @route PUT /api/sessions/:id/questions/:qId/pin
const togglePinQuestion = async (req, res) => {
  try {
    const session = await Session.findOne({ _id: req.params.id, user: req.user._id });
    if (!session) return res.status(404).json({ message: "Session not found" });

    const question = session.questions.id(req.params.qId);
    if (!question) return res.status(404).json({ message: "Question not found" });

    question.isPinned = !question.isPinned;
    await session.save();

    res.json(session);
  } catch (err) {
    console.error("togglePinQuestion error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

module.exports = {
  createSession,
  getSessions,
  getSessionById,
  deleteSession,
  generateMoreQuestions,
  explainQuestion,
  togglePinQuestion,
};