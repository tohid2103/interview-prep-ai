import { useState } from "react";
import { ChevronDown, Pin, Sparkles, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import axiosInstance from "../api/axiosInstance";
import { API_PATHS } from "../api/apiPaths";
import { useTheme } from "../context/ThemeContext";

const QuestionCard = ({ sessionId, question, index, onPinToggle }) => {
  const [expanded, setExpanded] = useState(false);
  const [explanation, setExplanation] = useState(null);
  const [explaining, setExplaining] = useState(false);
  const { colors: C } = useTheme();

  const handleLearnMore = async () => {
    if (explanation) {
      setExpanded(!expanded);
      return;
    }
    setExplaining(true);
    setExpanded(true);
    try {
      const res = await axiosInstance.post(API_PATHS.SESSION.EXPLAIN_QUESTION(sessionId, question._id));
      setExplanation(res.data);
    } catch (err) {
      toast.error("Failed to load explanation");
      setExpanded(false);
    } finally {
      setExplaining(false);
    }
  };

  const handlePin = async (e) => {
    e.stopPropagation();
    try {
      await axiosInstance.put(API_PATHS.SESSION.TOGGLE_PIN(sessionId, question._id));
      onPinToggle(question._id);
    } catch (err) {
      toast.error("Failed to update pin");
    }
  };

  return (
    <div className="rounded-xl border overflow-hidden" style={{ background: C.card, borderColor: C.border }}>
      <div className="flex items-center gap-4 px-5 py-4">
        <span
          className="w-8 h-8 shrink-0 rounded-full text-xs font-semibold flex items-center justify-center"
          style={{ background: C.cardAlt, color: C.textMuted }}
        >
          Q{index + 1}
        </span>
        <p className="flex-1 text-sm font-medium" style={{ color: C.textMain }}>
          {question.question}
        </p>
        <button
          onClick={handleLearnMore}
          disabled={explaining}
          className="shrink-0 flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium disabled:opacity-60"
          style={{ background: C.primary, color: C.primaryText }}
        >
          {explaining ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
          Learn More
        </button>
        <button onClick={handlePin} className="shrink-0">
          <Pin
            className="w-4 h-4 transition"
            style={question.isPinned ? { fill: C.accent, color: C.accent } : { color: C.textFaint }}
          />
        </button>
        <button onClick={() => setExpanded(!expanded)} className="shrink-0" style={{ color: C.textFaint }}>
          <ChevronDown className={`w-4 h-4 transition-transform ${expanded ? "rotate-180" : ""}`} />
        </button>
      </div>

      {expanded && (
        <div className="px-5 pb-5 border-t pt-4" style={{ borderColor: C.border }}>
          <p className="text-sm leading-relaxed mb-3" style={{ color: C.textBody }}>
            <span className="font-semibold" style={{ color: C.textMain }}>
              Answer:{" "}
            </span>
            {question.answer}
          </p>

          {explaining && <p className="text-xs" style={{ color: C.textFaint }}>Loading deeper explanation...</p>}

          {explanation && (
            <div className="rounded-lg p-4 mt-3" style={{ background: C.cardAlt }}>
              <h4 className="text-sm font-semibold mb-1.5" style={{ color: C.textMain }}>
                💡 {explanation.title}
              </h4>
              <p className="text-sm leading-relaxed mb-2" style={{ color: C.textBody }}>
                {explanation.explanation}
              </p>
              {explanation.example && (
                <pre
                  className="text-xs rounded-lg p-3 overflow-x-auto mt-2"
                  style={{ background: C.primaryDark, color: C.sage }}
                >
                  {explanation.example}
                </pre>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default QuestionCard;