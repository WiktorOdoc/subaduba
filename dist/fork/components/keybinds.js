// Handles the keybinds on Netflix. The ones built into page_script.js are turned
// off by original_keybinds.js.

(function initializeKeybinds() {
  const TOGGLE_BUTTON_ID = 'subadub-toggle-display';
  const DOWNLOAD_BUTTON_ID = 'subadub-download';

  // Each action returns false if there's nothing to do it with, e.g. when no video is open
  const ACTIONS = {
    toggleSubs: () => clickButton(TOGGLE_BUTTON_ID),
    copySubs: copySubs,
    togglePosition: togglePosition,
    downloadSubs: () => clickButton(DOWNLOAD_BUTTON_ID),
    blacklistShow: blacklistCurrentShow,
  };

  let keybinds = DEFAULT_KEYBINDS;

  function clickButton(id) {
    const buttonElem = document.getElementById(id);
    buttonElem?.click();
    return Boolean(buttonElem);
  }

  function copySubs() {
    const subsElem = document.getElementById('subadub-custom-subs');
    if (!subsElem) {
      return false;
    }
    const text = [...subsElem.children].map(child => child.textContent).join('\n');
    if (text) {
      navigator.clipboard.writeText(text).catch(error => {
        console.warn('Subaduba: could not copy subtitles', error);
      });
    }
    return true;
  }

  function togglePosition() {
    if (!document.getElementById(TOGGLE_BUTTON_ID)) {
      return false;
    }
    // content_script.js applies the change once it's saved
    loadSubtitleSettings().then(settings => saveSubtitleSettings({ ...settings, atTop: !settings.atTop }));
    return true;
  }

  function isTextField(elem) {
    return elem instanceof HTMLElement && (elem.isContentEditable || elem.matches('input, textarea'));
  }

  // Runs before Netflix's own listeners, and hides the key from them if we use it
  window.addEventListener('keydown', e => {
    const pressed = keybindFromEvent(e);
    if (!pressed || blacklistState.isOff || isTextField(e.target)) {
      return;
    }
    const action = Object.keys(ACTIONS).find(name => isSameKeybind(keybinds[name], pressed));
    if (!action) {
      return;
    }
    const handled = e.repeat ? Boolean(document.getElementById(TOGGLE_BUTTON_ID)) : ACTIONS[action]();
    if (handled) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  }, true);

  // Shows the keys on the buttons. page_script.js always writes "[S]" on the first one.
  const LABELED_BUTTONS = {
    toggleSubs: TOGGLE_BUTTON_ID,
    downloadSubs: DOWNLOAD_BUTTON_ID,
    blacklistShow: BLACKLIST_BUTTON_ID,
  };
  function updateButtonLabels() {
    for (const [action, id] of Object.entries(LABELED_BUTTONS)) {
      const buttonElem = document.getElementById(id);
      if (!buttonElem) {
        continue;
      }
      const keybind = keybinds[action];
      const name = buttonElem.textContent.replace(/ \[.*\]$/, '');
      const text = keybind ? `${name} [${formatKeybind(keybind)}]` : name;
      if (buttonElem.textContent !== text) {
        buttonElem.textContent = text;
      }
    }
  }

  async function refreshKeybinds() {
    keybinds = await loadKeybinds();
    updateButtonLabels();
  }

  refreshKeybinds();
  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName === 'local' && changes[KEYBINDS_KEY]) {
      refreshKeybinds();
    }
  });
  new MutationObserver(updateButtonLabels).observe(document, { childList: true, subtree: true });
})();
