import { useEffect, useState } from "react";

const RADIUS = 44;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

function Ring({ value, delay = 100, size = 130 }) {
  const [shown, setShown] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setShown(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return (
    <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label={`${Math.round(value * 100)} percent`}>
      <defs>
        <linearGradient id="ringGradient" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff6b35" />
          <stop offset="1" stopColor="#8b5cf6" />
        </linearGradient>
      </defs>
      <circle cx="50" cy="50" r={RADIUS} fill="none" stroke="var(--border)" strokeWidth="8" />
      <circle
        cx="50" cy="50" r={RADIUS} fill="none" stroke="url(#ringGradient)"
        strokeWidth="8" strokeLinecap="round"
        strokeDasharray={CIRCUMFERENCE}
        strokeDashoffset={CIRCUMFERENCE * (1 - shown)}
        transform="rotate(-90 50 50)"
        style={{ transition: "stroke-dashoffset 1.5s cubic-bezier(.2,.8,.2,1)" }}
      />
      <text x="50" y="57" textAnchor="middle" fill="var(--text)" fontSize="20" fontWeight="700">
        {Math.round(value * 100)}%
      </text>
    </svg>
  );
}

export default Ring;
