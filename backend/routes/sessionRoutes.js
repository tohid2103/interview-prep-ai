const express = require("express");
const {
  createSession,
  getSessions,
  getSessionById,
  deleteSession,
  generateMoreQuestions,
  explainQuestion,
  togglePinQuestion,
} = require("../controllers/sessionController");
const { generateQuiz, submitQuiz } = require("../controllers/quizController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", protect, createSession);
router.get("/", protect, getSessions);
router.get("/:id", protect, getSessionById);
router.delete("/:id", protect, deleteSession);

router.post("/:id/generate", protect, generateMoreQuestions);
router.post("/:id/questions/:qId/explain", protect, explainQuestion);
router.put("/:id/questions/:qId/pin", protect, togglePinQuestion);

router.post("/:id/quiz/generate", protect, generateQuiz);
router.post("/:id/quiz/submit", protect, submitQuiz);

module.exports = router;