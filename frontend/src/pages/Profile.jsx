import { useState, useEffect, useContext, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Camera, Key, Trash2, ChevronDown, Pencil, Eye, EyeOff, LayoutDashboard } from "lucide-react";
import toast from "react-hot-toast";
import axiosInstance from "../api/axiosInstance";
import { API_PATHS } from "../api/apiPaths";
import { AuthContext } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import Navbar from "../components/Navbar";

const Profile = () => {
  const { user, updateUser, logout } = useContext(AuthContext);
  const { colors: C } = useTheme();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [tab, setTab] = useState("overview");
  const [stats, setStats] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState(user?.name || "");
  const [isEditingName, setIsEditingName] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const nameChanged = name !== user?.name;

  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [deleting, setDeleting] = useState(false);

  const StatCard = ({ icon, value, label }) => (
    <div className="rounded-xl border p-5 text-center relative overflow-hidden" style={{ background: C.card, borderColor: C.border }}>
      <div className="text-2xl mb-1">{icon}</div>
      <p className="text-2xl" style={{ fontFamily: "'Fraunces', serif", color: C.textMain }}>{value}</p>
      <p className="text-xs mt-0.5" style={{ color: C.textMuted }}>{label}</p>
    </div>
  );

  useEffect(() => {
    const load = async () => {
      try {
        const [statsRes, sessionsRes] = await Promise.all([
          axiosInstance.get(API_PATHS.STATS.OVERVIEW),
          axiosInstance.get(API_PATHS.SESSION.GET_ALL),
        ]);
        setStats(statsRes.data);
        setSessions(sessionsRes.data);
      } catch (err) {
        toast.error("Failed to load profile data");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  useEffect(() => {
    if (tab !== "history") return;
    axiosInstance
      .get(API_PATHS.STATS.QUIZ_HISTORY)
      .then((res) => setHistory(res.data))
      .catch(() => toast.error("Failed to load quiz history"));
  }, [tab]);

  const initials = user?.name?.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase();
  const uniqueRoles = [...new Set(sessions.map((s) => s.role))];

  const handleSaveProfile = async () => {
    if (!name.trim()) {
      toast.error("Name cannot be empty");
      return;
    }
    setSavingProfile(true);
    try {
      const res = await axiosInstance.put(API_PATHS.AUTH.UPDATE_PROFILE, { name });
      updateUser({ ...user, ...res.data });
      toast.success("Profile updated");
      setIsEditingName(false);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update profile");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleCancelProfile = () => {
    setName(user?.name || "");
    setIsEditingName(false);
  };

  const handleImageSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image must be under 2MB");
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const res = await axiosInstance.put(API_PATHS.AUTH.UPDATE_PROFILE, {
          profileImageUrl: reader.result,
        });
        updateUser({ ...user, ...res.data });
        toast.success("Profile picture updated");
      } catch (err) {
        toast.error("Failed to update picture");
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = async () => {
    try {
      const res = await axiosInstance.put(API_PATHS.AUTH.UPDATE_PROFILE, { profileImageUrl: "" });
      updateUser({ ...user, ...res.data });
      toast.success("Profile picture removed");
    } catch (err) {
      toast.error("Failed to remove picture");
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error("Please fill in all fields");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("New passwords don't match");
      return;
    }
    if (newPassword.length < 6) {
      toast.error("New password must be at least 6 characters");
      return;
    }
    setChangingPassword(true);
    try {
      await axiosInstance.put(API_PATHS.AUTH.CHANGE_PASSWORD, { currentPassword, newPassword });
      toast.success("Password changed successfully");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setShowPasswordForm(false);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to change password");
    } finally {
      setChangingPassword(false);
    }
  };

  const handleDeleteAccount = async () => {
    const confirmed = window.confirm(
      "This will permanently delete your account, all sessions, and quiz history. This cannot be undone. Continue?"
    );
    if (!confirmed) return;

    setDeleting(true);
    try {
      await axiosInstance.delete(API_PATHS.AUTH.DELETE_ACCOUNT);
      toast.success("Account deleted");
      logout();
      navigate("/");
    } catch (err) {
      toast.error("Failed to delete account");
      setDeleting(false);
    }
  };

  const inputStyle = { borderColor: C.border, background: C.bg, color: C.textMain };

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

      <div className="max-w-4xl mx-auto px-8 py-8">
        <div className="rounded-2xl border overflow-hidden mb-6" style={{ background: C.card, borderColor: C.border }}>
          <div className="relative h-24" style={{ background: `linear-gradient(90deg, ${C.primary}, ${C.sage}, ${C.accent})` }}>
            <button
              onClick={() => navigate("/dashboard")}
              className="absolute top-4 right-4 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium"
              style={{ background: "rgba(0,0,0,0.25)", color: "#fff" }}
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              Dashboard
            </button>
          </div>

          <div className="px-6 pb-6 text-center -mt-12">
            <div className="relative inline-block">
              <div
                className="w-24 h-24 rounded-full border-4 flex items-center justify-center text-3xl font-medium mx-auto overflow-hidden"
                style={{ background: C.primary, borderColor: C.card, color: C.primaryText }}
              >
                {user?.profileImageUrl ? (
                  <img src={user.profileImageUrl} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  initials || "U"
                )}
              </div>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="absolute bottom-0 right-0 w-8 h-8 rounded-full border-2 flex items-center justify-center"
                style={{ background: C.primaryDark, borderColor: C.card }}
              >
                <Camera className="w-3.5 h-3.5" style={{ color: C.primaryText }} />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageSelect}
              />
            </div>

            {user?.profileImageUrl && (
              <button
                onClick={handleRemoveImage}
                className="text-[11px] font-medium mt-2 hover:underline"
                style={{ color: "#c0503a" }}
              >
                Remove Photo
              </button>
            )}

            <div className="max-w-xs mx-auto mt-4">
              {isEditingName ? (
                <div className="space-y-2">
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoFocus
                    className="w-full text-center px-3.5 py-2 rounded-lg border text-sm font-semibold"
                    style={{ ...inputStyle, fontFamily: "'Fraunces', serif" }}
                  />
                  <div className="flex gap-2 justify-center pt-1">
                    <button
                      onClick={handleSaveProfile}
                      disabled={savingProfile || !nameChanged}
                      className="px-4 py-2 rounded-full text-xs font-medium disabled:opacity-40"
                      style={{ background: C.primaryDark, color: C.primaryText }}
                    >
                      {savingProfile ? "Saving..." : "Save Changes"}
                    </button>
                    <button
                      onClick={handleCancelProfile}
                      className="px-4 py-2 rounded-full text-xs font-medium"
                      style={{ background: C.cardAlt, color: C.textBody }}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center gap-2">
                  <h1 className="text-xl" style={{ fontFamily: "'Fraunces', serif", color: C.textMain }}>
                    {user?.name}
                  </h1>
                  <button
                    onClick={() => setIsEditingName(true)}
                    className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
                    style={{ background: C.cardAlt, color: C.textMuted }}
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
              <p className="text-sm mt-1" style={{ color: C.textMuted }}>{user?.email}</p>
            </div>

            {uniqueRoles.length > 0 && (
              <div className="flex flex-wrap justify-center gap-2 mt-4">
                {uniqueRoles.map((role) => (
                  <span key={role} className="px-3 py-1 rounded-full text-xs font-medium" style={{ background: C.cardAlt, color: C.textBody }}>
                    {role}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex rounded-xl border p-1 mb-6" style={{ background: C.card, borderColor: C.border }}>
          {[
            { id: "overview", label: "Overview" },
            { id: "history", label: "History" },
            { id: "settings", label: "Settings" },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className="flex-1 py-2.5 rounded-lg text-sm font-medium transition"
              style={tab === t.id ? { background: C.primary, color: C.primaryText } : { color: C.textMuted }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2" style={{ borderColor: C.primary }}></div>
          </div>
        ) : tab === "overview" ? (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
              <StatCard icon="📄" value={stats.sessions} label="Sessions" />
              <StatCard icon="❓" value={stats.questions} label="Questions" />
              <StatCard icon="📌" value={stats.pinned} label="Pinned" />
              <StatCard icon="💡" value={stats.explained} label="Explained" />
              <StatCard icon="🎭" value={stats.roles} label="Roles" />
              <StatCard icon="🏆" value={stats.testsTaken} label="Tests Taken" />
            </div>

            <div className="rounded-xl border p-6 text-center" style={{ background: C.card, borderColor: C.border }}>
              <p className="text-sm mb-2" style={{ color: C.textMuted }}>Average Quiz Score</p>
              <p className="text-4xl" style={{ fontFamily: "'Fraunces', serif", color: C.primary }}>{stats.avgScore}%</p>
            </div>
          </>
        ) : tab === "history" ? (
          <div className="space-y-3">
            {history.length === 0 ? (
              <p className="text-center py-10 text-sm" style={{ color: C.textMuted }}>No quizzes taken yet.</p>
            ) : (
              history.map((h) => (
                <div key={h._id} className="rounded-xl border p-4 flex items-center justify-between" style={{ background: C.card, borderColor: C.border }}>
                  <div>
                    <p className="font-medium text-sm" style={{ color: C.textMain }}>{h.session?.role || "Session"}</p>
                    <p className="text-xs" style={{ color: C.textFaint }}>
                      {new Date(h.createdAt).toLocaleDateString()} · {h.difficulty} · {h.correctCount}/{h.totalQuestions} correct
                    </p>
                  </div>
                  <span className="text-lg font-semibold" style={{ color: C.primary }}>{h.scorePercent}%</span>
                </div>
              ))
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="rounded-xl border p-6" style={{ background: C.card, borderColor: C.border }}>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: C.cardAlt }}>
                  <Key className="w-4 h-4" style={{ color: C.sage }} />
                </div>
                <div>
                  <p className="text-sm font-semibold" style={{ color: C.textMain }}>Security</p>
                  <p className="text-xs" style={{ color: C.textMuted }}>Manage your password and account security</p>
                </div>
              </div>

              <button
                onClick={() => setShowPasswordForm(!showPasswordForm)}
                className="w-full flex items-center justify-between px-4 py-3 rounded-lg text-sm font-medium"
                style={{ background: C.bg, color: C.textBody }}
              >
                <span className="flex items-center gap-2">
                  <Key className="w-3.5 h-3.5" />
                  Change Password
                </span>
                <ChevronDown className={`w-4 h-4 transition-transform ${showPasswordForm ? "rotate-180" : ""}`} />
              </button>

              {showPasswordForm && (
                <form onSubmit={handleChangePassword} className="mt-4 space-y-3">
                  <div className="relative">
                    <input
                      type={showCurrent ? "text" : "password"}
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="Current password"
                      className="w-full px-3.5 py-2.5 pr-10 rounded-lg border text-sm focus:outline-none"
                      style={inputStyle}
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrent(!showCurrent)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2"
                      style={{ color: C.textFaint }}
                    >
                      {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>

                  <div className="relative">
                    <input
                      type={showNew ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="New password"
                      className="w-full px-3.5 py-2.5 pr-10 rounded-lg border text-sm focus:outline-none"
                      style={inputStyle}
                    />
                    <button
                      type="button"
                      onClick={() => setShowNew(!showNew)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2"
                      style={{ color: C.textFaint }}
                    >
                      {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>

                  <div className="relative">
                    <input
                      type={showConfirm ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Confirm new password"
                      className="w-full px-3.5 py-2.5 pr-10 rounded-lg border text-sm focus:outline-none"
                      style={inputStyle}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm(!showConfirm)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2"
                      style={{ color: C.textFaint }}
                    >
                      {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={changingPassword}
                    className="w-full py-2.5 rounded-full text-sm font-medium disabled:opacity-60"
                    style={{ background: C.primary, color: C.primaryText }}
                  >
                    {changingPassword ? "Updating..." : "Update Password"}
                  </button>
                </form>
              )}
            </div>

            <div className="rounded-xl border p-6" style={{ background: C.card, borderColor: "#c0503a" }}>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: C.errorBg }}>
                  <Trash2 className="w-4 h-4" style={{ color: C.errorText }} />
                </div>
                <div>
                  <p className="text-sm font-semibold" style={{ color: C.errorText }}>Danger Zone</p>
                  <p className="text-xs" style={{ color: C.textMuted }}>Irreversible actions</p>
                </div>
              </div>

              <button
                onClick={handleDeleteAccount}
                disabled={deleting}
                className="px-4 py-2.5 rounded-full text-sm font-medium disabled:opacity-60"
                style={{ background: C.errorBg, color: C.errorText }}
              >
                {deleting ? "Deleting..." : "Delete My Account"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;