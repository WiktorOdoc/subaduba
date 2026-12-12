// In Firefox, the browser's color picker opens as a separate window. That closes
// the popup before the new color can be saved, so there we show our own picker
// inside the page. Other browsers keep using their built-in one.

(function initializeColorPicker() {
  if (location.protocol !== 'moz-extension:') {
    return;
  }

  const pickerElem = document.getElementById('color-picker');
  const areaElem = document.getElementById('color-area');
  const markerElem = document.getElementById('color-marker');
  const hueElem = document.getElementById('color-hue');
  const hexElem = document.getElementById('color-hex');

  let targetInput = null; // the <input type="color"> being edited
  let hue = 0; // 0 to 359
  let saturation = 0; // 0 to 1
  let brightness = 0; // 0 to 1

  function hsvToHex() {
    const channel = n => {
      const k = (n + hue / 60) % 6;
      const value = brightness * (1 - saturation * Math.max(0, Math.min(k, 4 - k, 1)));
      return Math.round(value * 255).toString(16).padStart(2, '0');
    };
    return '#' + channel(5) + channel(3) + channel(1);
  }

  function setHsvFromHex(hex) {
    const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
    const max = Math.max(r, g, b);
    const range = max - Math.min(r, g, b);
    brightness = max;
    saturation = max ? range / max : 0;
    if (range) { // greys have no hue, so keep the previous one
      let sextant;
      if (max === r) {
        sextant = (g - b) / range;
      } else if (max === g) {
        sextant = (b - r) / range + 2;
      } else {
        sextant = (r - g) / range + 4;
      }
      hue = (sextant * 60 + 360) % 360;
    }
  }

  function render() {
    areaElem.style.backgroundColor = `hsl(${hue}, 100%, 50%)`;
    markerElem.style.left = saturation * 100 + '%';
    markerElem.style.top = (1 - brightness) * 100 + '%';
    hueElem.value = hue;
  }

  function setTargetColor(hex) {
    targetInput.value = hex;
    targetInput.dispatchEvent(new Event('input', { bubbles: true })); // subtitle_editor.js saves it
  }

  function handleHsvChange() {
    const hex = hsvToHex();
    hexElem.value = hex;
    render();
    setTargetColor(hex);
  }

  function clamp(value) {
    return Math.min(Math.max(value, 0), 1);
  }

  function pickFromArea(e) {
    const rect = areaElem.getBoundingClientRect();
    saturation = clamp((e.clientX - rect.left) / rect.width);
    brightness = 1 - clamp((e.clientY - rect.top) / rect.height);
    handleHsvChange();
  }

  areaElem.addEventListener('pointerdown', e => {
    areaElem.setPointerCapture(e.pointerId);
    pickFromArea(e);
  });

  areaElem.addEventListener('pointermove', e => {
    if (areaElem.hasPointerCapture(e.pointerId)) {
      pickFromArea(e);
    }
  });

  areaElem.addEventListener('keydown', e => {
    const STEP = 0.02;
    const moves = {
      ArrowLeft: [-STEP, 0],
      ArrowRight: [STEP, 0],
      ArrowUp: [0, STEP],
      ArrowDown: [0, -STEP],
    };
    const move = moves[e.key];
    if (move) {
      e.preventDefault();
      saturation = clamp(saturation + move[0]);
      brightness = clamp(brightness + move[1]);
      handleHsvChange();
    }
  });

  hueElem.addEventListener('input', () => {
    hue = hueElem.valueAsNumber;
    handleHsvChange();
  });

  hexElem.addEventListener('input', () => {
    const match = hexElem.value.trim().match(/^#?([0-9a-f]{6})$/i);
    if (match) {
      const hex = '#' + match[1].toLowerCase();
      setHsvFromHex(hex);
      render();
      setTargetColor(hex);
    }
  });

  function isPickerOpen() {
    return pickerElem.matches(':popover-open');
  }

  function openPicker(input) {
    targetInput = input;
    setHsvFromHex(input.value);
    hexElem.value = input.value;
    render();
    pickerElem.showPopover();

    // Below the color button if it fits there, otherwise above
    const MARGIN = 4;
    const inputRect = input.getBoundingClientRect();
    const pickerHeight = pickerElem.offsetHeight;
    let top = inputRect.bottom + MARGIN;
    if (top + pickerHeight > window.innerHeight) {
      top = Math.max(inputRect.top - MARGIN - pickerHeight, 0);
    }
    pickerElem.style.top = top + 'px';
    pickerElem.style.left = inputRect.left + 'px';
    areaElem.focus();
  }

  for (const input of document.querySelectorAll('input[type="color"]')) {
    input.addEventListener('click', e => {
      e.preventDefault(); // don't open the browser's picker
      if (isPickerOpen() && targetInput === input) {
        pickerElem.hidePopover();
      } else {
        openPicker(input);
      }
    });
  }

  // Close when clicking elsewhere. The row that opened the picker is left out,
  // because its click handler above closes it.
  document.addEventListener('pointerdown', e => {
    if (isPickerOpen() && !pickerElem.contains(e.target) && !targetInput.closest('label').contains(e.target)) {
      pickerElem.hidePopover();
    }
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && isPickerOpen()) {
      e.preventDefault();
      pickerElem.hidePopover();
      targetInput.focus();
    }
  });
})();
