const mongoose = require("mongoose");

const QuizAnswerSchema = new mongoose.Schema({
  question: { type: String, required: true },
  options: [{ type: String }],
  correctAnswer: { type: String, required: true },
  userAnswer: { type: String, default: "" },
  isCorrect: { type: Boolean, default: false },
  fullAnswer: { type: String, default: "" },
});

const QuizResultSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    session: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Session",
      required: true,
    },
    difficulty: {
      type: String,
      enum: ["Easy", "Medium", "Hard"],
      default: "Medium",
    },
   totalQuestions: { type: Number, required: true },
    correctCount: { type: Number, required: true },
    scorePercent: { type: Number, required: true },
    timerEnabled: { type: Boolean, default: false },
    timeTakenSeconds: { type: Number, default: 0 },
    answers: [QuizAnswerSchema],
    
  },
  { timestamps: true }
);

module.exports = mongoose.model("QuizResult", QuizResultSchema);