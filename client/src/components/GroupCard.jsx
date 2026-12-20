import { useState } from 'react';
import Highlight from './Highlight.jsx';
import { CloseIcon, LockIcon } from './Icons.jsx';
import { shortLink } from '../board.js';

const POOF_MS = 320;

export default function GroupCard({ group, tabs, totalCount, query, leaving, justRestored, onSave, onRemoveTab }) {
  const [poofing, setPoofing] = useState(null);

  // The tab goes "poof" before it disappears.
  function removeTab(tabId) {
    setPoofing(tabId);
    setTimeout(() => {
      onRemoveTab(group.id, tabId);
      setPoofing(null);
    }, POOF_MS);
  }

  return (
    <section
      id={`group-${group.id}`}
      className={`group-card g-${group.id}${leaving ? ' is-leaving' : ''}${justRestored ? ' is-restored' : ''}`}
      aria-labelledby={`group-${group.id}-title`}
    >
      <header className="group-head">
        <span className="group-emoji" aria-hidden="true">{group.emoji}</span>
        <h3 id={`group-${group.id}-title`}>{group.name}</h3>
        {group.id === 'homework' && <span className="top-tag">Always on top</span>}
        <span className="group-count" aria-label={`${tabs.length} tabs`}>
          {query && tabs.length !== totalCount ? `${tabs.length} of ${totalCount}` : tabs.length}
        </span>
      </header>

      <ul className="tab-list">
        {tabs.map((tab, i) => (
          <li key={tab.id} className={`tab-row${poofing === tab.id ? ' is-poofing' : ''}`} style={{ '--i': Math.min(i, 12) }}>
            {tab.url ? (
              <a className="tab-main" href={tab.url} target="_blank" rel="noopener noreferrer">
                <span className="tab-title"><Highlight text={tab.title} query={query} /></span>
                <span className="tab-link"><Highlight text={shortLink(tab.url)} query={query} /></span>
              </a>
            ) : (
              <span className="tab-main">
                <span className="tab-title"><Highlight text={tab.title} query={query} /></span>
              </span>
            )}
            <button
              type="button"
              className="icon-btn"
              onClick={() => removeTab(tab.id)}
              disabled={poofing === tab.id}
              aria-label={`Remove ${tab.title}`}
              title="Remove this tab"
            >
              <CloseIcon />
            </button>
          </li>
        ))}
      </ul>

      <button type="button" className="btn btn-save" onClick={() => onSave(group.id)} disabled={leaving}>
        <LockIcon /> Save to Vault
      </button>
    </section>
  );
}
