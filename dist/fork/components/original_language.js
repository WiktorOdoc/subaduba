// Pins the subtitles in the show's original language to the top of the language list

(function initializeOriginalLanguage() {
  const PREFIX = '★ ';
  const originalOrders = new WeakMap(); // from the list to its options as page_script.js added them
  const pinnedIds = new WeakMap(); // from the list to the IDs that are pinned in it, as text

  let ids = []; // of the subtitles to pin, from netflix_info.js

  function pinOriginalLanguage() {
    const selectElem = document.querySelector('#subadub-subs-list select');
    if (!selectElem || pinnedIds.get(selectElem) === ids.join('\n')) {
      return;
    }
    pinnedIds.set(selectElem, ids.join('\n'));

    if (!originalOrders.has(selectElem)) {
      originalOrders.set(selectElem, [...selectElem.options]);
    }
    const options = originalOrders.get(selectElem);
    const isPinned = option => ids.includes(option.value);
    for (const option of options) {
      const name = option.textContent.replace(PREFIX, '');
      option.textContent = isPinned(option) ? PREFIX + name : name;
      option.style.cssText = isPinned(option) ? 'font-weight: bold; background: #ffe08a; color: black' : '';
    }

    const selectedId = selectElem.value; // moving the options can change it
    selectElem.append(...options.filter(isPinned), ...options.filter(option => !isPinned(option)));
    selectElem.value = selectedId;
  }

  document.addEventListener('subaduba-info', e => {
    ids = JSON.parse(e.detail).originalSubtitleIds;
    pinOriginalLanguage();
  });
  // page_script.js recreates the list for each video
  new MutationObserver(pinOriginalLanguage).observe(document, { childList: true, subtree: true });
})();
