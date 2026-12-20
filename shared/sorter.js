// Sorts pasted tab lines into groups. Used by the server (and its tests).

export const GROUPS = [
  { id: 'homework', name: 'Homework', emoji: '📚' },
  { id: 'school', name: 'School', emoji: '🏫' },
  { id: 'entertainment', name: 'Entertainment', emoji: '🎮' },
  { id: 'other', name: 'Other', emoji: '🗂️' },
];

// Words are matched against the tab title and the link (lowercased).
// Homework is checked first, so a "YouTube video for my science homework" still lands in Homework.
const RULES = {
  homework: {
    words: [
      'homework', 'hw', 'assignment', 'worksheet', 'due', 'essay', 'book report',
      'study guide', 'quiz', 'test prep', 'problem set', 'project',
      'lab report', 'reading log', 'spelling', 'vocab', 'flashcard', 'math facts',
      'times tables', 'turn in', 'submit', 'rough draft', 'final draft',
    ],
    sites: [
      'classroom.google.com/c/', 'khanacademy.org', 'ixl.com', 'quizlet.com',
      'newsela.com', 'deltamath.com', 'mathway.com', 'prodigygame.com', 'readworks.org',
      'commonlit.org', 'edpuzzle.com', 'zearn.org', 'freckle.com', 'brainpop.com',
      'docs.google.com', 'slides.google.com', 'sheets.google.com', 'quizizz.com',
    ],
  },
  school: {
    words: [
      'school', 'classroom', 'class', 'teacher', 'grade', 'grades', 'report card',
      'schedule', 'lunch menu', 'district', 'elementary', 'middle school', 'library',
      'student', 'principal', 'field trip', 'parent portal', 'calendar', 'syllabus',
      'science', 'math', 'history', 'geography', 'social studies', 'english', 'reading',
      'wikipedia', 'encyclopedia', 'dictionary', 'lesson',
    ],
    sites: [
      'classroom.google.com', 'canvas', 'schoology.com', 'clever.com', 'seesaw.me',
      'powerschool', 'infinitecampus', 'classdojo.com', 'wikipedia.org', 'britannica.com',
      'nationalgeographic.com', 'dictionary.com', 'merriam-webster.com', '.edu', 'k12',
      'scratch.mit.edu', 'code.org', 'duolingo.com', 'typing.com',
    ],
  },
  entertainment: {
    words: [
      'youtube', 'netflix', 'roblox', 'minecraft', 'fortnite', 'game', 'games', 'gaming',
      'music', 'song', 'video', 'movie', 'trailer', 'cartoon', 'anime', 'memes', 'meme',
      'funny', 'tiktok', 'twitch', 'spotify', 'disney', 'pokemon', 'lego', 'stream',
      'episode', 'season', 'watch', 'play', 'cool math games', 'shorts',
    ],
    sites: [
      'youtube.com', 'youtu.be', 'netflix.com', 'roblox.com', 'minecraft.net', 'twitch.tv',
      'tiktok.com', 'spotify.com', 'disneyplus.com', 'hulu.com', 'poki.com',
      'coolmathgames.com', 'crazygames.com', 'epicgames.com', 'nintendo.com', 'pokemon.com',
      'reddit.com', 'instagram.com', 'primevideo.com', 'crunchyroll.com',
    ],
  },
};

function hasWord(text, word) {
  // Match whole words so "class" doesn't match "classic" and "due" doesn't match "dues".
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`).test(text);
}

function score(rules, text, link) {
  const siteHits = link ? rules.sites.filter((site) => link.includes(site)).length : 0;
  const wordHits = rules.words.filter((word) => hasWord(text, word)).length;
  return siteHits * 3 + wordHits;
}

export function classify(title, url) {
  const text = `${title} ${url || ''}`.toLowerCase();
  const link = (url || '').toLowerCase();
  // Anything that looks like homework wins, so it never gets lost in another group.
  if (score(RULES.homework, text, link) > 0) return 'homework';
  const school = score(RULES.school, text, link);
  const fun = score(RULES.entertainment, text, link);
  if (school === 0 && fun === 0) return 'other';
  return fun > school ? 'entertainment' : 'school';
}

const FRIENDLY_SITES = {
  'youtube.com': 'YouTube', 'youtu.be': 'YouTube', 'netflix.com': 'Netflix',
  'roblox.com': 'Roblox', 'classroom.google.com': 'Google Classroom',
  'docs.google.com': 'Google Docs', 'slides.google.com': 'Google Slides',
  'khanacademy.org': 'Khan Academy', 'ixl.com': 'IXL', 'quizlet.com': 'Quizlet',
  'wikipedia.org': 'Wikipedia', 'minecraft.net': 'Minecraft', 'twitch.tv': 'Twitch',
  'spotify.com': 'Spotify', 'coolmathgames.com': 'Cool Math Games',
};

function looksLikeUrl(text) {
  return /^(https?:\/\/|www\.)\S+$/i.test(text) || /^[a-z0-9-]+(\.[a-z0-9-]+)+(\/\S*)?$/i.test(text);
}

function toUrl(text) {
  try {
    return new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`);
  } catch {
    return null;
  }
}

// Parts of a link that don't help you recognise the tab.
const BORING_PARTS = new Set(['edit', 'view', 'watch', 'home', 'index.html', 'd', 'u', 'c', 'a', 'w', 'document', 'presentation', 'spreadsheets', 'wiki', 'en']);

// Turns a bare link into something readable, like "Khan Academy · fractions".
function titleFromUrl(url) {
  const host = url.hostname.replace(/^www\./, '');
  const friendly = Object.entries(FRIENDLY_SITES).find(([site]) => host.endsWith(site))?.[1];
  const words = url.pathname
    .split('/')
    .filter((part) => part && !BORING_PARTS.has(part.toLowerCase()) && !/^(?=.*\d)[a-z0-9_-]{10,}$/i.test(part) && !/^\d+$/.test(part))
    .slice(-1)[0];
  const extra = words ? decodeURIComponent(words).replace(/[-_+]+/g, ' ').replace(/\.\w+$/, '') : '';
  const name = friendly || host;
  return extra ? `${name} · ${extra}` : name;
}

// One tab per line. A line can be a title, a link, or "Title - https://link".
export function parseLine(line) {
  const text = line.trim();
  if (!text) return null;
  const linkMatch = text.match(/(https?:\/\/\S+)/i);
  if (linkMatch) {
    const url = toUrl(linkMatch[1]);
    const rest = text.replace(linkMatch[1], '').replace(/[\s\-–—|:]+$/, '').replace(/^[\s\-–—|:]+/, '').trim();
    if (url) return { title: rest || titleFromUrl(url), url: url.href };
  }
  if (looksLikeUrl(text)) {
    const url = toUrl(text);
    if (url) return { title: titleFromUrl(url), url: url.href };
  }
  return { title: text, url: '' };
}

let counter = 0;
function makeId() {
  counter = (counter + 1) % 1e6;
  return `${Date.now().toString(36)}-${counter.toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function sortTabs(text) {
  const groups = Object.fromEntries(GROUPS.map((g) => [g.id, []]));
  const seen = new Set();
  for (const line of String(text).split(/\r?\n/)) {
    const tab = parseLine(line);
    if (!tab) continue;
    const key = (tab.url || tab.title).toLowerCase();
    if (seen.has(key)) continue; // skip duplicate tabs
    seen.add(key);
    groups[classify(tab.title, tab.url)].push({ id: makeId(), ...tab });
  }
  return groups;
}
