(function (rootScope) {
  'use strict';

  const STA = rootScope.STA;
  const { TAU, hexToRgb, groundHeightAt, CAMERA_MODE_CHASE } = STA;

  const PLAY_LIMIT_STORAGE_KEY = 'smallTheftAuto.playLimits.v1';
  const PLAY_LIMIT_STORAGE_PROBE_KEY = 'smallTheftAuto.storageProbe';
  const PLAY_LIMIT_STORAGE_PROBE_VALUE = 'ok';
  const DAILY_PLAY_LIMIT_MINUTES = 15;
  const SECONDS_PER_MINUTE = 60;
  const SECONDS_PER_HOUR = 3600;
  const SECONDS_PER_DAY = 86400;
  const MS_PER_SECOND = 1000;
  const DAILY_PLAY_LIMIT_SECONDS = DAILY_PLAY_LIMIT_MINUTES * SECONDS_PER_MINUTE;
  const DAILY_SAVE_INTERVAL_SECONDS = 5;
  const WIN_CASH_TARGET = 1000;
  const STARTING_CASH = 0;
  const WEEKLY_BLOCK_DAYS = 7;
  const WEEKLY_BLOCK_MS = WEEKLY_BLOCK_DAYS * SECONDS_PER_DAY * MS_PER_SECOND;
  const PRIVATE_QUOTA_HEAP_MULTIPLIER = 2;
  const DEFAULT_JS_HEAP_LIMIT_BYTES = 1073741824;
  const BYPASS_PLAY_LIMITS_PARAM = 'ihax';
  const BYPASS_PLAY_LIMITS = new URLSearchParams(rootScope.location.search).has(BYPASS_PLAY_LIMITS_PARAM);

  const CELEBRATION_DURATION_SECONDS = 10;
  const CELEBRATION_ORBIT_SPEED = TAU / CELEBRATION_DURATION_SECONDS;
  const CELEBRATION_CAMERA_DISTANCE = 13;
  const CELEBRATION_CAMERA_LIFT = 6.5;
  const CELEBRATION_FIREWORK_INTERVAL_SECONDS = 0.85;
  const CELEBRATION_FIREWORK_SPARK_COUNT = 26;
  const CELEBRATION_FIREWORK_MIN_RADIUS = 9;
  const CELEBRATION_FIREWORK_MAX_RADIUS = 24;
  const CELEBRATION_FIREWORK_MIN_HEIGHT = 13;
  const CELEBRATION_FIREWORK_MAX_HEIGHT = 24;
  const CELEBRATION_SPARK_LIFE_SECONDS = 1.45;
  const CELEBRATION_SPARK_MIN_SPEED = 6;
  const CELEBRATION_SPARK_MAX_SPEED = 14;
  const CELEBRATION_SPARK_GRAVITY = 10.5;
  const CELEBRATION_CONFETTI_COUNT = 140;
  const CELEBRATION_CONFETTI_RADIUS = 16;
  const CELEBRATION_CONFETTI_MIN_HEIGHT = 2;
  const CELEBRATION_CONFETTI_MAX_HEIGHT = 18;
  const CELEBRATION_CONFETTI_FALL_SPEED = 2.6;
  const CELEBRATION_COLORS = [
    hexToRgb('ffdf6b'),
    hexToRgb('ff5d73'),
    hexToRgb('5ce1e6'),
    hexToRgb('72f5c6'),
    hexToRgb('ff8fab'),
    hexToRgb('b892ff'),
    hexToRgb('ffd166'),
    hexToRgb('4cc9f0'),
  ];

  const playLimits = {
    dayKey: '',
    usedSeconds: 0,
    unsavedPlaySeconds: 0,
    savedCash: STARTING_CASH,
    blockedUntilMs: 0,
    maxSeenMs: 0,
    lastWinCash: 0,
    cashDirty: false,
  };

  const privateMode = {
    checking: true,
    blocked: false,
    reason: '',
  };

  let cachedCashInt = NaN;
  let cachedCashText = '$0';

  function formatCash(amount) {
    const rounded = Math.round(amount);
    if (rounded === cachedCashInt) return cachedCashText;
    cachedCashInt = rounded;
    cachedCashText = rounded < 0
      ? `-$${Math.abs(rounded).toLocaleString('en-US')}`
      : `$${rounded.toLocaleString('en-US')}`;
    return cachedCashText;
  }

  const WIN_CASH_TARGET_TEXT = formatCash(WIN_CASH_TARGET);

  let cachedDayStartMs = -1;
  let cachedDayEndMs = -1;
  let cachedDayKeyStr = '';

  function localDayKey(epochMs) {
    if (epochMs >= cachedDayStartMs && epochMs < cachedDayEndMs) {
      return cachedDayKeyStr;
    }
    const dateObj = new Date(epochMs);
    const year = String(dateObj.getFullYear());
    const month = String(dateObj.getMonth() + 1).padStart(2, '0');
    const day = String(dateObj.getDate()).padStart(2, '0');
    dateObj.setHours(0, 0, 0, 0);
    cachedDayStartMs = dateObj.getTime();
    dateObj.setHours(24, 0, 0, 0);
    cachedDayEndMs = dateObj.getTime();
    cachedDayKeyStr = `${year}-${month}-${day}`;
    return cachedDayKeyStr;
  }

  function nextLocalMidnightMs(epochMs) {
    localDayKey(epochMs);
    return cachedDayEndMs;
  }

  let cachedCountdownSec = -1;
  let cachedCountdownText = '';

  function formatDailyCountdown(remainingSeconds) {
    const wholeSeconds = Math.max(0, Math.ceil(remainingSeconds));
    if (wholeSeconds === cachedCountdownSec) return cachedCountdownText;
    cachedCountdownSec = wholeSeconds;
    const minutes = Math.floor(wholeSeconds / SECONDS_PER_MINUTE);
    const seconds = wholeSeconds % SECONDS_PER_MINUTE;
    cachedCountdownText = `${minutes}:${String(seconds).padStart(2, '0')} left`;
    return cachedCountdownText;
  }

  function formatLongCountdown(remainingMs) {
    const totalSeconds = Math.max(0, Math.ceil(remainingMs / MS_PER_SECOND));
    if (totalSeconds < SECONDS_PER_MINUTE) return `${totalSeconds}s`;
    const days = Math.floor(totalSeconds / SECONDS_PER_DAY);
    const hours = Math.floor((totalSeconds % SECONDS_PER_DAY) / SECONDS_PER_HOUR);
    const minutes = Math.floor((totalSeconds % SECONDS_PER_HOUR) / SECONDS_PER_MINUTE);
    const parts = [];
    if (days > 0) parts.push(`${days}d`);
    if (hours > 0 || days > 0) parts.push(`${hours}h`);
    parts.push(`${minutes}m`);
    return parts.join(' ');
  }

  function formatUnlockDateTime(epochMs) {
    return new Date(epochMs).toLocaleString(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  }

  function emptyStoredPlayLimits(nowMs) {
    return {
      dayKey: localDayKey(nowMs),
      usedSeconds: 0,
      savedCash: STARTING_CASH,
      blockedUntilMs: 0,
      maxSeenMs: nowMs,
      lastWinCash: 0,
    };
  }

  function normalizeFiniteNumber(value, minimum) {
    return typeof value === 'number' && Number.isFinite(value) ? Math.max(minimum, value) : minimum;
  }

  function readStoredPlayLimits(nowMs) {
    if (privateMode.blocked) return emptyStoredPlayLimits(nowMs);
    let rawText = null;
    try {
      rawText = rootScope.localStorage.getItem(PLAY_LIMIT_STORAGE_KEY);
    } catch (storageError) {
      privateMode.blocked = true;
      privateMode.checking = false;
      privateMode.reason = 'Browser storage is unavailable.';
      console.error('playLimits: localStorage read failed', storageError);
      return emptyStoredPlayLimits(nowMs);
    }
    if (!rawText) return emptyStoredPlayLimits(nowMs);
    try {
      const parsed = JSON.parse(rawText);
      if (!parsed || typeof parsed !== 'object') return emptyStoredPlayLimits(nowMs);
      const maxSeenMs = Math.max(nowMs, normalizeFiniteNumber(parsed.maxSeenMs, 0));
      const currentDayKey = localDayKey(maxSeenMs);
      const storedDayKey = typeof parsed.dayKey === 'string' ? parsed.dayKey : currentDayKey;
      const usedSeconds = storedDayKey === currentDayKey
        ? Math.min(DAILY_PLAY_LIMIT_SECONDS, normalizeFiniteNumber(parsed.usedSeconds, 0))
        : 0;
      const blockedUntilMs = normalizeFiniteNumber(parsed.blockedUntilMs, 0);
      const savedCash = blockedUntilMs > maxSeenMs
        ? STARTING_CASH
        : (typeof parsed.savedCash === 'number' && Number.isFinite(parsed.savedCash) ? Math.round(parsed.savedCash) : STARTING_CASH);
      const lastWinCash = normalizeFiniteNumber(parsed.lastWinCash, 0);
      return {
        dayKey: currentDayKey,
        usedSeconds,
        savedCash,
        blockedUntilMs,
        maxSeenMs,
        lastWinCash,
      };
    } catch (parseError) {
      console.error('playLimits: resetting malformed storage payload', parseError);
      return emptyStoredPlayLimits(nowMs);
    }
  }

  function advanceEffectiveNowMs(rawNowMs) {
    const effectiveMs = Math.max(rawNowMs, playLimits.maxSeenMs);
    playLimits.maxSeenMs = effectiveMs;
    const currentDayKey = localDayKey(effectiveMs);
    if (playLimits.dayKey !== currentDayKey) {
      playLimits.dayKey = currentDayKey;
      playLimits.usedSeconds = 0;
      playLimits.unsavedPlaySeconds = 0;
    }
    return effectiveMs;
  }

  function syncPlayLimitsFromStorage(rawNowMs) {
    const stored = readStoredPlayLimits(rawNowMs);
    const effectiveMs = Math.max(rawNowMs, stored.maxSeenMs, playLimits.maxSeenMs);
    const currentDayKey = localDayKey(effectiveMs);
    playLimits.maxSeenMs = effectiveMs;
    playLimits.dayKey = currentDayKey;
    playLimits.usedSeconds = stored.dayKey === currentDayKey ? stored.usedSeconds : 0;
    playLimits.blockedUntilMs = Math.max(stored.blockedUntilMs, playLimits.blockedUntilMs);
    playLimits.lastWinCash = Math.max(stored.lastWinCash, playLimits.lastWinCash);
    if (!playLimits.cashDirty) {
      playLimits.savedCash = playLimits.blockedUntilMs > effectiveMs ? 0 : stored.savedCash;
    }
    return effectiveMs;
  }

  function flushPlayLimits(rawNowMs) {
    if (privateMode.blocked) return;
    const stored = readStoredPlayLimits(rawNowMs);
    const effectiveMs = Math.max(rawNowMs, stored.maxSeenMs, playLimits.maxSeenMs);
    const currentDayKey = localDayKey(effectiveMs);
    const baseUsedSeconds = stored.dayKey === currentDayKey ? stored.usedSeconds : 0;
    const mergedUsedSeconds = Math.min(DAILY_PLAY_LIMIT_SECONDS, baseUsedSeconds + playLimits.unsavedPlaySeconds);
    const mergedBlockedUntilMs = Math.max(stored.blockedUntilMs, playLimits.blockedUntilMs);
    const mergedSavedCash = mergedBlockedUntilMs > effectiveMs
      ? 0
      : playLimits.cashDirty ? playLimits.savedCash : stored.savedCash;
    const mergedLastWinCash = playLimits.lastWinCash || stored.lastWinCash;

    playLimits.dayKey = currentDayKey;
    playLimits.usedSeconds = mergedUsedSeconds;
    playLimits.unsavedPlaySeconds = 0;
    playLimits.blockedUntilMs = mergedBlockedUntilMs;
    playLimits.savedCash = mergedSavedCash;
    playLimits.lastWinCash = mergedLastWinCash;
    playLimits.maxSeenMs = effectiveMs;
    playLimits.cashDirty = false;

    const payload = {
      dayKey: playLimits.dayKey,
      usedSeconds: playLimits.usedSeconds,
      savedCash: playLimits.savedCash,
      blockedUntilMs: playLimits.blockedUntilMs,
      maxSeenMs: playLimits.maxSeenMs,
      lastWinCash: playLimits.lastWinCash,
    };
    try {
      rootScope.localStorage.setItem(PLAY_LIMIT_STORAGE_KEY, JSON.stringify(payload));
    } catch (storageError) {
      privateMode.blocked = true;
      privateMode.checking = false;
      privateMode.reason = 'Browser storage is unavailable.';
      console.error('playLimits: localStorage write failed', storageError);
    }
  }

  function persistSavedCash(cashAmount) {
    playLimits.savedCash = Math.round(cashAmount);
    playLimits.cashDirty = true;
    flushPlayLimits(Date.now());
  }

  function getRemainingDailySeconds(rawNowMs) {
    advanceEffectiveNowMs(rawNowMs);
    return Math.max(0, DAILY_PLAY_LIMIT_SECONDS - (playLimits.usedSeconds + playLimits.unsavedPlaySeconds));
  }

  function getPlayLockState(rawNowMs) {
    if (BYPASS_PLAY_LIMITS) return null;
    if (privateMode.blocked) {
      return { kind: 'private', reason: privateMode.reason, unlockMs: 0, remainingMs: 0 };
    }
    if (privateMode.checking) {
      return { kind: 'checking', reason: '', unlockMs: 0, remainingMs: 0 };
    }
    const effectiveMs = advanceEffectiveNowMs(rawNowMs);
    if (playLimits.blockedUntilMs > effectiveMs) {
      return {
        kind: 'weekly',
        reason: '',
        unlockMs: playLimits.blockedUntilMs,
        remainingMs: playLimits.blockedUntilMs - effectiveMs,
      };
    }
    if (playLimits.blockedUntilMs > 0 && playLimits.blockedUntilMs <= effectiveMs) {
      playLimits.blockedUntilMs = 0;
      flushPlayLimits(rawNowMs);
    }
    if (getRemainingDailySeconds(rawNowMs) <= 0) {
      const unlockMs = nextLocalMidnightMs(effectiveMs);
      return {
        kind: 'daily',
        reason: '',
        unlockMs,
        remainingMs: Math.max(0, unlockMs - effectiveMs),
      };
    }
    return null;
  }

  function enforcePlayLock() {
    const game = STA.game;
    if (game.celebration) return;
    if (!game.demo) {
      STA.setHelpOpen(false);
      STA.returnToDemo();
    }
  }

  function recordActivePlayTime(deltaSeconds, rawNowMs) {
    if (BYPASS_PLAY_LIMITS) return false;
    const effectiveMs = advanceEffectiveNowMs(rawNowMs);
    playLimits.unsavedPlaySeconds += deltaSeconds;
    const remainingSeconds = DAILY_PLAY_LIMIT_SECONDS - (playLimits.usedSeconds + playLimits.unsavedPlaySeconds);
    if (remainingSeconds <= 0) {
      playLimits.unsavedPlaySeconds = Math.max(0, DAILY_PLAY_LIMIT_SECONDS - playLimits.usedSeconds);
      flushPlayLimits(effectiveMs);
      enforcePlayLock();
      return true;
    }
    if (playLimits.unsavedPlaySeconds >= DAILY_SAVE_INTERVAL_SECONDS) {
      flushPlayLimits(effectiveMs);
      if (getPlayLockState(rawNowMs) !== null) {
        enforcePlayLock();
        return true;
      }
    }
    return false;
  }

  function probeLocalStorage() {
    try {
      rootScope.localStorage.setItem(PLAY_LIMIT_STORAGE_PROBE_KEY, PLAY_LIMIT_STORAGE_PROBE_VALUE);
      const readBack = rootScope.localStorage.getItem(PLAY_LIMIT_STORAGE_PROBE_KEY);
      rootScope.localStorage.removeItem(PLAY_LIMIT_STORAGE_PROBE_KEY);
      return readBack === PLAY_LIMIT_STORAGE_PROBE_VALUE;
    } catch (storageError) {
      console.error('privateMode: localStorage probe failed', storageError);
      return false;
    }
  }

  function isChromiumBrowser() {
    if (rootScope.chrome) return true;
    if (navigator.userAgentData && Array.isArray(navigator.userAgentData.brands)) {
      return navigator.userAgentData.brands.some(brandEntry => /Chrom|Edge|Opera|Brave/i.test(brandEntry.brand));
    }
    return false;
  }

  function isFirefoxBrowser() {
    return /Firefox\//i.test(navigator.userAgent);
  }

  function isSafariBrowser() {
    return !isChromiumBrowser() && !isFirefoxBrowser() && /Apple/i.test(navigator.vendor || '');
  }

  function queryChromiumStorageQuotaBytes() {
    if (navigator.webkitTemporaryStorage && typeof navigator.webkitTemporaryStorage.queryUsageAndQuota === 'function') {
      return new Promise(resolve => {
        navigator.webkitTemporaryStorage.queryUsageAndQuota(
          (_usageBytes, quotaBytes) => resolve(quotaBytes),
          () => resolve(null),
        );
      });
    }
    if (navigator.storage && typeof navigator.storage.estimate === 'function') {
      return navigator.storage.estimate()
        .then(estimate => (typeof estimate.quota === 'number' ? estimate.quota : null))
        .catch(() => null);
    }
    return Promise.resolve(null);
  }

  function probeSafariIndexedDbBlob() {
    if (!rootScope.indexedDB) return Promise.resolve(false);
    return new Promise(resolve => {
      const dbName = 'smallTheftAutoPrivateProbe';
      let openRequest = null;
      try {
        openRequest = rootScope.indexedDB.open(dbName, 1);
      } catch {
        resolve(true);
        return;
      }
      openRequest.onerror = () => resolve(true);
      openRequest.onupgradeneeded = () => {
        const db = openRequest.result;
        if (!db.objectStoreNames.contains('probe')) db.createObjectStore('probe');
      };
      openRequest.onsuccess = () => {
        const db = openRequest.result;
        try {
          const tx = db.transaction('probe', 'readwrite');
          tx.objectStore('probe').put(new Blob(['probe']), 'item');
          tx.oncomplete = () => {
            db.close();
            rootScope.indexedDB.deleteDatabase(dbName);
            resolve(false);
          };
          tx.onerror = () => {
            db.close();
            rootScope.indexedDB.deleteDatabase(dbName);
            resolve(true);
          };
        } catch {
          db.close();
          rootScope.indexedDB.deleteDatabase(dbName);
          resolve(true);
        }
      };
    });
  }

  async function detectPrivateOrGuestMode() {
    const flagPrivate = reasonText => {
      privateMode.blocked = true;
      privateMode.reason = reasonText;
    };
    try {
      if (!rootScope.isSecureContext) {
        privateMode.checking = false;
        return;
      }

      if (isChromiumBrowser()) {
        if (
          typeof rootScope.PublicKeyCredential === 'function' &&
          typeof rootScope.PublicKeyCredential.isConditionalMediationAvailable === 'function'
        ) {
          try {
            const conditionalAvailable = await rootScope.PublicKeyCredential.isConditionalMediationAvailable();
            if (conditionalAvailable === false) {
              flagPrivate('Guest Mode is blocked.');
            }
          } catch {
            // Treat unavailable WebAuthn mediation probe as inconclusive.
          }
        }
        if (!privateMode.blocked) {
          const quotaBytes = await queryChromiumStorageQuotaBytes();
          const heapLimitBytes = rootScope.performance && rootScope.performance.memory && rootScope.performance.memory.jsHeapSizeLimit
            ? rootScope.performance.memory.jsHeapSizeLimit
            : DEFAULT_JS_HEAP_LIMIT_BYTES;
          if (typeof quotaBytes === 'number' && quotaBytes > 0 && quotaBytes < heapLimitBytes * PRIVATE_QUOTA_HEAP_MULTIPLIER) {
            flagPrivate('Incognito or private browsing is blocked.');
          }
        }
      } else if (isFirefoxBrowser()) {
        if (navigator.storage && typeof navigator.storage.getDirectory === 'function') {
          try {
            await navigator.storage.getDirectory();
          } catch (probeError) {
            if (probeError && probeError.name === 'SecurityError') {
              flagPrivate('Private browsing is blocked.');
            }
          }
        }
      } else if (isSafariBrowser()) {
        if (navigator.storage && typeof navigator.storage.getDirectory === 'function') {
          try {
            await navigator.storage.getDirectory();
          } catch (probeError) {
            if (probeError && (probeError.name === 'SecurityError' || /unknown transient reason/i.test(String(probeError.message || '')))) {
              flagPrivate('Private browsing is blocked.');
            }
          }
        } else if (await probeSafariIndexedDbBlob()) {
          flagPrivate('Private browsing is blocked.');
        }
      }
    } finally {
      privateMode.checking = false;
      if (privateMode.blocked) enforcePlayLock();
      if (STA.isHudReady && STA.isHudReady()) STA.updateHud();
    }
  }

  function initPlayLimits() {
    const storageAvailable = probeLocalStorage();
    if (!storageAvailable) {
      privateMode.checking = false;
      if (!BYPASS_PLAY_LIMITS) {
        privateMode.blocked = true;
        privateMode.reason = 'Browser storage is unavailable.';
      }
      return;
    }
    syncPlayLimitsFromStorage(Date.now());
    flushPlayLimits(Date.now());

    rootScope.addEventListener('storage', storageEvent => {
      if (storageEvent.key !== PLAY_LIMIT_STORAGE_KEY) return;
      const game = STA.game;
      syncPlayLimitsFromStorage(Date.now());
      if (!game.demo && !game.celebration && !game.cheatUsedInRun) {
        game.cash = playLimits.savedCash;
      }
      if (!game.demo && !game.celebration && getPlayLockState(Date.now()) !== null) {
        enforcePlayLock();
      }
    });

    if (BYPASS_PLAY_LIMITS) {
      privateMode.checking = false;
      return;
    }
    detectPrivateOrGuestMode();
  }

  function pickCelebrationColor() {
    return CELEBRATION_COLORS[Math.floor(Math.random() * CELEBRATION_COLORS.length)];
  }

  function createConfettiParticle(origin, randomHeight) {
    const groundY = groundHeightAt(origin.posX, origin.posZ);
    const angle = Math.random() * TAU;
    const radius = 1.5 + Math.random() * CELEBRATION_CONFETTI_RADIUS;
    const heightOffset = randomHeight
      ? CELEBRATION_CONFETTI_MIN_HEIGHT + Math.random() * (CELEBRATION_CONFETTI_MAX_HEIGHT - CELEBRATION_CONFETTI_MIN_HEIGHT)
      : CELEBRATION_CONFETTI_MAX_HEIGHT + Math.random() * 4;
    return {
      kind: 'confetti',
      posX: origin.posX + Math.sin(angle) * radius,
      posY: groundY + heightOffset,
      posZ: origin.posZ + Math.cos(angle) * radius,
      velX: (Math.random() - 0.5) * 1.4,
      velY: -(CELEBRATION_CONFETTI_FALL_SPEED * (0.7 + Math.random() * 0.6)),
      velZ: (Math.random() - 0.5) * 1.4,
      yaw: Math.random() * TAU,
      pitch: Math.random() * TAU,
      roll: Math.random() * TAU,
      yawSpeed: (Math.random() - 0.5) * 6,
      pitchSpeed: (Math.random() - 0.5) * 7,
      rollSpeed: (Math.random() - 0.5) * 6,
      scaleX: 0.24 + Math.random() * 0.14,
      scaleY: 0.04,
      scaleZ: 0.15 + Math.random() * 0.10,
      color: pickCelebrationColor(),
      age: 0,
      life: Infinity,
    };
  }

  function spawnCelebrationFirework(celebration, origin) {
    const groundY = groundHeightAt(origin.posX, origin.posZ);
    const azimuth = Math.random() * TAU;
    const distance = CELEBRATION_FIREWORK_MIN_RADIUS + Math.random() * (CELEBRATION_FIREWORK_MAX_RADIUS - CELEBRATION_FIREWORK_MIN_RADIUS);
    const centerX = origin.posX + Math.sin(azimuth) * distance;
    const centerY = groundY + CELEBRATION_FIREWORK_MIN_HEIGHT + Math.random() * (CELEBRATION_FIREWORK_MAX_HEIGHT - CELEBRATION_FIREWORK_MIN_HEIGHT);
    const centerZ = origin.posZ + Math.cos(azimuth) * distance;
    const primaryColor = pickCelebrationColor();
    const accentColor = pickCelebrationColor();

    for (let sparkIdx = 0; sparkIdx < CELEBRATION_FIREWORK_SPARK_COUNT; sparkIdx++) {
      const theta = Math.random() * TAU;
      const cosPhi = Math.random() * 2 - 1;
      const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi));
      const speed = CELEBRATION_SPARK_MIN_SPEED + Math.random() * (CELEBRATION_SPARK_MAX_SPEED - CELEBRATION_SPARK_MIN_SPEED);
      const sparkSize = 0.22 + Math.random() * 0.18;
      celebration.particles.push({
        kind: 'spark',
        posX: centerX,
        posY: centerY,
        posZ: centerZ,
        velX: Math.cos(theta) * sinPhi * speed,
        velY: cosPhi * speed + 3.2,
        velZ: Math.sin(theta) * sinPhi * speed,
        yaw: Math.random() * TAU,
        pitch: Math.random() * TAU,
        roll: Math.random() * TAU,
        yawSpeed: (Math.random() - 0.5) * 9,
        pitchSpeed: (Math.random() - 0.5) * 9,
        rollSpeed: (Math.random() - 0.5) * 9,
        scaleX: sparkSize,
        scaleY: sparkSize,
        scaleZ: sparkSize,
        color: sparkIdx % 3 === 0 ? accentColor : primaryColor,
        age: 0,
        life: CELEBRATION_SPARK_LIFE_SECONDS * (0.75 + Math.random() * 0.4),
      });
    }
    STA.sound.fireworkPop();
  }

  function beginCelebration(winningCash) {
    const game = STA.game;
    if (!game.cheatUsedInRun) {
      const effectiveMs = advanceEffectiveNowMs(Date.now());
      playLimits.blockedUntilMs = effectiveMs + WEEKLY_BLOCK_MS;
      playLimits.savedCash = 0;
      playLimits.lastWinCash = winningCash;
      playLimits.cashDirty = true;
      flushPlayLimits(effectiveMs);
    }

    if (document.pointerLockElement) document.exitPointerLock();
    game.heat = 0;
    game.unseenTime = 0;
    game.copCooldown = 0;
    STA.endPursuit();
    game.wasted = null;
    game.paused = false;
    game.camMode = CAMERA_MODE_CHASE;
    game.camDragging = false;
    game.camOrbit = 0;
    game.camEye = null;
    STA.setHelpOpen(false);
    if (game.car) {
      game.car.speed = 0;
      game.car.driveMode = 'N';
    }
    game.player.moving = false;
    STA.clearAllInput();

    const actor = STA.getActor();
    const confetti = [];
    for (let idx = 0; idx < CELEBRATION_CONFETTI_COUNT; idx++) {
      confetti.push(createConfettiParticle(actor, true));
    }
    game.celebration = {
      remaining: CELEBRATION_DURATION_SECONDS,
      elapsed: 0,
      cash: winningCash,
      nextFireworkAt: 0,
      baseYaw: game.camYaw,
      particles: confetti,
    };
    STA.sound.cue('win');
  }

  function updateCelebration(deltaSeconds) {
    const game = STA.game;
    const celebration = game.celebration;
    if (!celebration) return;
    celebration.elapsed += deltaSeconds;
    celebration.remaining -= deltaSeconds;
    const actor = STA.getActor();
    const actorGroundY = groundHeightAt(actor.posX, actor.posZ);

    if (celebration.elapsed >= celebration.nextFireworkAt) {
      spawnCelebrationFirework(celebration, actor);
      celebration.nextFireworkAt = celebration.elapsed + CELEBRATION_FIREWORK_INTERVAL_SECONDS;
    }

    const particles = celebration.particles;
    for (let idx = particles.length - 1; idx >= 0; idx--) {
      const particle = particles[idx];
      particle.age += deltaSeconds;
      if (particle.kind === 'spark') {
        if (particle.age >= particle.life) {
          particles[idx] = particles[particles.length - 1];
          particles.pop();
          continue;
        }
        particle.velY -= CELEBRATION_SPARK_GRAVITY * deltaSeconds;
        const drag = Math.exp(-deltaSeconds * 1.15);
        particle.velX *= drag;
        particle.velZ *= drag;
      } else {
        particle.velX += Math.sin(celebration.elapsed * 2.4 + idx) * 0.8 * deltaSeconds;
        particle.velZ += Math.cos(celebration.elapsed * 2.1 + idx) * 0.8 * deltaSeconds;
      }

      particle.posX += particle.velX * deltaSeconds;
      particle.posY += particle.velY * deltaSeconds;
      particle.posZ += particle.velZ * deltaSeconds;
      particle.yaw += particle.yawSpeed * deltaSeconds;
      particle.pitch += particle.pitchSpeed * deltaSeconds;
      particle.roll += particle.rollSpeed * deltaSeconds;

      if (particle.kind === 'confetti' && particle.posY < actorGroundY + 0.15) {
        particles[idx] = createConfettiParticle(actor, false);
      }
    }

    if (celebration.remaining <= 0) {
      game.celebration = null;
      enforcePlayLock();
    }
  }

  Object.assign(STA, {
    DAILY_PLAY_LIMIT_MINUTES,
    WIN_CASH_TARGET,
    WIN_CASH_TARGET_TEXT,
    WEEKLY_BLOCK_DAYS,
    CELEBRATION_ORBIT_SPEED,
    CELEBRATION_CAMERA_DISTANCE,
    CELEBRATION_CAMERA_LIFT,
    playLimits,
    formatCash,
    formatDailyCountdown,
    formatLongCountdown,
    formatUnlockDateTime,
    syncPlayLimitsFromStorage,
    flushPlayLimits,
    persistSavedCash,
    getRemainingDailySeconds,
    getPlayLockState,
    enforcePlayLock,
    recordActivePlayTime,
    initPlayLimits,
    beginCelebration,
    updateCelebration,
  });
}(window));
