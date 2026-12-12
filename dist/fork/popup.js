const form = document.getElementById('settings');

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

document.getElementById('reset').addEventListener('click', () => {
  showSettings(DEFAULT_SUBTITLE_SETTINGS);
  saveSubtitleSettings(DEFAULT_SUBTITLE_SETTINGS);
});

document.getElementById('open-tab').addEventListener('click', async () => {
  await chrome.runtime.openOptionsPage();
  window.close();
});

if (chrome.extension.getViews?.({ type: 'popup' }).includes(window) === false) {
  document.getElementById('open-tab').hidden = true; // already in a tab
}

loadSubtitleSettings().then(showSettings);
