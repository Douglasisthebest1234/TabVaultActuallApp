// The fun stuff: Vaulty's jokes and cheers, and the star score with its levels.

export const pick = (list) => list[Math.floor(Math.random() * list.length)];

export const CHEERS = [
  'Boom! Sorted!',
  'Tab-tastic!',
  'Wheee, that was fun!',
  'Easy peasy, tabs are tidy!',
  'High five! ✋',
  'Sorted faster than a robot sneeze!',
];

// Said when you poke Vaulty.
export const POKES = [
  "Hee hee, that tickles!",
  'Why did the robot go on vacation? To recharge its batteries! 🔋',
  "What's a robot's favorite snack? Computer chips! 🍟",
  'Fun fact: the first computer bug was a real moth! 🦋',
  "Why was the math book sad? It had too many problems. Good thing I sort them!",
  'Beep boop! I love sorting tabs more than anything.',
  "Knock knock! Who's there? Tab. Tab who? Tab-solutely time to sort!",
  'Fun fact: an octopus has three hearts! 🐙',
  "Why don't robots get scared? They have nerves of steel! 🤖",
  'Psst… finishing your homework first makes game time way more fun.',
];

export const LEVELS = [
  { stars: 0, name: 'Tab Rookie', badge: '🐣' },
  { stars: 10, name: 'Tab Tamer', badge: '🦊' },
  { stars: 30, name: 'Tab Wrangler', badge: '🤠' },
  { stars: 60, name: 'Tab Wizard', badge: '🧙' },
  { stars: 100, name: 'Tab Legend', badge: '🦄' },
  { stars: 200, name: 'Vault Master', badge: '👑' },
];

export function levelFor(stars) {
  return LEVELS.reduce((best, level) => (stars >= level.stars ? level : best), LEVELS[0]);
}

export function nextLevel(stars) {
  return LEVELS.find((level) => level.stars > stars) || null;
}

const STARS_KEY = 'tabvault.stars';

export function loadStars() {
  try {
    return Math.max(0, Number(localStorage.getItem(STARS_KEY)) || 0);
  } catch {
    return 0;
  }
}

export function storeStars(stars) {
  try {
    localStorage.setItem(STARS_KEY, String(stars));
  } catch {
    // Stars are just for fun; losing them is fine.
  }
}

export function reducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

// Remembers which tabs already earned stars, so sorting the same tabs again doesn't farm them.
const EARNED_KEY = 'tabvault.starredTabs';

export function claimStars(tabs) {
  let earned = [];
  try {
    earned = JSON.parse(localStorage.getItem(EARNED_KEY)) || [];
  } catch {
    // Start fresh if storage is blocked or broken.
  }
  const seen = new Set(earned);
  const fresh = tabs.filter((tab) => {
    const key = (tab.url || tab.title).toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  try {
    localStorage.setItem(EARNED_KEY, JSON.stringify([...seen].slice(-3000)));
  } catch {
    // Stars are just for fun; losing them is fine.
  }
  return fresh;
}
