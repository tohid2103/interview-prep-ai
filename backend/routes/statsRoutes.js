const express = require("express");
const { getOverviewStats } = require("../controllers/statsController");
const { getQuizHistory } = require("../controllers/quizController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/overview", protect, getOverviewStats);
router.get("/quiz-history", protect, getQuizHistory);

module.exports = router;