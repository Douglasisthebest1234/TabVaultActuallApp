import { GROUPS } from '../board.js';

// Little tab cards tumble into the four group bins while Vaulty sorts.
const CHIPS = ['homework', 'entertainment', 'school', 'homework', 'other', 'entertainment', 'school', 'homework'];

export default function SortingShow({ label = 'Sorting your tabs…' }) {
  return (
    <div className="sort-show" role="status">
      <p className="sort-show-label">{label}</p>
      <div className="sort-show-stage" aria-hidden="true">
        {CHIPS.map((groupId, i) => (
          <span
            key={i}
            className={`sort-chip g-${groupId}`}
            style={{ '--lane': GROUPS.findIndex((g) => g.id === groupId), '--start': i % 4, animationDelay: `${i * 0.17}s` }}
          />
        ))}
        <div className="sort-bins">
          {GROUPS.map((g) => (
            <span key={g.id} className={`sort-bin g-${g.id}`}>{g.emoji}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
