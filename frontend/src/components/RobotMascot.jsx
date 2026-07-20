const RobotMascot = ({ className }) => (
  <svg viewBox="0 0 200 260" className={className} xmlns="http://www.w3.org/2000/svg">
    {/* Antenna */}
    <line x1="100" y1="8" x2="100" y2="28" stroke="#7c5cfc" strokeWidth="4" strokeLinecap="round" />
    <circle cx="100" cy="8" r="7" fill="#f97316" />

    {/* Head */}
    <rect x="55" y="28" width="90" height="70" rx="24" fill="#efe9ff" stroke="#7c5cfc" strokeWidth="3" />
    {/* Face screen */}
    <rect x="70" y="45" width="60" height="36" rx="12" fill="#1e1a3a" />
    <circle cx="90" cy="63" r="5" fill="#7fd8ff" />
    <circle cx="110" cy="63" r="5" fill="#7fd8ff" />
    <path d="M92 72 Q100 78 108 72" stroke="#7fd8ff" strokeWidth="2.5" fill="none" strokeLinecap="round" />

    {/* Ears */}
    <circle cx="50" cy="60" r="8" fill="#6366f1" />
    <circle cx="150" cy="60" r="8" fill="#6366f1" />

    {/* Body */}
    <rect x="45" y="105" width="110" height="90" rx="26" fill="#fff" stroke="#7c5cfc" strokeWidth="3" />
    <rect x="70" y="125" width="60" height="40" rx="10" fill="#efe9ff" />
    <circle cx="100" cy="145" r="12" fill="#7c5cfc" opacity="0.15" />
    <path d="M92 145 l6 6 l12 -14" stroke="#10b981" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />

    {/* Left arm - waving */}
    <path
      d="M50 130 Q20 120 15 90"
      stroke="#7c5cfc"
      strokeWidth="10"
      fill="none"
      strokeLinecap="round"
    />
    <circle cx="14" cy="86" r="11" fill="#f97316" />

    {/* Right arm */}
    <path
      d="M150 130 Q175 145 172 175"
      stroke="#7c5cfc"
      strokeWidth="10"
      fill="none"
      strokeLinecap="round"
    />
    <circle cx="173" cy="180" r="11" fill="#6366f1" />

    {/* Legs */}
    <rect x="65" y="195" width="18" height="35" rx="9" fill="#7c5cfc" />
    <rect x="117" y="195" width="18" height="35" rx="9" fill="#7c5cfc" />
    <ellipse cx="74" cy="235" rx="16" ry="8" fill="#1e1a3a" />
    <ellipse cx="126" cy="235" rx="16" ry="8" fill="#1e1a3a" />
  </svg>
);

export default RobotMascot;