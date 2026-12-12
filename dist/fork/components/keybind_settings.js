// Shared by the settings page (popup) and the Netflix content script.

const KEYBINDS_KEY = 'keybinds';

// A keybind is null if it's not set. `code` is the physical key, so that keybinds
// also work while a Japanese input method is on. `label` is only for showing it.
const DEFAULT_KEYBINDS = {
  toggleSubs: { code: 'KeyH', label: 'H', ctrl: false, alt: false, shift: false, meta: false },
  copySubs: { code: 'KeyC', label: 'C', ctrl: false, alt: false, shift: false, meta: false },
  togglePosition: null,
  downloadSubs: null,
  blacklistShow: { code: 'KeyH', label: 'H', ctrl: true, alt: false, shift: true, meta: false },
};

const MODIFIER_KEYS = ['Control', 'Alt', 'AltGraph', 'Shift', 'Meta'];

async function loadKeybinds() {
  const stored = await chrome.storage.local.get(KEYBINDS_KEY);
  return { ...DEFAULT_KEYBINDS, ...stored[KEYBINDS_KEY] };
}

function saveKeybinds(keybinds) {
  return chrome.storage.local.set({ [KEYBINDS_KEY]: keybinds });
}

function getKeyLabel(e) {
  if (e.code.startsWith('Digit')) {
    return e.code.slice('Digit'.length); // with Shift, e.key would be a symbol
  }
  if (e.key === ' ') {
    return 'Space';
  }
  if (e.key === 'Process' || e.key === 'Dead' || e.key === 'Unidentified') {
    return e.code.replace(/^Key/, ''); // an input method hides the real key
  }
  return e.key.length === 1 ? e.key.toUpperCase() : e.key;
}

// Returns null if only modifier keys are pressed so far
function keybindFromEvent(e) {
  if (!e.code || MODIFIER_KEYS.includes(e.key)) {
    return null;
  }
  return {
    code: e.code,
    label: getKeyLabel(e),
    ctrl: e.ctrlKey,
    alt: e.altKey,
    shift: e.shiftKey,
    meta: e.metaKey,
  };
}

function isSameKeybind(a, b) {
  return Boolean(a && b) && ['code', 'ctrl', 'alt', 'shift', 'meta'].every(name => a[name] === b[name]);
}

function formatKeybind(keybind) {
  return [
    keybind.ctrl && 'Ctrl',
    keybind.alt && 'Alt',
    keybind.shift && 'Shift',
    keybind.meta && 'Meta',
    keybind.label,
  ].filter(Boolean).join('+');
}
