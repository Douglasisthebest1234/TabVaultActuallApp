import { useEffect, useState } from 'react';

// A burst of confetti in the group colors. Bump `burst` to fire it again; `big` is for level ups.
const COLORS = ['#e9791c', '#2c78d0', '#8a55e8', '#1f9a55', '#ffd23f', '#ff6b9a'];
const EMOJI = ['⭐', '📚', '🎮', '✨', '🎉'];

function makePieces(big) {
  return Array.from({ length: big ? 90 : 50 }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    delay: Math.random() * 0.35,
    duration: 1.6 + Math.random() * 1.2,
    drift: (Math.random() - 0.5) * 220,
    spin: (Math.random() - 0.5) * 1080,
    color: COLORS[i % COLORS.length],
    emoji: i % 7 === 0 ? EMOJI[i % EMOJI.length] : null,
    round: i % 3 === 0,
  }));
}

export default function Confetti({ burst, big = false }) {
  const [pieces, setPieces] = useState([]);

  useEffect(() => {
    if (!burst) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    setPieces(makePieces(big));
    const timer = setTimeout(() => setPieces([]), 3200);
    return () => clearTimeout(timer);
  }, [burst, big]);

  if (!pieces.length) return null;
  return (
    <div className="confetti" aria-hidden="true">
      {pieces.map((p) => (
        <span
          key={`${burst}-${p.id}`}
          className={`confetti-piece${p.round ? ' is-round' : ''}${p.emoji ? ' is-emoji' : ''}`}
          style={{
            left: `${p.left}%`,
            background: p.emoji ? 'none' : p.color,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            '--drift': `${p.drift}px`,
            '--spin': `${p.spin}deg`,
          }}
        >
          {p.emoji}
        </span>
      ))}
    </div>
  );
}
