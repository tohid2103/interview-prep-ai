import { useState } from "react";
import { X, Target, Briefcase, BarChart3, Tag } from "lucide-react";
import toast from "react-hot-toast";
import axiosInstance from "../api/axiosInstance";
import { API_PATHS } from "../api/apiPaths";
import { useTheme } from "../context/ThemeContext";

const DIFFICULTY_OPTIONS = ["Easy", "Medium", "Hard"];

const CreateSessionModal = ({ onClose, onCreated }) => {
  const [role, setRole] = useState("");
  const [experience, setExperience] = useState("");
  const [topicsToFocus, setTopicsToFocus] = useState("");
  const [difficulty, setDifficulty] = useState("Medium");
  const [loading, setLoading] = useState(false);
  const { colors: C } = useTheme();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!role || !experience) {
      toast.error("Role and experience are required");
      return;
    }
    setLoading(true);
    try {
      const res = await axiosInstance.post(API_PATHS.SESSION.CREATE, {
        role,
        experience,
        topicsToFocus,
        difficulty,
      });
      toast.success("Session created!");
      onCreated(res.data);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to create session");
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = { borderColor: C.border, background: C.bg, color: C.textMain };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 px-4">
      <div className="rounded-2xl w-full max-w-lg p-6 relative shadow-xl max-h-[90vh] overflow-y-auto" style={{ background: C.card }}>
        <button onClick={onClose} className="absolute top-5 right-5" style={{ color: C.textFaint }}>
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: C.cardAlt }}>
            <Target className="w-5 h-5" style={{ color: C.accent }} />
          </div>
          <h2 className="text-xl" style={{ fontFamily: "'Fraunces', serif", color: C.textMain }}>
            Start a New Interview Session
          </h2>
        </div>
        <p className="text-xs mb-6" style={{ color: C.textMuted }}>
          Fill in the details to get personalized AI-generated questions.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="flex items-center gap-1.5 text-xs font-medium mb-1.5" style={{ color: C.textBody }}>
              <Briefcase className="w-3.5 h-3.5" />
              Target Role
            </label>
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="e.g., Data Scientist, DevOps Engineer"
              className="w-full px-3.5 py-2.5 rounded-lg border text-sm focus:outline-none"
              style={inputStyle}
            />
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-xs font-medium mb-1.5" style={{ color: C.textBody }}>
              <BarChart3 className="w-3.5 h-3.5" />
              Years of Experience
            </label>
            <input
              type="number"
              min="0"
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
              placeholder="e.g., 3"
              className="w-full px-3.5 py-2.5 rounded-lg border text-sm focus:outline-none"
              style={inputStyle}
            />
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-xs font-medium mb-1.5" style={{ color: C.textBody }}>
              <Tag className="w-3.5 h-3.5" />
              Topics to Focus On <span style={{ color: C.textFaint }}>(optional)</span>
            </label>
            <input
              type="text"
              value={topicsToFocus}
              onChange={(e) => setTopicsToFocus(e.target.value)}
              placeholder="e.g., React, Node.js, MongoDB"
              className="w-full px-3.5 py-2.5 rounded-lg border text-sm focus:outline-none"
              style={inputStyle}
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: C.textBody }}>
              Difficulty Level
            </label>
            <div className="grid grid-cols-3 gap-2">
              {DIFFICULTY_OPTIONS.map((level) => (
                <button
                  key={level}
                  type="button"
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

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-full text-sm font-medium transition-transform hover:-translate-y-0.5 disabled:opacity-60 mt-2"
            style={{ background: C.primary, color: C.primaryText }}
          >
            {loading ? "Creating session..." : "Create Session →"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateSessionModal;