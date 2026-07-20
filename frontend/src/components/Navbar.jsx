import { useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Sun, Moon, LogOut } from "lucide-react";
import { AuthContext } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const { mode, toggleTheme, colors: C } = useTheme();
  const navigate = useNavigate();

  const initials = user?.name
    ?.split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="border-b" style={{ background: C.bg, borderColor: C.border }}>
      <div className="max-w-6xl mx-auto px-8 py-4 flex items-center justify-between">
        <Link to="/dashboard" className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-medium"
            style={{ background: C.primary, color: C.primaryText }}
          >
            PM
          </div>
          <div>
            <p className="text-base leading-tight" style={{ fontFamily: "'Fraunces', serif", color: C.textMain }}>
              PrepMate AI
            </p>
            <p className="text-[10px] tracking-widest" style={{ color: C.textMuted }}>
              AI PLACEMENT PREP
            </p>
          </div>
        </Link>

        <div className="flex items-center gap-4">
          <button
            onClick={toggleTheme}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition"
            style={{ background: C.cardAlt, color: C.textBody }}
          >
            {mode === "light" ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
            {mode === "light" ? "Dark" : "Light"}
          </button>

          <Link to="/profile" className="flex items-center gap-2.5 group">
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-medium"
              style={{ background: C.sage, color: C.primaryText }}
            >
              {initials || "U"}
            </div>
            <div className="text-left hidden sm:block">
              <p className="text-sm font-medium leading-tight" style={{ color: C.textMain }}>
                {user?.name}
              </p>
              <span className="text-[11px] group-hover:underline" style={{ color: C.accent }}>
                Profile
              </span>
            </div>
          </Link>

          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 text-xs font-medium transition-colors hover:text-red-500"
            style={{ color: C.textMuted }}
          >
            <LogOut className="w-3.5 h-3.5" />
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;