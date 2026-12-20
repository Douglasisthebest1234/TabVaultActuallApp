import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Logo from './components/Logo.jsx';
import Mascot from './components/Mascot.jsx';
import GroupCard from './components/GroupCard.jsx';
import Vault from './components/Vault.jsx';
import Bubble from './components/Bubble.jsx';
import Confetti from './components/Confetti.jsx';
import SortingShow from './components/SortingShow.jsx';
import StarScore from './components/StarScore.jsx';
import { CloseIcon, GrabIcon, SearchIcon, SparkleIcon } from './components/Icons.jsx';
import { ON_WEBSITE, api } from './api.js';
import { EXAMPLE_TABS, GROUPS, emptyBoard, loadBoard, mergeInto, storeBoard, tabMatches } from './board.js';
import { CHEERS, POKES, claimStars, levelFor, loadStars, pick, reducedMotion, storeStars } from './fun.js';

const SHRINK_MS = 450;
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const countTabs = (board) => GROUPS.reduce((n, g) => n + board[g.id].length, 0);

export default function App() {
  const [text, setText] = useState('');
  const [board, setBoard] = useState(loadBoard);
  const [query, setQuery] = useState('');
  const [sorting, setSorting] = useState(false);
  const [grabbing, setGrabbing] = useState(false);
  const [vault, setVault] = useState({ items: [], loading: true, error: '' });
  const [leavingId, setLeavingId] = useState(null);
  const [restoredId, setRestoredId] = useState(null);
  const [newVaultId, setNewVaultId] = useState(null);
  const [restoringId, setRestoringId] = useState(null);
  const [robot, setRobot] = useState({
    mood: 'idle',
    say: ON_WEBSITE ? "Hi! I'm Vaulty. Paste your tabs and I'll sort them!" : "Hi! I'm Vaulty. Tap Grab My Tabs and I'll sort them!",
  });
  const [stars, setStars] = useState(loadStars);
  const [confetti, setConfetti] = useState({ burst: 0, big: false });
  const textRef = useRef(null);
  const boardRef = useRef(null);
  const moodTimer = useRef(null);

  useEffect(() => storeBoard(board), [board]);
  useEffect(() => storeStars(stars), [stars]);

  const talk = useCallback((say, mood = 'idle', ms = 3500) => {
    clearTimeout(moodTimer.current);
    setRobot({ say, mood });
    if (mood !== 'idle') moodTimer.current = setTimeout(() => setRobot((r) => ({ ...r, mood: 'idle' })), ms);
  }, []);

  // Gives stars and throws confetti. Levelling up gets extra confetti and its own cheer from Vaulty.
  function celebrate(earned, say) {
    const before = levelFor(stars);
    const after = levelFor(stars + earned);
    setStars((s) => s + earned);
    const levelUp = after.stars > before.stars;
    setConfetti((c) => ({ burst: c.burst + 1, big: levelUp }));
    talk(earned ? `${say} +${earned} ⭐` : say, 'happy');
    if (levelUp) setTimeout(() => talk(`LEVEL UP! You're now a ${after.name} ${after.badge}!`, 'party', 4000), 2600);
  }

  function handlePoke() {
    let say = pick(POKES);
    while (say === robot.say) say = pick(POKES);
    talk(say, 'happy', 2500);
  }

  const loadVault = useCallback(async () => {
    setVault((v) => ({ ...v, loading: true, error: '' }));
    try {
      const { items } = await api.listVault();
      setVault({ items, loading: false, error: '' });
    } catch (err) {
      setVault({ items: [], loading: false, error: `Couldn't open your vault. ${err.message}` });
    }
  }, []);

  useEffect(() => {
    loadVault();
  }, [loadVault]);

  async function handleSort(event) {
    event.preventDefault();
    if (!text.trim()) {
      talk('Paste some tabs in the box first, one on each line!', 'sad');
      textRef.current?.focus();
      return;
    }
    await sortText(text);
  }

  // Asks the TabVault server to read the tabs open in this browser window, then sorts them.
  async function handleGrab() {
    setGrabbing(true);
    setRobot({ mood: 'thinking', say: 'Grabbing your tabs…' });
    try {
      const { text: grabbed, count } = await api.grabTabs();
      if (!count) {
        talk('This window has no other tabs to sort. Open some tabs, then try again!', 'sad');
        return;
      }
      setText(grabbed);
      await sortText(grabbed);
    } catch (err) {
      talk(err.message, 'sad', 6000);
    } finally {
      setGrabbing(false);
    }
  }

  async function sortText(input) {
    setSorting(true);
    setRobot({ mood: 'thinking', say: 'Sorting, sorting…' });
    try {
      const [{ groups }] = await Promise.all([api.sort(input), wait(reducedMotion() ? 400 : 1300)]);
      const merged = mergeInto(board, groups);
      const added = countTabs(merged) - countTabs(board);
      const homework = merged.homework.length - board.homework.length;
      // One star per tab that has never earned one, and a bonus star for each new homework tab.
      const fresh = claimStars(GROUPS.flatMap((g) => merged[g.id].slice(board[g.id].length)));
      const bonus = fresh.filter((tab) => merged.homework.includes(tab)).length;
      setBoard((b) => mergeInto(b, groups));
      setText('');
      setQuery('');
      if (!added) {
        talk('Those tabs are already sorted. Nice and tidy!', 'happy');
      } else {
        celebrate(
          fresh.length + bonus,
          homework
            ? `${pick(CHEERS)} I found ${plural(homework, 'homework tab')}. ${homework === 1 ? "It's" : "They're"} right on top!`
            : `${pick(CHEERS)} I sorted ${plural(added, 'tab')}. No homework this time!`,
        );
      }
      requestAnimationFrame(() => boardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    } catch (err) {
      talk(`Uh oh, I couldn't sort those. ${err.message}`, 'sad', 5000);
    } finally {
      setSorting(false);
    }
  }

  async function handleSave(groupId) {
    const tabs = board[groupId];
    const group = GROUPS.find((g) => g.id === groupId);
    setLeavingId(groupId);
    try {
      const [{ item }] = await Promise.all([api.saveToVault(groupId, tabs), wait(SHRINK_MS)]);
      setBoard((b) => ({ ...b, [groupId]: [] }));
      setVault((v) => ({ ...v, items: [item, ...v.items] }));
      setNewVaultId(item.id);
      celebrate(2, `Click, clunk! Your ${group.name} tabs are locked safe in My Vault! 🔒`);
    } catch (err) {
      talk(`I couldn't save that group. ${err.message}`, 'sad', 5000);
    } finally {
      setLeavingId(null);
    }
  }

  async function handleRestore(item) {
    setRestoringId(item.id);
    try {
      await api.restore(item.id);
      const groupId = GROUPS.some((g) => g.id === item.groupId) ? item.groupId : 'other';
      setBoard((b) => mergeInto(b, { [groupId]: item.tabs.map((t, i) => ({ ...t, id: t.id || `${item.id}-${i}` })) }));
      setVault((v) => ({ ...v, items: v.items.filter((i) => i.id !== item.id) }));
      setQuery('');
      setRestoredId(groupId);
      setTimeout(() => setRestoredId(null), 1600);
      talk(`Your ${item.name} tabs are back!`, 'happy');
      requestAnimationFrame(() =>
        document.getElementById(`group-${groupId}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }),
      );
    } catch (err) {
      talk(`I couldn't restore that. ${err.message}`, 'sad', 5000);
      loadVault();
    } finally {
      setRestoringId(null);
    }
  }

  function handleRemoveTab(groupId, tabId) {
    setBoard((b) => ({ ...b, [groupId]: b[groupId].filter((t) => t.id !== tabId) }));
  }

  function handleStartOver() {
    setBoard(emptyBoard());
    setQuery('');
    talk('All clear! Paste some new tabs whenever you want.');
  }

  const q = query.trim();
  const visibleGroups = useMemo(
    () =>
      GROUPS.map((group) => ({
        group,
        total: board[group.id].length,
        tabs: board[group.id].filter((tab) => tabMatches(tab, q)),
      })).filter(({ tabs }) => tabs.length > 0),
    [board, q],
  );
  const totalTabs = countTabs(board);
  const matchCount = visibleGroups.reduce((n, g) => n + g.tabs.length, 0);

  return (
    <div className="app">
      <Confetti burst={confetti.burst} big={confetti.big} />
      <header className="topbar">
        <div className="wrap topbar-inner">
          <Logo />
          <StarScore stars={stars} />
          <div className="buddy">
            <Bubble text={robot.say} />
            <button type="button" className="poke" onClick={handlePoke} aria-label="Poke Vaulty" title="Poke me!">
              <Mascot mood={robot.mood} size={72} watch />
            </button>
          </div>
        </div>
      </header>

      <main className="wrap main">
        <form className="paste-card" onSubmit={handleSort}>
          {(grabbing || sorting) && <SortingShow label={sorting ? 'Sorting your tabs…' : 'Grabbing your tabs…'} />}
          {/* Grabbing tabs needs the TabVault server on your computer, so the website just has the paste box. */}
          {!ON_WEBSITE && (
            <>
              <button type="button" className="btn btn-grab" onClick={handleGrab} disabled={grabbing || sorting}>
                <GrabIcon /> {grabbing ? 'Grabbing…' : 'Grab My Tabs'}
              </button>
              <p className="paste-hint grab-hint">Grabs every tab in this window and sorts them for you.</p>
            </>
          )}
          <label htmlFor="tabs-input" className="paste-label">{ON_WEBSITE ? 'Paste your tabs here' : 'Or paste your tabs here'}</label>
          <p className="paste-hint">One tab per line. A tab title or a link both work.</p>
          <textarea
            id="tabs-input"
            ref={textRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={'Math Homework: Fractions Worksheet\nhttps://www.youtube.com/...\nLincoln Middle School - Lunch Menu'}
            rows={7}
            spellCheck={false}
          />
          <button type="submit" className="btn btn-sort" disabled={sorting}>
            <SparkleIcon /> {sorting ? 'Sorting…' : 'Sort My Tabs'}
          </button>
          <div className="paste-extras">
            <button type="button" className="btn btn-ghost" onClick={() => setText(EXAMPLE_TABS)}>
              Try example tabs
            </button>
            {text && (
              <button type="button" className="btn btn-ghost" onClick={() => setText('')}>
                Clear box
              </button>
            )}
          </div>
        </form>

        <div className="search" role="search">
          <label htmlFor="search-input" className="sr-only">Search your tabs</label>
          <span className="search-icon"><SearchIcon /></span>
          <input
            id="search-input"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search your tabs…"
            autoComplete="off"
            enterKeyHint="search"
          />
          {query && (
            <button type="button" className="icon-btn search-clear" onClick={() => setQuery('')} aria-label="Clear search">
              <CloseIcon />
            </button>
          )}
        </div>

        <section className="board" ref={boardRef} aria-label="Your sorted tabs">
          <div className="board-head">
            <h2>Your groups</h2>
            {q && totalTabs > 0 && (
              <p className="match-note" aria-live="polite">
                {matchCount ? `${plural(matchCount, 'tab')} match “${q}”` : ''}
              </p>
            )}
            {totalTabs > 0 && !q && (
              <button type="button" className="btn btn-ghost" onClick={handleStartOver}>Start over</button>
            )}
          </div>

          {totalTabs === 0 && (
            <div className="empty">
              <Mascot size={84} />
              <p>No tabs here yet. Paste your tabs above and tap <strong>Sort My Tabs</strong>!</p>
            </div>
          )}

          {totalTabs > 0 && visibleGroups.length === 0 && (
            <div className="empty">
              <Mascot size={84} mood="sad" />
              <p>No tabs match “{q}”. Try a different word!</p>
              <button type="button" className="btn btn-ghost" onClick={() => setQuery('')}>Show all tabs</button>
            </div>
          )}

          <div className="groups">
            {visibleGroups.map(({ group, tabs, total }) => (
              <GroupCard
                key={group.id}
                group={group}
                tabs={tabs}
                totalCount={total}
                query={q}
                leaving={leavingId === group.id}
                justRestored={restoredId === group.id}
                onSave={handleSave}
                onRemoveTab={handleRemoveTab}
              />
            ))}
          </div>
        </section>

        <Vault
          items={vault.items}
          loading={vault.loading}
          error={vault.error}
          newId={newVaultId}
          restoringId={restoringId}
          onRestore={handleRestore}
          onRetry={loadVault}
        />
      </main>

      <footer className="footer wrap">TabVault · made so homework never gets lost</footer>
    </div>
  );
}
