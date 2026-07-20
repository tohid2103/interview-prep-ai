import { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { Mail, Lock, User, Eye, EyeOff } from "lucide-react";
import axiosInstance from "../api/axiosInstance";
import { API_PATHS } from "../api/apiPaths";
import { AuthContext } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

const Signup = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const { login } = useContext(AuthContext);
  const { colors: C } = useTheme();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !password) {
      toast.error("Please fill in all fields");
      return;
    }
    if (password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    setLoading(true);
    try {
      const res = await axiosInstance.post(API_PATHS.AUTH.SIGNUP, { name, email, password });
      const { token, ...userData } = res.data;
      login(userData, token);
      toast.success("Account created!");
      navigate("/dashboard");
    } catch (err) {
      toast.error(err.response?.data?.message || "Signup failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4"
      style={{
        background: C.bg,
        backgroundImage: `radial-gradient(${C.dot} 1px, transparent 1px)`,
        backgroundSize: "22px 22px",
        fontFamily: "'Inter', sans-serif",
      }}
    >
      <div className="w-full max-w-md">
        <Link to="/" className="flex items-center justify-center gap-2.5 mb-8">
          <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-medium" style={{ background: C.primary, color: C.primaryText }}>
            PM
          </div>
          <span className="text-lg" style={{ fontFamily: "'Fraunces', serif", color: C.textMain }}>
            PrepMate AI
          </span>
        </Link>

        <div className="rounded-2xl border p-8" style={{ background: C.card, borderColor: C.border }}>
          <h1 className="text-2xl mb-1" style={{ fontFamily: "'Fraunces', serif", color: C.textMain }}>
            Create account
          </h1>
          <p className="text-xs mb-6" style={{ color: C.textMuted }}>
            Start preparing for your next interview
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: C.textBody }}>
                Full Name
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: C.textFaint }} />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full Name"
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg border text-sm focus:outline-none"
                  style={{ borderColor: C.border, background: C.bg, color: C.textMain }}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: C.textBody }}>
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: C.textFaint }} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@gmail.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg border text-sm focus:outline-none"
                  style={{ borderColor: C.border, background: C.bg, color: C.textMain }}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: C.textBody }}>
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: C.textFaint }} />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-2.5 rounded-lg border text-sm focus:outline-none"
                  style={{ borderColor: C.border, background: C.bg, color: C.textMain }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2"
                  style={{ color: C.textFaint }}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-full text-sm font-medium transition-transform hover:-translate-y-0.5 disabled:opacity-60"
              style={{ background: C.primary, color: C.primaryText }}
            >
              {loading ? "Creating account..." : "Create Account"}
            </button>
          </form>

          <p className="text-center text-xs mt-6" style={{ color: C.textMuted }}>
            Already have an account?{" "}
            <Link to="/login" className="font-medium hover:underline" style={{ color: C.accent }}>
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Signup;