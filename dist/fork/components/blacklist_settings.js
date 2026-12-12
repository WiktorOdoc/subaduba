// Shared by the settings page (popup) and the Netflix content script.

const BLACKLIST_KEY = 'blacklist';

// shows: {id, title}, where one of them can be null if Netflix didn't provide it
// languages: codes without a region, such as 'en'
const DEFAULT_BLACKLIST = { shows: [], languages: [] };

async function loadBlacklist() {
  const stored = await chrome.storage.local.get(BLACKLIST_KEY);
  return { ...DEFAULT_BLACKLIST, ...stored[BLACKLIST_KEY] };
}

// `change` gets the current blacklist, and returns the properties to replace
async function updateBlacklist(change) {
  const blacklist = await loadBlacklist();
  await chrome.storage.local.set({ [BLACKLIST_KEY]: { ...blacklist, ...change(blacklist) } });
}

function isSameShow(a, b) {
  if (a.id && b.id) {
    return a.id === b.id;
  }
  return Boolean(a.title) && a.title === b.title;
}

// 'en-US' -> 'en'
function normalizeLanguage(code) {
  const language = code.toLowerCase().split('-')[0];
  const ALIASES = { nb: 'no', nn: 'no', cmn: 'zh', tl: 'fil', iw: 'he', in: 'id' };
  return ALIASES[language] || language;
}
