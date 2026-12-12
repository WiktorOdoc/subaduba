// The "Keybinds" tab of the settings page

(function initializeKeybindEditor() {
  const rowElems = document.querySelectorAll('[data-keybind]');
  let keybinds = DEFAULT_KEYBINDS;
  let recordingAction = null; // the action that the next key press is for

  function render() {
    for (const rowElem of rowElems) {
      const action = rowElem.dataset.keybind;
      const keybind = keybinds[action];
      const recordElem = rowElem.querySelector('.record');
      const isRecording = action === recordingAction;
      recordElem.classList.toggle('recording', isRecording);
      if (isRecording) {
        recordElem.textContent = 'Press a key…';
      } else {
        recordElem.textContent = keybind ? formatKeybind(keybind) : 'Not set';
      }
      recordElem.setAttribute('aria-label', `${rowElem.querySelector('span').textContent}: ${recordElem.textContent}`);
      rowElem.querySelector('.clear').disabled = !keybind;
    }
  }

  function setRecording(action) {
    recordingAction = action;
    render();
  }

  function changeKeybinds(newKeybinds) {
    keybinds = newKeybinds;
    recordingAction = null;
    render();
    saveKeybinds(keybinds);
  }

  function setKeybind(action, keybind) {
    const newKeybinds = { ...keybinds };
    for (const other of Object.keys(newKeybinds)) {
      if (isSameKeybind(newKeybinds[other], keybind)) {
        newKeybinds[other] = null; // a key can only do one thing
      }
    }
    newKeybinds[action] = keybind;
    changeKeybinds(newKeybinds);
  }

  for (const rowElem of rowElems) {
    const action = rowElem.dataset.keybind;
    const recordElem = rowElem.querySelector('.record');
    recordElem.addEventListener('click', () => {
      recordElem.focus();
      setRecording(recordingAction === action ? null : action);
    });
    recordElem.addEventListener('blur', () => {
      if (recordingAction === action) {
        setRecording(null);
      }
    });
    rowElem.querySelector('.clear').addEventListener('click', () => setKeybind(action, null));
  }

  let ignoreKeyUp = false;
  window.addEventListener('keydown', e => {
    if (!recordingAction) {
      return;
    }
    e.preventDefault();
    e.stopPropagation();
    if (e.key === 'Escape') {
      setRecording(null);
      return;
    }
    const keybind = keybindFromEvent(e);
    if (keybind && !e.repeat) {
      ignoreKeyUp = true;
      setKeybind(recordingAction, keybind);
    }
  }, true);

  // Releasing Space would click the focused button, and start recording again
  window.addEventListener('keyup', e => {
    if (ignoreKeyUp) {
      ignoreKeyUp = false;
      e.preventDefault();
    }
  }, true);

  document.getElementById('reset-keybinds').addEventListener('click', () => changeKeybinds(DEFAULT_KEYBINDS));

  loadKeybinds().then(loaded => {
    keybinds = loaded;
    render();
  });
})();
