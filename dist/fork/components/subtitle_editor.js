// The "Subtitles" tab of the settings page

const form = document.getElementById('subtitle-settings');

function showSettings(settings) {
  for (const [name, value] of Object.entries(settings)) {
    const input = form.elements[name];
    if (!input) {
      continue;
    }
    if (input.type === 'checkbox') {
      input.checked = value;
    } else {
      input.value = value;
    }
  }
  updatePage(settings);
}

function readSettings() {
  const settings = {};
  for (const name of Object.keys(DEFAULT_SUBTITLE_SETTINGS)) {
    const input = form.elements[name];
    if (input.type === 'checkbox') {
      settings[name] = input.checked;
    } else if (input.type === 'range') {
      settings[name] = input.valueAsNumber;
    } else {
      settings[name] = input.value;
    }
  }
  return settings;
}

function updatePage(settings) {
  document.getElementById('custom-font-row').hidden = settings.fontFamily !== 'custom';
  for (const output of form.querySelectorAll('output')) {
    const name = output.dataset.for;
    if (name === 'outlineWidth' || name === 'outlineBlur') {
      output.textContent = settings[name] || 'Off';
    } else if (name === 'offsetX' || name === 'offsetY') {
      output.textContent = (settings[name] > 0 ? '+' : '') + settings[name] + '%';
    } else {
      output.textContent = settings[name] + '%';
    }
  }
  applySubtitleSettings(settings);
}

form.addEventListener('input', () => {
  const settings = readSettings();
  updatePage(settings);
  saveSubtitleSettings(settings);
});

form.addEventListener('submit', e => e.preventDefault());

document.getElementById('reset-subtitles').addEventListener('click', () => {
  showSettings(DEFAULT_SUBTITLE_SETTINGS);
  saveSubtitleSettings(DEFAULT_SUBTITLE_SETTINGS);
});

// The position can also be changed with a key on Netflix, while this page is open in a tab
chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName === 'local' && changes[SUBTITLE_SETTINGS_KEY]?.newValue) {
    form.elements.atTop.checked = changes[SUBTITLE_SETTINGS_KEY].newValue.atTop;
  }
});

loadSubtitleSettings().then(showSettings);
