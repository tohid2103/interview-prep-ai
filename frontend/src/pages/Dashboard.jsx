import { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Plus, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import axiosInstance from "../api/axiosInstance";
import { API_PATHS } from "../api/apiPaths";
import { AuthContext } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import Navbar from "../components/Navbar";
import CreateSessionModal from "../components/CreateSessionModal";

const CARD_ACCENTS = ["#2d4a3a", "#5a7a52", "#c17a4d", "#7a8f6f", "#9c6b45"];

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const { colors: C } = useTheme();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const navigate = useNavigate();

  const fetchSessions = async () => {
    try {
      const res = await axiosInstance.get(API_PATHS.SESSION.GET_ALL);
      setSessions(res.data);
    } catch (err) {
      toast.error("Failed to load sessions");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSessions();
  }, []);

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (!window.confirm("Delete this session?")) return;
    try {
      await axiosInstance.delete(API_PATHS.SESSION.DELETE(id));
      setSessions((prev) => prev.filter((s) => s._id !== id));
      toast.success("Session deleted");
    } catch (err) {
      toast.error("Failed to delete session");
    }
  };

  const filteredSessions = sessions
    .filter((s) => {
      const q = search.toLowerCase();
      return s.role.toLowerCase().includes(q) || s.topicsToFocus?.toLowerCase().includes(q);
    })
    .sort((a, b) => {
      if (filter === "Most Questions") return b.questions.length - a.questions.length;
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

  return (
    <div
      className="min-h-screen"
      style={{
        background: C.bg,
        backgroundImage: `radial-gradient(${C.dot} 1px, transparent 1px)`,
        backgroundSize: "22px 22px",
        fontFamily: "'Inter', sans-serif",
      }}
    >
      <Navbar />

      <div className="max-w-6xl mx-auto px-8 py-10">
        <h1 className="text-3xl mb-1" style={{ fontFamily: "'Fraunces', serif", color: C.textMain }}>
          Welcome back, {user?.name?.split(" ")[0]} 👋
        </h1>
        <p className="text-sm mb-8" style={{ color: C.textMuted }}>
          Continue preparing for your next interview
        </p>

        <div className="flex flex-col sm:flex-row gap-3 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: C.textFaint }} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search sessions by role or topic..."
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border text-sm focus:outline-none"
              style={{ borderColor: C.border, background: C.card, color: C.textMain }}
            />
          </div>
          <div className="flex gap-2">
            {["All", "Recent", "Most Questions"].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className="px-4 py-2.5 rounded-lg text-xs font-medium transition whitespace-nowrap"
                style={
                  filter === f
                    ? { background: C.primary, color: C.primaryText }
                    : { background: C.card, border: `1px solid ${C.border}`, color: C.textBody }
                }
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2" style={{ borderColor: C.primary }}></div>
          </div>
        ) : filteredSessions.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-sm" style={{ color: C.textMuted }}>
              {sessions.length === 0 ? "No sessions yet. Create your first one!" : "No sessions match your search."}
            </p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredSessions.map((session, i) => {
              const accent = CARD_ACCENTS[i % CARD_ACCENTS.length];
              const progress = Math.min((session.questions.length / Math.max(session.questions.length, 10)) * 100, 100);
              return (
                <div
                  key={session._id}
                  onClick={() => navigate(`/session/${session._id}`)}
                  className="group rounded-2xl p-6 border cursor-pointer relative transition-all duration-200 hover:-translate-y-1 hover:shadow-lg"
                  style={{ background: C.card, borderColor: C.border }}
                >
                  <button
                    onClick={(e) => handleDelete(e, session._id)}
                    className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition"
                    style={{ color: C.textFaint }}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center mb-4 text-sm font-semibold"
                    style={{ background: `${accent}1a`, color: accent }}
                  >
                    {session.role.slice(0, 2).toUpperCase()}
                  </div>

                  <h3 className="text-lg mb-1 truncate" style={{ fontFamily: "'Fraunces', serif", color: C.textMain }}>
                    {session.role}
                  </h3>
                  <p className="text-xs mb-4 truncate" style={{ color: C.textMuted }}>
                    {session.topicsToFocus || "No description"}
                  </p>

                  <div className="h-1.5 rounded-full mb-4 overflow-hidden" style={{ background: C.border }}>
                    <div className="h-full rounded-full" style={{ width: `${progress}%`, background: accent }}></div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-medium" style={{ background: C.cardAlt, color: C.textBody }}>
                      {session.experience} yrs exp
                    </span>
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-medium" style={{ background: C.cardAlt, color: C.textBody }}>
                      {session.difficulty}
                    </span>
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-medium" style={{ background: C.cardAlt, color: C.textBody }}>
                      {session.questions.length} Q&A
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <button
        onClick={() => setShowModal(true)}
        className="fixed bottom-8 right-8 flex items-center gap-2 px-5 py-3.5 rounded-full font-medium text-sm shadow-lg transition-transform hover:-translate-y-0.5"
        style={{ background: C.primary, color: C.primaryText }}
      >
        <Plus className="w-4 h-4" />
        Add New
      </button>

      {showModal && (
        <CreateSessionModal
          onClose={() => setShowModal(false)}
          onCreated={(newSession) => {
            setSessions((prev) => [newSession, ...prev]);
            setShowModal(false);
            navigate(`/session/${newSession._id}`);
          }}
        />
      )}
    </div>
  );
};

export default Dashboard;