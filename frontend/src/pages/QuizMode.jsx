import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Brain, Minus, Plus, Clock, ArrowLeft, Rocket } from "lucide-react";
import toast from "react-hot-toast";
import axiosInstance from "../api/axiosInstance";
import { API_PATHS } from "../api/apiPaths";
import { useTheme } from "../context/ThemeContext";
import Navbar from "../components/Navbar";

const SECONDS_PER_QUESTION = 30;

const QuizMode = () => {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const { colors: C } = useTheme();

  const [stage, setStage] = useState("setup");
  const [session, setSession] = useState(null);
  const [difficulty, setDifficulty] = useState("Medium");
  const [numQuestions, setNumQuestions] = useState(5);
  const [timerEnabled, setTimerEnabled] = useState(false);
  const [loadingQuiz, setLoadingQuiz] = useState(false);

  const [quiz, setQuiz] = useState([]);
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState({});
  const [timeLeft, setTimeLeft] = useState(SECONDS_PER_QUESTION);
  const [startedAt, setStartedAt] = useState(null);
  const [result, setResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const submittedRef = useRef(false);
  const timerRef = useRef(null);

  const pageStyle = {
    background: C.bg,
    backgroundImage: `radial-gradient(${C.dot} 1px, transparent 1px)`,
    backgroundSize: "22px 22px",
    fontFamily: "'Inter', sans-serif",
  };

  useEffect(() => {
    axiosInstance
      .get(API_PATHS.SESSION.GET_ONE(sessionId))
      .then((res) => {
        setSession(res.data);
        setDifficulty(res.data.difficulty);
      })
      .catch(() => toast.error("Failed to load session"));
  }, [sessionId]);

  useEffect(() => {
    if (stage !== "quiz" || !timerEnabled) return;
    setTimeLeft(SECONDS_PER_QUESTION);
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timerRef.current);
          goToNext();
          return SECONDS_PER_QUESTION;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current, stage, timerEnabled]);

  const handleStartQuiz = async () => {
    setLoadingQuiz(true);
    try {
      const res = await axiosInstance.post(API_PATHS.SESSION.QUIZ_GENERATE(sessionId), {
        difficulty,
        numberOfQuestions: numQuestions,
      });
      setQuiz(res.data.quiz);
      setStage("quiz");
      setCurrent(0);
      setSelected({});
      setStartedAt(Date.now());
      submittedRef.current = false;
   } catch (err) {
  toast.error(err.response?.data?.message || "Failed to generate quiz");
   } finally {
  setLoadingQuiz(false);
   }
  };

  const goToNext = () => {
    setCurrent((c) => {
      if (c + 1 >= quiz.length) {
        submitQuiz();
        return c;
      }
      return c + 1;
    });
  };

  const submitQuiz = async () => {
    if (submittedRef.current) return; // already submitting/submitted, ignore duplicate calls
    submittedRef.current = true;
    setSubmitting(true);

    const timeTakenSeconds = startedAt ? Math.round((Date.now() - startedAt) / 1000) : 0;
    const answers = quiz.map((q) => ({
      question: q.question,
      options: q.options,
      correctAnswer: q.correctAnswer,
      userAnswer: selected[q.question] || "",
      fullAnswer: q.fullAnswer,
    }));

    try {
      const res = await axiosInstance.post(API_PATHS.SESSION.QUIZ_SUBMIT(sessionId), {
        difficulty,
        timerEnabled,
        timeTakenSeconds,
        answers,
      });
      setResult(res.data);
      setStage("results");
    } catch (err) {
      toast.error("Failed to submit quiz");
      submittedRef.current = false; // allow retry only if it actually failed
    } finally {
      setSubmitting(false);
    }
  };

  if (!session) {
    return (
      <div className="min-h-screen" style={pageStyle}>
        <Navbar />
        <div className="flex justify-center py-24">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2" style={{ borderColor: C.primary }}></div>
        </div>
      </div>
    );
  }

  if (stage === "setup") {
    return (
      <div className="min-h-screen" style={pageStyle}>
        <Navbar />
        <div className="max-w-lg mx-auto px-6 py-10">
          <div className="rounded-2xl border p-8 text-center" style={{ background: C.card, borderColor: C.border }}>
            <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4" style={{ background: C.cardAlt }}>
              <Brain className="w-7 h-7" style={{ color: C.accent }} />
            </div>
            <h1 className="text-2xl mb-1" style={{ fontFamily: "'Fraunces', serif", color: C.textMain }}>
              Quiz Mode
            </h1>
            <p className="text-sm mb-8" style={{ color: C.textMuted }}>
              Test your knowledge for{" "}
              <span className="font-semibold" style={{ color: C.accent }}>{session.role}</span>{" "}
              with multiple-choice questions.
            </p>

            <div className="text-left mb-5">
              <p className="text-sm font-medium mb-2" style={{ color: C.textBody }}>Difficulty Level</p>
              <div className="grid grid-cols-3 gap-2">
                {["Easy", "Medium", "Hard"].map((level) => (
                  <button
                    key={level}
                    onClick={() => setDifficulty(level)}
                    className="py-2 rounded-lg text-sm font-medium border transition"
                    style={
                      difficulty === level
                        ? { background: C.primary, color: C.primaryText, borderColor: C.primary }
                        : { background: C.bg, color: C.textBody, borderColor: C.border }
                    }
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>

            <div className="text-left mb-5 rounded-xl p-4" style={{ background: C.bg }}>
              <div className="flex justify-between items-center mb-3">
                <p className="text-sm font-medium" style={{ color: C.textBody }}>Number of Questions</p>
                <span className="text-xs" style={{ color: C.textFaint }}>{session.questions.length} available</span>
              </div>
              <div className="flex items-center justify-center gap-6">
                <button
                  onClick={() => setNumQuestions((n) => Math.max(1, n - 1))}
                  className="w-9 h-9 rounded-full border flex items-center justify-center"
                  style={{ background: C.card, borderColor: C.border }}
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="text-3xl w-12 text-center" style={{ fontFamily: "'Fraunces', serif", color: C.accent }}>
                  {numQuestions}
                </span>
                <button
                  onClick={() => setNumQuestions((n) => Math.min(session.questions.length, n + 1))}
                  className="w-9 h-9 rounded-full border flex items-center justify-center"
                  style={{ background: C.card, borderColor: C.border }}
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between rounded-xl p-4 mb-6" style={{ background: C.bg }}>
              <div className="flex items-center gap-2 text-left">
                <Clock className="w-4 h-4" style={{ color: C.textMuted }} />
                <div>
                  <p className="text-sm font-medium" style={{ color: C.textBody }}>Enable Timer</p>
                  <p className="text-xs" style={{ color: C.textFaint }}>Simulate real interview pressure</p>
                </div>
              </div>
              <button
                onClick={() => setTimerEnabled(!timerEnabled)}
                className="w-11 h-6 rounded-full transition relative"
                style={{ background: timerEnabled ? C.primary : C.border }}
              >
                <span
                  className="absolute top-0.5 w-5 h-5 rounded-full bg-white transition-all"
                  style={{ left: timerEnabled ? "22px" : "2px" }}
                />
              </button>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => navigate(`/session/${sessionId}`)}
                className="flex-1 py-3 rounded-full border font-medium text-sm"
                style={{ borderColor: C.border, color: C.textBody }}
              >
                ← Back
              </button>
              <button
                onClick={handleStartQuiz}
                disabled={loadingQuiz}
                className="flex-[2] flex items-center justify-center gap-2 py-3 rounded-full font-medium text-sm disabled:opacity-60"
                style={{ background: C.primary, color: C.primaryText }}
              >
                <Rocket className="w-4 h-4" />
                {loadingQuiz ? "Preparing Quiz..." : "Start Quiz"}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (stage === "quiz") {
    const q = quiz[current];
    return (
      <div className="min-h-screen" style={pageStyle}>
        <Navbar />
        <div className="max-w-2xl mx-auto px-6 py-10">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-medium" style={{ color: C.textMuted }}>
              Question {current + 1} of {quiz.length}
            </span>
            {timerEnabled && (
              <span
                className="flex items-center gap-1.5 text-sm font-semibold"
                style={{ color: timeLeft <= 10 ? "#c0503a" : C.textBody }}
              >
                <Clock className="w-4 h-4" />
                {timeLeft}s
              </span>
            )}
          </div>

          <div className="h-1.5 rounded-full mb-8 overflow-hidden" style={{ background: C.border }}>
            <div
              className="h-full rounded-full transition-all"
              style={{ width: `${((current + 1) / quiz.length) * 100}%`, background: C.primary }}
            ></div>
          </div>

          <div className="rounded-2xl border p-8" style={{ background: C.card, borderColor: C.border }}>
            <h2 className="text-lg mb-6" style={{ fontFamily: "'Fraunces', serif", color: C.textMain }}>
              {q.question}
            </h2>

            <div className="space-y-3">
              {q.options.map((opt, i) => (
                <button
                  key={i}
                  onClick={() => setSelected((prev) => ({ ...prev, [q.question]: opt }))}
                  className="w-full text-left px-4 py-3 rounded-lg border text-sm font-medium transition"
                  style={
                    selected[q.question] === opt
                      ? { background: C.primary, color: C.primaryText, borderColor: C.primary }
                      : { background: C.bg, color: C.textBody, borderColor: C.border }
                  }
                >
                  {opt}
                </button>
              ))}
            </div>

            <button
              onClick={goToNext}
              disabled={!selected[q.question] || submitting}
              className="w-full mt-8 py-3 rounded-full font-medium text-sm disabled:opacity-40 transition"
              style={{ background: C.primaryDark, color: C.primaryText }}
            >
              {submitting
                ? "Submitting..."
                : current + 1 === quiz.length
                ? "Submit Quiz"
                : "Next Question →"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={pageStyle}>
      <Navbar />
      <div className="max-w-2xl mx-auto px-6 py-10">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl" style={{ fontFamily: "'Fraunces', serif", color: C.textMain }}>Quiz Results</h1>
          <button
            onClick={() => navigate(`/session/${sessionId}`)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-full border text-sm font-medium"
            style={{ borderColor: C.border, color: C.textBody }}
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Session
          </button>
        </div>

        <div className="rounded-2xl border-t-4 shadow-sm p-8 text-center mb-6" style={{ background: C.card, borderColor: C.accent }}>
          <p className="text-4xl mb-2">
            {result.scorePercent >= 70 ? "🎉" : result.scorePercent >= 40 ? "👍" : "💪"}
          </p>
          <div className="relative w-32 h-32 mx-auto mb-4">
            <svg className="w-full h-full -rotate-90">
              <circle cx="64" cy="64" r="56" stroke={C.border} strokeWidth="10" fill="none" />
              <circle
                cx="64" cy="64" r="56" stroke={C.primary} strokeWidth="10" fill="none"
                strokeDasharray={`${(result.scorePercent / 100) * 352} 352`} strokeLinecap="round"
              />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-2xl font-semibold" style={{ color: C.primary }}>
              {result.scorePercent}%
            </span>
          </div>
          <p className="font-medium" style={{ color: C.textMain }}>
            {result.scorePercent >= 70
              ? "Excellent work!"
              : result.scorePercent >= 40
              ? "Good job! A little more practice and you'll nail it."
              : "Keep practicing, you'll get there!"}
          </p>
          <p className="text-sm mt-1" style={{ color: C.textFaint }}>
            {result.correctCount} out of {result.totalQuestions} correct
          </p>
        </div>

        <h2 className="text-xs font-semibold uppercase tracking-wide mb-3" style={{ color: C.textFaint }}>
          Question Review
        </h2>
        <div className="space-y-3">
          {result.answers.map((a, i) => (
            <div
              key={i}
              className="rounded-xl border-l-4 p-5"
              style={{ background: C.card, borderColor: a.isCorrect ? C.sage : "#c0503a" }}
            >
              <div className="flex justify-between items-start gap-3 mb-3">
                <p className="font-semibold text-sm" style={{ color: C.textMain }}>
                  Q{i + 1}. {a.question}
                </p>
                <span
                  className="shrink-0 px-2.5 py-1 rounded-full text-xs font-semibold"
                  style={a.isCorrect ? { background: C.successBg, color: C.successText } : { background: C.errorBg, color: C.errorText }}
                >
                  {a.isCorrect ? "✓ Correct" : "✗ Wrong"}
                </span>
              </div>

              <div
                className="rounded-lg p-3 text-sm mb-2"
                style={a.isCorrect ? { background: C.successBg, color: C.successText } : { background: C.errorBg, color: C.errorText }}
              >
                <span className="font-semibold">Your Answer: </span>
                {a.userAnswer || "Not answered"}
              </div>

              {!a.isCorrect && (
                <div className="rounded-lg p-3 text-sm mb-2" style={{ background: C.successBg, color: C.successText }}>
                  <span className="font-semibold">Correct Answer: </span>
                  {a.correctAnswer}
                </div>
              )}

              <div className="rounded-lg p-3 text-sm" style={{ background: C.cardAlt, color: C.textBody }}>
                <span className="font-semibold">Full Answer: </span>
                {a.fullAnswer}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default QuizMode;