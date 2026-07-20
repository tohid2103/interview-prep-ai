import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Sparkles, ChevronLeft, Rocket, ChevronDown, Check, Wand2 } from "lucide-react";
import toast from "react-hot-toast";
import axiosInstance from "../api/axiosInstance";
import { API_PATHS } from "../api/apiPaths";
import { useTheme } from "../context/ThemeContext";
import Navbar from "../components/Navbar";
import QuestionCard from "../components/QuestionCard";

const COUNT_OPTIONS = [5, 10, 15, 20];

const SessionDetail = () => {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const { colors: C } = useTheme();
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [visibleCount, setVisibleCount] = useState(5);
  const [questionCount, setQuestionCount] = useState(10);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const fetchSession = async () => {
    try {
      const res = await axiosInstance.get(API_PATHS.SESSION.GET_ONE(sessionId));
      setSession(res.data);
    } catch (err) {
      toast.error("Failed to load session");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSession();
  }, [sessionId]);

  // Close the count dropdown when clicking outside it
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const res = await axiosInstance.post(
        API_PATHS.SESSION.GENERATE_MORE(sessionId),
        { numberOfQuestions: questionCount }
      );
      setSession(res.data);
      toast.success(`${questionCount} questions generated!`);
    } catch (err) {
      toast.error("Failed to generate questions");
    } finally {
      setGenerating(false);
    }
  };

  const handlePinToggle = (questionId) => {
    setSession((prev) => ({
      ...prev,
      questions: prev.questions.map((q) =>
        q._id === questionId ? { ...q, isPinned: !q.isPinned } : q
      ),
    }));
  };

  const pageStyle = {
    background: C.bg,
    backgroundImage: `radial-gradient(${C.dot} 1px, transparent 1px)`,
    backgroundSize: "22px 22px",
    fontFamily: "'Inter', sans-serif",
  };

  if (loading) {
    return (
      <div className="min-h-screen" style={pageStyle}>
        <Navbar />
        <div className="flex justify-center py-24">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2" style={{ borderColor: C.primary }}></div>
        </div>
      </div>
    );
  }

  if (!session) return null;

  const visibleQuestions = session.questions.slice(0, visibleCount);
  const hasQuestions = session.questions.length > 0;

  return (
    <div className="min-h-screen" style={pageStyle}>
      <Navbar />

      <div className="max-w-6xl mx-auto px-8 py-8">
        <button
          onClick={() => navigate("/dashboard")}
          className="flex items-center gap-1 text-sm mb-4"
          style={{ color: C.textMuted }}
        >
          <ChevronLeft className="w-4 h-4" />
          Dashboard
        </button>

        <div className="rounded-2xl border p-6 mb-6" style={{ background: C.card, borderColor: C.border }}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl mb-2" style={{ fontFamily: "'Fraunces', serif", color: C.textMain }}>
                {session.role}
              </h1>
              <div className="flex flex-wrap gap-2">
                <span className="px-3 py-1 rounded-full text-xs font-medium" style={{ background: C.primary, color: C.primaryText }}>
                  {session.experience} yrs experience
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-medium" style={{ background: C.primary, color: C.primaryText }}>
                  {session.difficulty} Difficulty
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-medium" style={{ background: C.primary, color: C.primaryText }}>
                  {session.questions.length} Q&A
                </span>
              </div>
            </div>

            <div className="flex gap-2">
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2 pl-1 pr-3 py-1 rounded-full border text-sm font-medium"
                  style={{ background: C.bg, borderColor: C.border, color: C.textBody }}
                >
                  <span
                    className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold"
                    style={{ background: C.accent, color: "#fff" }}
                  >
                    {questionCount}
                  </span>
                  Questions
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${dropdownOpen ? "rotate-180" : ""}`} />
                </button>

                {dropdownOpen && (
                  <div
                    className="absolute right-0 mt-2 w-40 rounded-xl border shadow-lg overflow-hidden z-20"
                    style={{ background: C.card, borderColor: C.border }}
                  >
                    {COUNT_OPTIONS.map((count) => (
                      <button
                        key={count}
                        onClick={() => {
                          setQuestionCount(count);
                          setDropdownOpen(false);
                        }}
                        className="w-full flex items-center justify-between gap-2 px-3 py-2.5 text-sm"
                        style={
                          questionCount === count
                            ? { background: C.cardAlt, color: C.accent, fontWeight: 600 }
                            : { color: C.textBody }
                        }
                      >
                        <span className="flex items-center gap-2">
                          <span
                            className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold"
                            style={{ background: C.cardAlt, color: C.textBody }}
                          >
                            {count}
                          </span>
                          {count} Questions
                        </span>
                        {questionCount === count && <Check className="w-3.5 h-3.5" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <button
                onClick={handleGenerate}
                disabled={generating}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-full text-sm font-medium disabled:opacity-60"
                style={{ background: C.cardAlt, color: C.accent }}
              >
                <Sparkles className="w-4 h-4" />
                {generating ? "Generating..." : "Generate"}
              </button>

              {hasQuestions && (
                <button
                  onClick={() => navigate(`/session/${sessionId}/quiz`)}
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-full text-sm font-medium"
                  style={{ background: C.primary, color: C.primaryText }}
                >
                  <Rocket className="w-4 h-4" />
                  Take Test
                </button>
              )}
            </div>
          </div>
        </div>

        {!hasQuestions ? (
          <div className="rounded-2xl border py-20 text-center" style={{ background: C.card, borderColor: C.border }}>
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
              style={{ background: C.cardAlt }}
            >
              <Wand2 className="w-7 h-7" style={{ color: C.accent }} />
            </div>
            <h3 className="font-medium mb-1" style={{ color: C.textMain }}>No questions yet</h3>
            <p className="text-sm" style={{ color: C.textMuted }}>
              Pick a question count above and click "Generate" to get started
            </p>
          </div>
        ) : (
          <>
            <p className="text-xs font-semibold tracking-wide uppercase mb-3" style={{ color: C.textFaint }}>
              Interview Q & A — {session.questions.length} Questions
            </p>
            <div className="space-y-3">
              {visibleQuestions.map((q, i) => (
                <QuestionCard key={q._id} sessionId={sessionId} question={q} index={i} onPinToggle={handlePinToggle} />
              ))}
            </div>

            {visibleCount < session.questions.length && (
              <button
                onClick={() => setVisibleCount((v) => v + 5)}
                className="w-full mt-4 py-3 rounded-xl border text-sm font-medium"
                style={{ background: C.card, borderColor: C.border, color: C.textBody }}
              >
                + Load More
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default SessionDetail;