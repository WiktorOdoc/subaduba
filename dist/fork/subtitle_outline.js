// Draws the subtitles with an outline, as SVG text.
//
// Simpler methods don't look right: copies of the text (text-shadow) can't give
// sharp corners without making diagonal lines too thick, and -webkit-text-stroke
// has no control over corners, so Chrome draws spikes and Firefox rounds them.
//
// The letters are drawn in the SVG too, on top of their outline. Browsers round the
// positions of normal text to whole pixels, so an outline behind it would be
// thicker on one side. The normal text is made transparent, but it's still there
// to be selected and looked up.
//
// The SVG is in a shadow root inside of the subtitle element, so that it isn't
// part of the text that page_script.js or dictionary extensions read.

const SVG_NAMESPACE = 'http://www.w3.org/2000/svg';
const SUBTITLE_SELECTOR = '#subadub-custom-subs > div';

// Corners sharper than about 60 degrees are cut off. Higher limits cause spikes
// on the brush-like details of some Japanese fonts.
const OUTLINE_MITER_LIMIT = 2;

const outlineRoots = new WeakMap(); // from subtitle element to the outline's shadow root
let outlineSettings = null;

function getOutlineRoot(subtitleElem) {
  let root = outlineRoots.get(subtitleElem);
  if (!root) {
    const hostElem = document.createElement('span');
    hostElem.style.cssText = 'position: absolute; top: 0; left: 0; z-index: 1; pointer-events: none; user-select: none; -moz-user-select: none';
    root = hostElem.attachShadow({ mode: 'closed' });
    outlineRoots.set(subtitleElem, root);
    subtitleElem.prepend(hostElem);
  }
  return root;
}

// Splits a text node into the pieces that are on separate lines
function getLineRanges(textNode) {
  const ranges = [];
  let current = null;
  let currentBottom;
  let offset = 0;
  for (const char of textNode.data) {
    const start = offset;
    offset += char.length;
    const range = document.createRange();
    range.setStart(textNode, start);
    range.setEnd(textNode, offset);
    const rect = range.getBoundingClientRect();
    if (char === '\n') {
      current = null;
    } else if (current && (rect.width === 0 || Math.abs(rect.bottom - currentBottom) < rect.height / 2)) {
      current.setEnd(textNode, offset);
    } else {
      current = range;
      currentBottom = rect.bottom;
      ranges.push(range);
    }
  }
  return ranges;
}

// Distance from the top of the text's box to its baseline
function measureAscent(root, text, fontStyle, fontWeight) {
  const probeElem = document.createElement('span');
  probeElem.style.cssText = 'position: absolute; visibility: hidden; white-space: pre';
  probeElem.style.fontStyle = fontStyle;
  probeElem.style.fontWeight = fontWeight;
  const textNode = document.createTextNode(text);
  const baselineElem = document.createElement('span'); // an empty inline-block sits on the baseline
  baselineElem.style.display = 'inline-block';
  probeElem.append(textNode, baselineElem);
  root.append(probeElem);

  const range = document.createRange();
  range.selectNodeContents(textNode);
  const ascent = baselineElem.getBoundingClientRect().bottom - range.getBoundingClientRect().top;
  probeElem.remove();
  return ascent;
}

function drawOutline(subtitleElem) {
  if (!outlineSettings || !outlineSettings.outlineWidth) {
    outlineRoots.get(subtitleElem)?.replaceChildren();
    subtitleElem.style.webkitTextFillColor = '';
    return;
  }

  const root = getOutlineRoot(subtitleElem);
  const origin = root.host.getBoundingClientRect();

  const svgElem = document.createElementNS(SVG_NAMESPACE, 'svg');
  svgElem.setAttribute('aria-hidden', 'true');
  svgElem.style.cssText = 'position: absolute; top: 0; left: 0; width: 1px; height: 1px; overflow: visible';
  svgElem.style.textRendering = 'geometricPrecision'; // no rounding to whole pixels

  const outlineElem = document.createElementNS(SVG_NAMESPACE, 'g');
  outlineElem.style.fill = outlineSettings.outlineColor;
  outlineElem.style.stroke = outlineSettings.outlineColor;
  outlineElem.style.strokeWidth = (2 * outlineSettings.outlineWidth) / 100 + 'em'; // half of it is behind the text
  outlineElem.style.strokeLinejoin = outlineSettings.outlineShape === 'square' ? 'miter' : 'round';
  outlineElem.style.strokeMiterlimit = OUTLINE_MITER_LIMIT;
  if (outlineSettings.outlineBlur) {
    outlineElem.style.filter = `blur(${outlineSettings.outlineBlur / 100}em)`;
  }

  const lettersElem = document.createElementNS(SVG_NAMESPACE, 'g');
  lettersElem.style.fill = outlineSettings.textColor;
  // Invisible, but makes Firefox draw the exact shape of the letters, like it does for
  // the outline. Otherwise it still rounds their positions.
  lettersElem.style.stroke = 'transparent';
  lettersElem.style.strokeWidth = '0.01px';

  const walker = document.createTreeWalker(subtitleElem, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const textNode = walker.currentNode;
    const { fontStyle, fontWeight } = getComputedStyle(textNode.parentElement);
    for (const range of getLineRanges(textNode)) {
      const text = range.toString();
      const rect = range.getBoundingClientRect();
      if (!text.trim() || !rect.width) {
        continue;
      }
      const textElem = document.createElementNS(SVG_NAMESPACE, 'text');
      textElem.textContent = text;
      textElem.setAttribute('x', rect.left - origin.left);
      textElem.setAttribute('y', rect.top - origin.top + measureAscent(root, text, fontStyle, fontWeight));
      textElem.style.cssText = 'white-space: pre; text-anchor: start';
      textElem.style.fontStyle = fontStyle;
      textElem.style.fontWeight = fontWeight;
      outlineElem.append(textElem);
      lettersElem.append(textElem.cloneNode(true));
    }
  }
  svgElem.append(outlineElem, lettersElem);
  root.replaceChildren(svgElem);
  subtitleElem.style.webkitTextFillColor = 'transparent';
}

// Called for each new subtitle, and when its size changes (e.g. in full screen)
const subtitleResizeObserver = new ResizeObserver(entries => {
  for (const { target } of entries) {
    if (target.isConnected) {
      drawOutline(target);
    } else {
      subtitleResizeObserver.unobserve(target);
    }
  }
});

const observedSubtitles = new WeakSet();
function observeNewSubtitles() {
  for (const subtitleElem of document.querySelectorAll(SUBTITLE_SELECTOR)) {
    if (!observedSubtitles.has(subtitleElem)) {
      observedSubtitles.add(subtitleElem);
      subtitleResizeObserver.observe(subtitleElem);
    }
  }
}

new MutationObserver(observeNewSubtitles).observe(document.documentElement, { childList: true, subtree: true });
observeNewSubtitles();

function updateSubtitleOutlines(settings) {
  outlineSettings = settings;
  document.querySelectorAll(SUBTITLE_SELECTOR).forEach(drawOutline);
}
