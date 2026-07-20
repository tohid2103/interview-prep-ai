const Session = require("../models/Session");
const QuizResult = require("../models/QuizResult");

// @route GET /api/stats/overview
const getOverviewStats = async (req, res) => {
  try {
    const sessions = await Session.find({ user: req.user._id });
    const quizResults = await QuizResult.find({ user: req.user._id });

    const totalSessions = sessions.length;
    const totalQuestions = sessions.reduce((sum, s) => sum + s.questions.length, 0);
    const totalPinned = sessions.reduce(
      (sum, s) => sum + s.questions.filter((q) => q.isPinned).length,
      0
    );
    const totalExplained = sessions.reduce(
      (sum, s) => sum + s.questions.filter((q) => q.isExplained).length,
      0
    );
    const uniqueRoles = new Set(sessions.map((s) => s.role.toLowerCase())).size;
    const testsTaken = quizResults.length;
    const avgScore = testsTaken
      ? Math.round(
          quizResults.reduce((sum, r) => sum + r.scorePercent, 0) / testsTaken
        )
      : 0;

    res.json({
      sessions: totalSessions,
      questions: totalQuestions,
      pinned: totalPinned,
      explained: totalExplained,
      roles: uniqueRoles,
      testsTaken,
      avgScore,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

module.exports = { getOverviewStats };