// Turns everything off on Netflix while a blacklisted show or language is playing

const BLACKLIST_BUTTON_ID = 'subaduba-blacklist';

// How long to stay hidden while Netflix is loading the information about a video, so
// that the subtitles don't appear for a moment in blacklisted shows
const INFO_TIMEOUT_MS = 5000;

const blacklistState = {
  blacklist: DEFAULT_BLACKLIST,
  info: null, // from netflix_info.js
  videoStartTime: null, // when we first noticed the current video
  isOff: false,
};

function getCurrentShow() {
  const { info } = blacklistState;
  if (info.showId || info.title) {
    return { id: info.showId, title: info.title };
  }
  return { id: info.videoId, title: null }; // better than nothing, but only for this episode
}

function shouldBeOff() {
  const { blacklist, info, videoStartTime } = blacklistState;
  if (!blacklist.shows.length && !blacklist.languages.length) {
    return false;
  }
  const isWaiting = !videoStartTime || Date.now() - videoStartTime < INFO_TIMEOUT_MS;
  if (!info) {
    return isWaiting;
  }
  const currentShow = getCurrentShow();
  if (blacklist.shows.some(show => isSameShow(show, currentShow) || show.id === info.videoId)) {
    return true;
  }
  if (info.audioLanguage && blacklist.languages.includes(normalizeLanguage(info.audioLanguage))) {
    return true;
  }
  const isComplete = (info.showId || info.title) && info.audioLanguage;
  return !isComplete && isWaiting;
}

function updateBlacklistState() {
  blacklistState.isOff = shouldBeOff();
  // subtitle_style.css hides everything that page_script.js adds
  document.documentElement.toggleAttribute('data-subaduba-off', blacklistState.isOff);
}

function blacklistCurrentShow() {
  if (!blacklistState.info || !document.getElementById(BLACKLIST_BUTTON_ID)) {
    return false;
  }
  const currentShow = getCurrentShow();
  updateBlacklist(({ shows }) => ({
    shows: [...shows.filter(show => !isSameShow(show, currentShow)), currentShow],
  }));
  return true;
}

// Next to the download button, which page_script.js recreates for each video
function addBlacklistButton() {
  const downloadElem = document.getElementById('subadub-download');
  if (!downloadElem || document.getElementById(BLACKLIST_BUTTON_ID)) {
    return;
  }
  const buttonElem = document.createElement('button');
  buttonElem.id = BLACKLIST_BUTTON_ID;
  buttonElem.textContent = 'Blacklist Show';
  buttonElem.title = 'Turn off Subaduba for this show. You can undo it in the settings of Subaduba.';
  buttonElem.style.cssText = 'margin: 5px; border: none; color: black';
  buttonElem.addEventListener('click', e => {
    e.preventDefault();
    blacklistCurrentShow();
  });
  downloadElem.after(buttonElem);

  if (!blacklistState.videoStartTime) {
    // In case netflix_info.js never finds anything
    blacklistState.videoStartTime = Date.now();
    setTimeout(updateBlacklistState, INFO_TIMEOUT_MS);
  }
}

document.addEventListener('subaduba-info', e => {
  const info = JSON.parse(e.detail);
  if (info.videoId !== blacklistState.info?.videoId) {
    blacklistState.videoStartTime = Date.now();
  }
  blacklistState.info = info;
  updateBlacklistState();
});

async function refreshBlacklist() {
  blacklistState.blacklist = await loadBlacklist();
  updateBlacklistState();
}

refreshBlacklist();
chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName === 'local' && changes[BLACKLIST_KEY]) {
    refreshBlacklist();
  }
});
new MutationObserver(addBlacklistButton).observe(document, { childList: true, subtree: true });
