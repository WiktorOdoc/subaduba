// The parts of the settings page around the tabs' contents, which are in components/

const LAST_TAB_STORAGE_KEY = 'lastTab';
const tabElems = [...document.querySelectorAll('[role="tab"]')];

function selectTab(selectedElem) {
  for (const tabElem of tabElems) {
    const isSelected = tabElem === selectedElem;
    tabElem.setAttribute('aria-selected', isSelected);
    document.getElementById(tabElem.getAttribute('aria-controls')).hidden = !isSelected;
  }
}

for (const tabElem of tabElems) {
  tabElem.addEventListener('click', () => {
    selectTab(tabElem);
    localStorage.setItem(LAST_TAB_STORAGE_KEY, tabElem.id);
  });
}

// Open the last used tab, or the first one
selectTab(tabElems.find(tabElem => tabElem.id === localStorage.getItem(LAST_TAB_STORAGE_KEY)) || tabElems[0]);

const openTabElem = document.getElementById('open-tab');
openTabElem.addEventListener('click', async () => {
  await chrome.runtime.openOptionsPage();
  window.close();
});

if (chrome.extension.getViews?.({ type: 'popup' }).includes(window) === false) {
  openTabElem.hidden = true; // already in a browser tab
}
