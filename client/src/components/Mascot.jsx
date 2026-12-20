// Vaulty, the TabVault robot, drawn to match the robot from the TabVault ad:
// a navy capsule body, a dark face screen with a teal ring, glowing eyes,
// orange and teal stripes, and little black arms. The belly is a vault dial.
import { useEffect, useRef, useState } from 'react';

// With `watch`, Vaulty's eyes follow the mouse (or finger) around the page.
function useLookAt(ref, enabled) {
  const [look, setLook] = useState({ x: 0, y: 0 });
  useEffect(() => {
    if (!enabled) return undefined;
    let frame = 0;
    function onMove(event) {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const box = ref.current?.getBoundingClientRect();
        if (!box) return;
        const dx = event.clientX - (box.left + box.width / 2);
        const dy = event.clientY - (box.top + box.height * 0.36);
        const dist = Math.hypot(dx, dy) || 1;
        const reach = Math.min(1, dist / 160); // eyes move less when the pointer is close
        setLook({ x: (dx / dist) * 3.2 * reach, y: (dy / dist) * 2.6 * reach });
      });
    }
    window.addEventListener('pointermove', onMove);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onMove);
    };
  }, [ref, enabled]);
  return look;
}

export default function Mascot({ mood = 'idle', size = 72, className = '', watch = false }) {
  const ref = useRef(null);
  const look = useLookAt(ref, watch);
  const cheerful = mood === 'happy' || mood === 'party';
  return (
    <svg
      ref={ref}
      className={`mascot mascot-${mood} ${className}`}
      width={size}
      height={size * (140 / 120)}
      viewBox="0 0 120 140"
      role="img"
      aria-label="Vaulty the TabVault robot"
    >
      <ellipse className="mascot-shadow" cx="60" cy="133" rx="30" ry="4.5" fill="#0f1a2e" opacity="0.15" />
      <g className="mascot-bob">
        {/* Arms sit behind the body */}
        <g className="mascot-arm mascot-arm-left">
          <path d="M28 80 L12 94" stroke="#1c2030" strokeWidth="7" strokeLinecap="round" />
          <circle cx="11" cy="95" r="6" fill="#1c2030" />
        </g>
        <g className="mascot-arm mascot-arm-right">
          <path d="M92 80 L108 94" stroke="#1c2030" strokeWidth="7" strokeLinecap="round" />
          <circle cx="109" cy="95" r="6" fill="#1c2030" />
        </g>

        {/* Body */}
        <rect x="25" y="18" width="70" height="110" rx="35" fill="#24306f" />
        <ellipse cx="44" cy="40" rx="9" ry="16" fill="#fff" opacity="0.13" />
        <path d="M35 44 Q25 78 35 114" stroke="#f39a2b" strokeWidth="5.5" fill="none" strokeLinecap="round" />
        <path d="M85 44 Q95 78 85 114" stroke="#19b3a2" strokeWidth="5.5" fill="none" strokeLinecap="round" />
        <circle cx="26" cy="80" r="5" fill="#1c2030" />
        <circle cx="94" cy="80" r="5" fill="#1c2030" />

        {/* Face screen */}
        <rect x="34" y="30" width="52" height="42" rx="20" fill="#0d1433" stroke="#19b3a2" strokeWidth="3" />
        <g className="mascot-eyes">
          {cheerful ? (
            <>
              <path d="M42 54 Q48 45 54 54" stroke="#bff7ec" strokeWidth="3.5" fill="none" strokeLinecap="round" />
              <path d="M66 54 Q72 45 78 54" stroke="#bff7ec" strokeWidth="3.5" fill="none" strokeLinecap="round" />
            </>
          ) : (
            <g className="mascot-pupils" style={{ transform: `translate(${look.x}px, ${look.y}px)` }}>
              <circle cx="48" cy="50" r={mood === 'sad' ? 5 : 6.5} fill="#e9fffb" />
              <circle cx="48" cy="50" r={mood === 'sad' ? 2.6 : 3.6} fill="none" stroke="#19b3a2" strokeWidth="1.8" />
              <circle cx="72" cy="50" r={mood === 'sad' ? 5 : 6.5} fill="#e9fffb" />
              <circle cx="72" cy="50" r={mood === 'sad' ? 2.6 : 3.6} fill="none" stroke="#19b3a2" strokeWidth="1.8" />
            </g>
          )}
        </g>
        <path
          d={mood === 'sad' ? 'M54 64 Q60 61 66 64' : 'M53 62 Q60 67 67 62'}
          stroke="#7eeedb"
          strokeWidth="2.2"
          fill="none"
          strokeLinecap="round"
        />

        {/* Vault dial on the belly */}
        <circle cx="60" cy="99" r="14" fill="#1a2457" stroke="#f39a2b" strokeWidth="3" />
        <g className="mascot-dial">
          <path d="M60 89 V109 M50 99 H70" stroke="#19b3a2" strokeWidth="3" strokeLinecap="round" />
          <circle cx="60" cy="99" r="4" fill="#19b3a2" />
        </g>
      </g>
    </svg>
  );
}
