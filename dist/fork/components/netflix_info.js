// Tells the content scripts which show is playing, and in which languages.
//
// This runs in the page itself rather than as a normal content script, because it
// needs Netflix's internal player API. That isn't documented and can change, so
// anything that can't be found is left out.

(function initializeNetflixInfo() {
  const POLL_INTERVAL_MS = 250;
  const stringify = JSON.stringify; // page_script.js replaces it with a slower one

  // Calls a method if it exists, and ignores any errors
  function call(object, method, ...args) {
    try {
      return object?.[method]?.(...args) ?? null;
    } catch (e) {
      return null;
    }
  }

  function getPlayer(api) {
    const sessionIds = call(api?.videoPlayer, 'getAllPlayerSessionIds') || [];
    const watchIds = sessionIds.filter(id => String(id).startsWith('watch')); // others are previews
    const players = watchIds.map(id => call(api.videoPlayer, 'getVideoPlayerBySessionId', id)).filter(Boolean);

    // There can be several while switching to the next episode
    const pageVideoId = document.querySelector('*[data-videoid]')?.dataset.videoid;
    return players.find(player => String(call(player, 'getMovieId')) === pageVideoId) || players.at(-1);
  }

  function getShow(api, videoId) {
    const metadata = call(api, 'getVideoMetadataByVideoId', String(videoId)) ||
                     call(api, 'getVideoMetadataByVideoId', Number(videoId));
    const currentVideo = call(metadata, 'getCurrentVideo');
    // For an episode, this is the whole series
    const mainVideo = call(metadata, 'getVideo')?._video || metadata?._metadataObject?.video;

    let id = mainVideo?.id ? String(mainVideo.id) : null;
    if (id === String(videoId) && call(currentVideo, 'isEpisodic')) {
      id = null; // it's only the episode after all
    }
    return { id, title: call(currentVideo, 'getTitle') || mainVideo?.title || null };
  }

  function getBaseLanguage(track) {
    return String(track.bcp47).toLowerCase().split('-')[0];
  }

  // IDs of the subtitles in the original language. They're the same as in page_script.js.
  function getOriginalSubtitleIds(player) {
    const originalAudio = (call(player, 'getAudioTrackList') || []).find(track => track.isNative && track.bcp47);
    if (!originalAudio) {
      return [];
    }

    const tracks = (call(player, 'getTextTrackList') || call(player, 'getTimedTextTrackList') || [])
      .filter(track => track.bcp47 && !track.isNoneTrack && !track.isForcedNarrative);
    let matches = tracks.filter(track => track.bcp47 === originalAudio.bcp47);
    if (!matches.length) {
      // e.g. "zh" audio with "zh-Hans" and "zh-Hant" subtitles
      matches = tracks.filter(track => getBaseLanguage(track) === getBaseLanguage(originalAudio));
    }
    const withoutCC = matches.filter(track => String(track.rawTrackType).toLowerCase() !== 'closedcaptions');
    return (withoutCC.length ? withoutCC : matches).map(track => track.trackId);
  }

  function readInfo() {
    const api = call(window.netflix?.appContext?.state?.playerApp, 'getAPI');
    const player = getPlayer(api);
    const videoId = call(player, 'getMovieId');
    if (!videoId) {
      return null;
    }
    const show = getShow(api, videoId);
    return {
      videoId: String(videoId),
      showId: show.id,
      title: show.title,
      audioLanguage: call(player, 'getAudioTrack')?.bcp47 || null,
      originalSubtitleIds: getOriginalSubtitleIds(player),
    };
  }

  setInterval(() => {
    let info = null;
    try {
      info = readInfo();
    } catch (e) {
      // Netflix changed something, or the player is still loading
    }
    if (info) {
      // As text, because Firefox doesn't let content scripts read objects from the page
      document.dispatchEvent(new CustomEvent('subaduba-info', { detail: stringify(info) }));
    }
  }, POLL_INTERVAL_MS);
})();
