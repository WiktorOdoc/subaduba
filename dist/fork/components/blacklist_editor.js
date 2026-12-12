// The "Blacklist" tab of the settings page

(function initializeBlacklistEditor() {
  // Languages that Netflix has audio in
  const LANGUAGES = [
    'af', 'ar', 'bg', 'bn', 'ca', 'cs', 'cy', 'da', 'de', 'el', 'en', 'es', 'et', 'eu', 'fa', 'fi', 'fil', 'fr',
    'ga', 'gl', 'gu', 'he', 'hi', 'hr', 'hu', 'id', 'is', 'it', 'ja', 'kn', 'ko', 'lt', 'lv', 'ml', 'mr', 'ms',
    'nl', 'no', 'pa', 'pl', 'pt', 'ro', 'ru', 'sk', 'sl', 'sr', 'sv', 'sw', 'ta', 'te', 'th', 'tr', 'uk', 'ur',
    'vi', 'xh', 'yo', 'yue', 'zh', 'zu',
  ];

  const showsElem = document.getElementById('blacklisted-shows');
  const languagesElem = document.getElementById('blacklisted-languages');
  const addLanguageElem = document.getElementById('add-language');
  const languageNames = new Intl.DisplayNames(['en'], { type: 'language' });

  function renderList(listElem, names, removeAt) {
    listElem.replaceChildren(...names.map((name, index) => {
      const nameElem = document.createElement('span');
      nameElem.textContent = name;
      nameElem.title = name;

      const removeElem = document.createElement('button');
      removeElem.type = 'button';
      removeElem.textContent = '✕';
      removeElem.title = 'Remove';
      removeElem.setAttribute('aria-label', `Remove ${name}`);
      removeElem.addEventListener('click', () => removeAt(index));

      const itemElem = document.createElement('li');
      itemElem.append(nameElem, removeElem);
      return itemElem;
    }));
  }

  async function render() {
    const { shows, languages } = await loadBlacklist();

    renderList(showsElem, shows.map(show => show.title || `Video ${show.id}`), index => {
      updateBlacklist(current => ({ shows: current.shows.filter(show => !isSameEntry(show, shows[index])) }));
    });
    renderList(languagesElem, languages.map(code => languageNames.of(code)), index => {
      updateBlacklist(current => ({ languages: current.languages.filter(code => code !== languages[index]) }));
    });

    const available = LANGUAGES
      .filter(code => !languages.includes(code))
      .map(code => new Option(languageNames.of(code), code))
      .sort((a, b) => a.text.localeCompare(b.text));
    addLanguageElem.replaceChildren(new Option('Add a language…', ''), ...available);
  }

  function isSameEntry(a, b) {
    return a.id === b.id && a.title === b.title;
  }

  addLanguageElem.addEventListener('change', () => {
    const code = addLanguageElem.value;
    if (code) {
      updateBlacklist(({ languages }) => ({ languages: [...languages, code] }));
    }
  });

  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName === 'local' && changes[BLACKLIST_KEY]) {
      render();
    }
  });
  render();
})();
