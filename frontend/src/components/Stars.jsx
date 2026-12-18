// Star rating. Read-only when `onChange` is missing; otherwise the commuter clicks a star (1–5).
import { useState } from 'react';

export default function Stars({ value = 0, onChange, size = 20, label = 'Rating' }) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  if (!onChange) {
    return (
      <span className="stars" style={{ fontSize: size }} aria-label={`${value} out of 5 stars`}>
        {[1, 2, 3, 4, 5].map((n) => <span key={n} className={n <= Math.round(value) ? 'on' : ''} aria-hidden="true">★</span>)}
      </span>
    );
  }
  return (
    <span className="stars stars-input" style={{ fontSize: size }} role="radiogroup" aria-label={label} onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} star${n > 1 ? 's' : ''}`}
          className={n <= shown ? 'on' : ''}
          onMouseEnter={() => setHover(n)}
          onClick={() => onChange(n)}
        >★</button>
      ))}
    </span>
  );
}
