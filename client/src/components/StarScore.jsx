import { useEffect, useRef, useState } from 'react';
import { levelFor, nextLevel, reducedMotion } from '../fun.js';

// Counts up from the old number to the new one, like a slot machine.
function useCountUp(target) {
  const [value, setValue] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    const start = from.current;
    from.current = target;
    if (start === target || reducedMotion()) return setValue(target);
    const began = performance.now();
    const ms = Math.min(1200, 250 + Math.abs(target - start) * 60);
    let frame = requestAnimationFrame(function step(now) {
      const t = Math.min(1, (now - began) / ms);
      setValue(Math.round(start + (target - start) * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [target]);
  return value;
}

// Your star count and level, with a bar showing how close the next level is.
export default function StarScore({ stars }) {
  const shown = useCountUp(stars);
  const level = levelFor(stars);
  const next = nextLevel(stars);
  const progress = next ? (stars - level.stars) / (next.stars - level.stars) : 1;
  return (
    <div className="score" title={next ? `${next.stars - stars} more stars to become a ${next.name}!` : 'You reached the top level!'}>
      <span className="score-badge" aria-hidden="true">{level.badge}</span>
      <span className="score-text">
        <span className="score-level">{level.name}</span>
        <span className="score-stars">
          <span key={stars} className="score-num">⭐ {shown}</span>
          {next && <span className="score-next"> / {next.stars}</span>}
        </span>
        <span className="score-bar" aria-hidden="true">
          <span style={{ width: `${Math.round(progress * 100)}%` }} />
        </span>
      </span>
    </div>
  );
}
