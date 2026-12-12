// Turns off the S and C keys in page_script.js, without changing that file and
// without hiding those keys from Netflix (S is also "skip intro").
//
// This runs in the page itself rather than as a normal content script, so that it
// can wrap the listener that page_script.js adds to the body.

(function disableOriginalKeybinds() {
  const ORIGINAL_KEY_CODES = [67, 83]; // C and S

  // Only affects the body, where this takes precedence over EventTarget's method
  HTMLBodyElement.prototype.addEventListener = function(type, listener, ...rest) {
    let usedListener = listener;
    if (type === 'keydown' && /^[a-z]+-extension:.*\/page_script\.js$/.test(document.currentScript?.src)) {
      delete HTMLBodyElement.prototype.addEventListener; // only needed once
      usedListener = function(e) {
        if (!ORIGINAL_KEY_CODES.includes(e.keyCode)) {
          listener.call(this, e);
        }
      };
    }
    return EventTarget.prototype.addEventListener.call(this, type, usedListener, ...rest);
  };
})();
