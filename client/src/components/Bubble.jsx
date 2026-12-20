import { useEffect, useState } from 'react';
import { reducedMotion } from '../fun.js';

// Vaulty's speech bubble. The words type themselves out, like Vaulty is talking.
// Screen readers get the whole sentence at once from the hidden copy.
export default function Bubble({ text }) {
  const [shown, setShown] = useState(text.length);

  useEffect(() => {
    if (reducedMotion()) return setShown(text.length);
    setShown(0);
    const chars = [...text];
    let i = 0;
    const timer = setInterval(() => {
      i += 1;
      setShown(chars.slice(0, i).join('').length);
      if (i >= chars.length) clearInterval(timer);
    }, 22);
    return () => clearInterval(timer);
  }, [text]);

  const typing = shown < text.length;
  return (
    <p className={`bubble${typing ? ' is-typing' : ''}`}>
      <span key={text} className="bubble-text" aria-hidden="true">
        {text.slice(0, shown)}
        <span className="bubble-rest">{text.slice(shown)}</span>
      </span>
      <span className="sr-only" aria-live="polite">{text}</span>
    </p>
  );
}
