// Applies the saved subtitle style on Netflix, and again whenever it's changed.

async function refreshSubtitleStyle() {
  applySubtitleSettings(await loadSubtitleSettings());
}

applySubtitleSettings(DEFAULT_SUBTITLE_SETTINGS);
refreshSubtitleStyle();

chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName === 'local' && changes[SUBTITLE_SETTINGS_KEY]) {
    refreshSubtitleStyle();
  }
});
