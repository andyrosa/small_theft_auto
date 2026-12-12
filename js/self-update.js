(function (rootScope) {
  'use strict';

  const STA = rootScope.STA;

  // GitHub Pages gives every file the publish time as Last-Modified, so the header of index.html
  // changes on every publish, even one that changes only other files.
  // Finding (andyrosa.github.io, 2026-12-11): after the publish of 5ad4a78, index.html, js/audio.js,
  // styles.css, js/config.js, and music-lab/audio-engine.js all had Last-Modified 00:52:59 GMT.
  const VERSION_URL = 'index.html';
  const MIN_CHECK_INTERVAL_MS = 60 * 1000;

  // The first response sets the baseline instead of document.lastModified, because a browser reports the
  // current time there when the server sends no Last-Modified, and that would reload the page forever.
  let loadedVersion = null;
  let lastCheckMs = -Infinity;
  let checkRunning = false;

  async function fetchPublishedVersion() {
    const response = await fetch(VERSION_URL, { method: 'HEAD', cache: 'no-store' });
    if (!response.ok) throw new Error(`HTTP ${response.status} for ${VERSION_URL}`);
    const lastModified = response.headers.get('Last-Modified');
    if (!lastModified) throw new Error(`${VERSION_URL} has no Last-Modified header`);
    return lastModified;
  }

  // A new publish reloads the page only in Demo mode, so live play is never interrupted; during live play
  // the next return to Demo mode checks again.
  async function checkForUpdate(force) {
    const nowMs = Date.now();
    if (checkRunning || (!force && nowMs - lastCheckMs < MIN_CHECK_INTERVAL_MS)) return;
    checkRunning = true;
    lastCheckMs = nowMs;
    try {
      const publishedVersion = await fetchPublishedVersion();
      if (loadedVersion === null) {
        loadedVersion = publishedVersion;
      } else if (publishedVersion !== loadedVersion && STA.game.demo) {
        rootScope.location.reload();
      }
    } catch (error) {
      console.warn('Update check failed; the game keeps running and checks again later.', error);
    } finally {
      checkRunning = false;
    }
  }

  Object.assign(STA, { checkForUpdate });
}(window));
