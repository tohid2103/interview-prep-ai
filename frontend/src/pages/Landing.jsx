import { Link } from "react-router-dom";
import { ArrowRight, Sparkles } from "lucide-react";
import {
  FaReact,
  FaNodeJs,
  FaJava,
  FaPython,
  FaChartBar,
  FaBrain,
  FaFigma,
  FaShieldAlt,
  FaCloud,
  FaLayerGroup,
} from "react-icons/fa";

const FEATURES = [
  { icon: "🤖", title: "AI Interview Practice", desc: "Practice technical and HR questions prompted according to your selected role." },
  { icon: "📝", title: "Role-Based Quizzes", desc: "Attempt quizzes for MERN, Java, Python, DSA, AI/ML, and more." },
  { icon: "📊", title: "Performance Dashboard", desc: "Track your quiz scores, strengths, weak areas and daily learning progress." },
  { icon: "🎙️", title: "Mock Interview", desc: "Experience real interview scenarios with AI-generated questions." },
  { icon: "📈", title: "Progress Analytics", desc: "Know exactly where you need improvement before your next interview." },
  { icon: "🔥", title: "Daily Challenges", desc: "Stay consistent with daily quizzes and interview practice." },
];

const JOURNEY = [
  { icon: "👤", title: "Choose Role", desc: "Select your target role and get a personalized plan." },
  { icon: "✏️", title: "Practice Daily", desc: "Attempt curated and practice interview questions." },
  { icon: "📊", title: "Improve Score", desc: "Analyze your performance and work on weak areas." },
  { icon: "🎤", title: "Master Interviews", desc: "Take mock interviews and build real confidence." },
  { icon: "🏆", title: "Get Placement Ready", desc: "Track progress and become interview ready." },
];

const ROLES = [
  { Icon: FaReact, name: "Frontend Developer", color: "#5a7a52" },
  { Icon: FaNodeJs, name: "Backend Developer", color: "#5a7a52" },
  { Icon: FaLayerGroup, name: "Full Stack Developer", color: "#c17a4d" },
  { Icon: FaJava, name: "Java Developer", color: "#c17a4d" },
  { Icon: FaPython, name: "Python Developer", color: "#2d4a3a" },
  { Icon: FaChartBar, name: "Data Analyst", color: "#5a7a52" },
  { Icon: FaBrain, name: "Data Scientist", color: "#c17a4d" },
  { Icon: FaFigma, name: "UI/UX Designer", color: "#2d4a3a" },
  { Icon: FaShieldAlt, name: "Cyber Security", color: "#5a7a52" },
  { Icon: FaCloud, name: "Cloud Engineer", color: "#c17a4d" },
];

const Landing = () => {
  return (
    <div
      className="min-h-screen overflow-hidden"
      style={{
        background: "#f3ede0",
        backgroundImage: "radial-gradient(#d9d2bf 1px, transparent 1px)",
        backgroundSize: "22px 22px",
        fontFamily: "'Inter', sans-serif",
      }}
    >
      {/* Navbar */}
      <nav className="max-w-6xl mx-auto px-8 py-6 flex items-center justify-between flex-wrap gap-4">
        <Link to="/" className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-medium text-[#f3ede0]" style={{ background: "#2d4a3a" }}>
            PM
          </div>
          <div>
            <p className="text-base leading-tight" style={{ fontFamily: "'Fraunces', serif", color: "#22331f" }}>
               PrepMate AI
            </p>
          </div>
        </Link>
        <div className="hidden md:flex gap-7 text-xs tracking-wide" style={{ color: "#54604c" }}>
          <a href="#features">Features</a>
          <a href="#journey">Journey</a>
          <a href="#roles">Roles</a>
        </div>
        <div className="flex items-center gap-4">
          <Link to="/login" className="text-xs font-medium" style={{ color: "#2d4a3a" }}>
            Log in
          </Link>
          <Link
            to="/signup"
            className="text-xs tracking-widest px-5 py-2.5 rounded-full text-[#f3ede0] transition-transform hover:-translate-y-0.5"
            style={{ background: "#2d4a3a" }}
          >
            Start Practicing
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-8 pt-8 pb-24 grid md:grid-cols-[1.2fr_1fr] gap-14 items-start">
        <div>
          <span
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[10px] tracking-widest mb-6"
            style={{ background: "#eee7d5", color: "#c17a4d" }}
          >
            <Sparkles className="w-3 h-3" />
            AI POWERED PLACEMENT PREPARATION
          </span>

          <h1 className="text-4xl md:text-5xl leading-tight mb-5" style={{ fontFamily: "'Fraunces', serif", color: "#22331f" }}>
            Crack your next
            <br />
            placement with{" "}
            <span style={{ fontStyle: "italic", color: "#5a7a52" }}>confidence.</span>
          </h1>

          <p className="text-sm leading-relaxed max-w-md mb-8" style={{ color: "#54604c" }}>
            Practice smarter with role-based quizzes, AI-generated interview
            questions, real interview simulations, and personalized progress
            tracking - all in one place.
          </p>

          <div className="flex flex-wrap gap-3 mb-8">
            <Link
              to="/signup"
              className="flex items-center gap-2 text-sm px-6 py-3.5 rounded-full text-[#f3ede0] transition-transform hover:-translate-y-0.5"
              style={{ background: "#2d4a3a" }}
            >
              Start Practicing
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="#journey"
              className="text-sm px-6 py-3.5 rounded-full border transition-colors hover:bg-white"
              style={{ borderColor: "#9aa38f", color: "#2d4a3a" }}
            >
              Explore Journey
            </a>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex">
              <div className="w-8 h-8 rounded-full -mr-2 border-2" style={{ background: "#c17a4d", borderColor: "#f3ede0" }}></div>
              <div className="w-8 h-8 rounded-full -mr-2 border-2" style={{ background: "#5a7a52", borderColor: "#f3ede0" }}></div>
              <div className="w-8 h-8 rounded-full border-2" style={{ background: "#2d4a3a", borderColor: "#f3ede0" }}></div>
            </div>
            <p className="text-xs" style={{ color: "#54604c" }}>
              150+ students are preparing smarter for interviews with PrepMate AI
            </p>
          </div>
        </div>

        {/* Built For card */}
        <div
          className="rounded-2xl p-6 border"
          style={{ background: "#faf7ef", borderColor: "#e2dbc8" }}
        >
          <p className="text-[11px] tracking-widest mb-1" style={{ color: "#c17a4d" }}>
            BUILT FOR
          </p>
          {[
            "Frontend Developers", "Backend Developers", "Full Stack Developers", "Java Developers",
            "Python Developers", "Data Analysts", "Data Scientists", "Every Tech Role",
          ].map((role) => (
            <div
              key={role}
              className="group flex items-center gap-2.5 py-3 border-t text-xs font-medium transition-colors"
              style={{ borderColor: "#e2dbc8", color: "#2d4a3a" }}
            >
              <Sparkles
                className="w-3.5 h-3.5 transition-transform duration-200 group-hover:rotate-45"
                style={{ color: "#c17a4d" }}
              />
              {role}
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="max-w-6xl mx-auto px-8 pb-24 text-center">
        <p className="text-[11px] tracking-widest mb-3" style={{ color: "#c17a4d" }}>
          FEATURES
        </p>
        <h2 className="text-3xl md:text-4xl mb-14" style={{ fontFamily: "'Fraunces', serif", color: "#22331f" }}>
          Everything you need to get placement ready
        </h2>

        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-5 text-left">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="group rounded-2xl p-6 border transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:bg-white"
              style={{ background: "#faf7ef", borderColor: "#e2dbc8" }}
            >
              <div
                className="w-11 h-11 rounded-xl flex items-center justify-center text-xl mb-4 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6"
                style={{ background: "#eee7d5" }}
              >
                {f.icon}
              </div>
              <p className="text-sm font-semibold mb-1.5" style={{ color: "#22331f" }}>
                {f.title}
              </p>
              <p className="text-xs leading-relaxed" style={{ color: "#6b7263" }}>
                {f.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Journey - connected circular steps */}
      <section id="journey" className="max-w-6xl mx-auto px-8 pb-24 text-center">
        <p className="text-[11px] tracking-widest mb-3" style={{ color: "#c17a4d" }}>
          YOUR JOURNEY
        </p>
        <h2 className="text-3xl md:text-4xl mb-16" style={{ fontFamily: "'Fraunces', serif", color: "#22331f" }}>
          Your placement journey
        </h2>

        <div className="relative grid grid-cols-2 md:grid-cols-5 gap-y-10 gap-x-4">
          <div className="hidden md:block absolute top-8 left-[10%] right-[10%] h-px" style={{ background: "#d6cdb3" }}></div>

          {JOURNEY.map((step, i) => (
            <div key={i} className="group relative flex flex-col items-center px-2">
              <div
                className="relative w-16 h-16 rounded-full flex items-center justify-center text-xl border mb-4 z-10 transition-all duration-300 group-hover:-translate-y-1 group-hover:border-[#2d4a3a]"
                style={{ background: "#faf7ef", borderColor: "#e2dbc8" }}
              >
                {step.icon}
                <span
                  className="absolute -bottom-1.5 -right-1.5 w-6 h-6 rounded-full text-[10px] font-medium flex items-center justify-center text-[#f3ede0]"
                  style={{ background: "#c17a4d" }}
                >
                  {i + 1}
                </span>
              </div>
              <p className="text-xs font-semibold mb-1" style={{ color: "#22331f" }}>
                {step.title}
              </p>
              <p className="text-[11px] leading-relaxed max-w-[140px]" style={{ color: "#6b7263" }}>
                {step.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Roles strip */}
      <section id="roles" className="max-w-6xl mx-auto px-8 pb-24 text-center">
        <p className="text-[11px] tracking-widest mb-3" style={{ color: "#c17a4d" }}>
          PREPARE FOR EVERY ROLE
        </p>
        <h2 className="text-3xl md:text-4xl mb-12" style={{ fontFamily: "'Fraunces', serif", color: "#22331f" }}>
          Practice. Improve. Succeed.
        </h2>

        <div className="flex flex-wrap justify-center gap-3">
          {ROLES.map(({ Icon, name, color }) => (
            <div
              key={name}
              className="flex items-center gap-2.5 px-5 py-3 rounded-xl border text-xs font-medium transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm hover:bg-white cursor-default"
              style={{ background: "#faf7ef", borderColor: "#e2dbc8", color: "#2d4a3a" }}
            >
              <Icon className="w-4 h-4" style={{ color }} />
              {name}
            </div>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="max-w-6xl mx-auto px-8 pb-24">
        <div
          className="rounded-3xl p-12 flex flex-col md:flex-row items-center justify-between gap-8"
          style={{ background: "#2d4a3a" }}
        >
          <div>
            <h2 className="text-3xl mb-3" style={{ fontFamily: "'Fraunces', serif", color: "#f3ede0" }}>
              Ready to crack your dream job?
            </h2>
            <p className="text-sm mb-7" style={{ color: "#cfd8c8" }}>
              Start practicing today and build the confidence to ace every interview.
            </p>
            <Link
              to="/signup"
              className="inline-flex items-center gap-2 text-sm px-7 py-3.5 rounded-full transition-transform hover:-translate-y-0.5"
              style={{ background: "#f3ede0", color: "#2d4a3a" }}
            >
              Start Practicing Now
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="w-56 h-56 shrink-0 flex items-center justify-center">
            <img
              src="/src/assets/hero-illustration.svg"
              alt="Person preparing for interview"
              className="w-full h-full object-contain"
            />
          </div>
        </div>
      </section>

      {/* Solid Deep Green Footer (Adjusted Layout with Green Background) */}
      <footer 
        className="py-10 px-8 border-t text-xs" 
        style={{ background: "#2d4a3a", borderColor: "rgba(243, 237, 224, 0.1)" }}
      >
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          
          {/* Left: Brand Identity */}
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-medium text-[#2d4a3a]" style={{ background: "#f3ede0" }}>
              PM
            </div>
            <p className="font-semibold tracking-wide text-[#f3ede0]" style={{ fontFamily: "'Fraunces', serif" }}>
              PrepMate AI
            </p>
            <span className="text-[10px] text-[#cfd8c8] hidden md:inline">| AI Placement Prep</span>
          </div>

          {/* Center: Clean Navigation Links */}
          <div className="flex gap-7 tracking-wide text-[11px] text-[#cfd8c8]">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#journey" className="hover:text-white transition-colors">Journey</a>
            <a href="#roles" className="hover:text-white transition-colors">Roles</a>
          </div>

          {/* Right: Copyright Text */}
          <div className="text-[10px] text-[#cfd8c8]/70">
            © 2026 PrepMate AI. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
