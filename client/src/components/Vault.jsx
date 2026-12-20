import { LockIcon, RestoreIcon } from './Icons.jsx';
import Mascot from './Mascot.jsx';
import { GROUPS, shortLink } from '../board.js';

const dateFormat = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

export default function Vault({ items, loading, error, newId, restoringId, onRestore, onRetry }) {
  return (
    <section className="vault" id="vault" aria-labelledby="vault-title">
      <div className="vault-head">
        <span className="vault-icon"><LockIcon /></span>
        <h2 id="vault-title">My Vault</h2>
        {items.length > 0 && <span className="vault-count">{items.length} saved</span>}
      </div>

      {loading && <p className="vault-empty">Opening your vault…</p>}

      {!loading && error && (
        <div className="vault-empty">
          <p>{error}</p>
          <button type="button" className="btn btn-ghost" onClick={onRetry}>Try again</button>
        </div>
      )}

      {!loading && !error && items.length === 0 && (
        <div className="vault-empty">
          <Mascot size={52} />
          <p>Your vault is empty. Tap <strong>Save to Vault</strong> on a group to keep its tabs safe here.</p>
        </div>
      )}

      <ul className="vault-list">
        {items.map((item) => {
          const group = GROUPS.find((g) => g.id === item.groupId) || GROUPS[3];
          return (
            <li key={item.id} className={`vault-item g-${group.id}${item.id === newId ? ' is-new' : ''}`}>
              <div className="vault-item-top">
                <span className="group-emoji" aria-hidden="true">{group.emoji}</span>
                <div className="vault-item-info">
                  <h3>{item.name}</h3>
                  <p>
                    {item.tabs.length} {item.tabs.length === 1 ? 'tab' : 'tabs'} · saved {dateFormat.format(new Date(item.savedAt))}
                  </p>
                </div>
                <button
                  type="button"
                  className="btn btn-restore"
                  onClick={() => onRestore(item)}
                  disabled={restoringId === item.id}
                >
                  <RestoreIcon /> Restore
                </button>
              </div>
              <details className="vault-peek">
                <summary>See tabs</summary>
                <ul>
                  {item.tabs.map((tab, i) => (
                    <li key={tab.id || i}>
                      {tab.title}
                      {tab.url && <span className="tab-link">{shortLink(tab.url)}</span>}
                    </li>
                  ))}
                </ul>
              </details>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
