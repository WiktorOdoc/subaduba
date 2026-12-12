// Shared by the settings page (popup) and the Netflix content script.
// Applies the saved settings, using the CSS variables in subtitle_style.css and
// the outlines drawn by subtitle_outline.js.

const SUBTITLE_SETTINGS_KEY = 'subtitleStyle';

// These match the look of the original Subadub
const DEFAULT_SUBTITLE_SETTINGS = {
  fontFamily: '', // a key of FONT_STACKS, 'custom', or '' for Netflix's own font
  customFont: '',
  fontSize: 100, // percent of the original size
  bold: false,
  textColor: '#ffffff',
  outlineWidth: 0, // hundredths of an em
  outlineShape: 'round', // corners: 'round' or 'square'
  outlineBlur: 0, // hundredths of an em
  outlineColor: '#000000',
  backgroundColor: '#000000',
  backgroundOpacity: 80, // percent
  atTop: false,
  // Percent of the screen, from the original position
  offsetX: 0, // positive is to the right
  offsetY: 0, // positive is towards the middle: up from the bottom, or down from the top
};

const FONT_STACKS = {
  'sans-serif': 'sans-serif',
  'serif': 'serif',
  'monospace': 'monospace',
  'japanese-gothic': '"Noto Sans JP", "Noto Sans CJK JP", "Hiragino Sans", "Yu Gothic", "Meiryo", sans-serif',
  'japanese-mincho': '"Noto Serif JP", "Noto Serif CJK JP", "Hiragino Mincho ProN", "Yu Mincho", "MS PMincho", serif',
};

async function loadSubtitleSettings() {
  const stored = await chrome.storage.local.get(SUBTITLE_SETTINGS_KEY);
  const settings = { ...DEFAULT_SUBTITLE_SETTINGS, ...stored[SUBTITLE_SETTINGS_KEY] };
  if (settings.outlineShape === 'diamond') { // was removed
    settings.outlineShape = DEFAULT_SUBTITLE_SETTINGS.outlineShape;
  }
  return settings;
}

function saveSubtitleSettings(settings) {
  return chrome.storage.local.set({ [SUBTITLE_SETTINGS_KEY]: settings });
}

function getFontFamilyCss(settings) {
  if (settings.fontFamily === 'custom') {
    const name = settings.customFont.replace(/["\\]/g, '').trim();
    return name ? `"${name}", sans-serif` : 'inherit';
  }
  return FONT_STACKS[settings.fontFamily] || 'inherit';
}

function getBackgroundCss(settings) {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(settings.backgroundColor.slice(i, i + 2), 16));
  return `rgba(${r}, ${g}, ${b}, ${settings.backgroundOpacity / 100})`;
}

function applySubtitleSettings(settings) {
  const variables = {
    '--subaduba-font-family': getFontFamilyCss(settings),
    '--subaduba-font-scale': settings.fontSize / 100,
    '--subaduba-font-weight': settings.bold ? 'bold' : 'inherit',
    '--subaduba-text-color': settings.textColor,
    '--subaduba-background': getBackgroundCss(settings),
    '--subaduba-top': settings.atTop ? '10vh' : 'auto',
    '--subaduba-bottom': settings.atTop ? 'auto' : '20vh',
    '--subaduba-offset-x': settings.offsetX + 'vw',
    '--subaduba-offset-y': settings.offsetY + 'vh',
  };
  for (const [name, value] of Object.entries(variables)) {
    document.documentElement.style.setProperty(name, value);
  }
  updateSubtitleOutlines(settings);
}
