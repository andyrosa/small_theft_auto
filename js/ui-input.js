(function (rootScope) {
  'use strict';

  const STA = rootScope.STA;
  const {
    byId, clamp, dist2D, angleDiff,
    MPH_DISPLAY_PER_MPS, WATER_Y, UNDERWATER_AIR_SECONDS,
    EXIT_MAX_SPEED, COLA_PRICE, MUFFLER_PRICE, ELECTRIC_MOTOR_PRICE,
    DAILY_PLAY_LIMIT_MINUTES, WEEKLY_BLOCK_DAYS,
    playLimits, formatCash, formatDailyCountdown, formatLongCountdown, formatUnlockDateTime,
    flushPlayLimits, getRemainingDailySeconds, getPlayLockState, initPlayLimits,
    sound, loadMutedState, handleSoundAction,
    PARAMOTOR_SAFE_EXIT_HEIGHT,
    game, cheats, playerLook, loadPlayerLook, savePlayerLook, input,
    getActiveRide, getActor, getMissionTarget,
    isHeld, applyStickDeadzone, mouseSteer, mouseThrottle,
    clearDriveMouse, syncMouseActor, clearTouchStick, endCameraDrag, clearAllInput, enableTouchUi,
    findAvailableInteraction, canBuyMuffler, buyMuffler, canBuyElectricMotor, buyElectricMotor, turnCheatOff, trackCheatKey, recordCheatTap,
    startDemo, resetGame, exitDemo, returnToDemo, updateSimulation,
    buildIslandMeshes, groundHeightAt,
    perf, viewState, isRearviewActive, initRenderer, renderFrame,
    CAMERA_MODE_CHASE, CAMERA_MODE_AERIAL, CAMERA_MODE_POV, CAMERA_MODE_DOWN, CAMERA_MODE_ORDER,
  } = STA;

  // Browsers do not let a web site read file:// songs, so a game opened from disk uses the Music Lab folder beside its own.
  const MUSIC_LAB_URL = rootScope.location.protocol === 'file:'
    ? new URL('../procedural-music-lab/index.html', document.baseURI).href
    : 'https://andyrosa.github.io/procedural-music-lab/';
  const MIDDOT = '\u00b7';
  const HEAT_STAR = '\u2605';
  const TOUCH_STEER_KNOB_PADDING_PX = 23;
  const STICK_LABELS = {
    foot: { up: 'Walk', down: 'Back', left: '<', right: '>' },
    car: { up: 'Gas', down: 'Brake', left: '<', right: '>' },
    paramotor: { up: 'Climb', down: 'Descend', left: '<', right: '>' },
    windsurf: { up: 'Mast Fwd', down: 'Mast Back', left: 'Sail', right: 'Sail' },
  };

  const layout = {
    canvasLeft: 0, canvasTop: 0, canvasWidth: 0, canvasHeight: 0,
    slotLeft: 0, slotTop: 0, slotWidth: 0, slotHeight: 0,
    pipLeft: 0, pipTop: 0, pipWidth: 0, pipHeight: 0,
  };

  let layoutCanvasEl = null;
  let slotEl = null;
  let pipEl = null;
  let topHudEl = null;

  function measureCanvas() {
    const rect = layoutCanvasEl.getBoundingClientRect();
    layout.canvasLeft = rect.left;
    layout.canvasTop = rect.top;
    layout.canvasWidth = rect.width;
    layout.canvasHeight = rect.height;
  }

  function measureSlot() {
    const rect = slotEl.getBoundingClientRect();
    layout.slotLeft = rect.left;
    layout.slotTop = rect.top;
    layout.slotWidth = rect.width;
    layout.slotHeight = rect.height;
  }

  function measurePip() {
    const rect = pipEl.getBoundingClientRect();
    layout.pipLeft = rect.left;
    layout.pipTop = rect.top;
    layout.pipWidth = rect.width;
    layout.pipHeight = rect.height;
  }

  // A landscape touch screen at least this wide has room for the mirror in the top row's middle, between
  // the info panel (about 330 px from the left edge) and the bar buttons (about 240 px from the right).
  const TOUCH_PIP_TOP_MIN_SCREEN_WIDTH = 780;

  // On a touch screen the screen's shape alone sets where the rear-view mirror goes, so buying something
  // or a button appearing never moves or removes it:
  // - portrait: below the top HUD at the left, whose bottom edge styles.css reads from --top-hud-bottom;
  // - landscape at least TOUCH_PIP_TOP_MIN_SCREEN_WIDTH wide ('pip-top'): in the middle of the top row;
  // - narrower landscape ('pip-off'): hidden, because below the HUD it would sit across the road ahead.
  function placeTouchPip() {
    document.body.style.setProperty('--top-hud-bottom', `${Math.ceil(topHudEl.getBoundingClientRect().bottom)}px`);
    const touch = document.body.classList.contains('touch');
    const landscape = rootScope.innerWidth > rootScope.innerHeight;
    const wide = rootScope.innerWidth >= TOUCH_PIP_TOP_MIN_SCREEN_WIDTH;
    pipEl.classList.toggle('pip-top', touch && landscape && wide);
    pipEl.classList.toggle('pip-off', touch && landscape && !wide);
  }

  function measureAll() {
    measureCanvas();
    measureSlot();
    placeTouchPip();
    measurePip();
  }

  function watchLayout(canvasEl, steerSlotEl, rearviewPipEl, hudEl) {
    layoutCanvasEl = canvasEl;
    slotEl = steerSlotEl;
    pipEl = rearviewPipEl;
    topHudEl = hudEl;
    measureAll();
    const observer = new ResizeObserver(measureAll);
    observer.observe(canvasEl);
    observer.observe(steerSlotEl);
    observer.observe(rearviewPipEl);
    observer.observe(hudEl);
    rootScope.addEventListener('resize', measureAll);
  }

  // Cached DOM mutators write only when state changes, preserving text selection
  // and avoiding per-frame style/attribute invalidation.
  let els = null;
  let helpOpen = false;
  const shownText = new Map();
  const shownHidden = new Map();
  const shownStyle = new Map();
  const shownClass = new Map();
  const shownAttr = new Map();

  function setHelpOpen(isOpen) {
    helpOpen = isOpen;
  }

  function isHudReady() {
    return els !== null;
  }

  function setText(element, text) {
    if (shownText.get(element) === text) return;
    shownText.set(element, text);
    element.textContent = text;
  }

  function setHidden(element, hidden) {
    if (shownHidden.get(element) === hidden) return;
    shownHidden.set(element, hidden);
    element.hidden = hidden;
  }

  function setTransform(element, transformValue) {
    if (shownStyle.get(element) === transformValue) return;
    shownStyle.set(element, transformValue);
    element.style.transform = transformValue;
  }

  function setClass(element, className, active) {
    let classes = shownClass.get(element);
    if (!classes) {
      classes = new Map();
      shownClass.set(element, classes);
    }
    if (classes.get(className) === active) return;
    classes.set(className, active);
    element.classList.toggle(className, active);
  }

  function setAttr(element, attrName, attrValue) {
    let attrs = shownAttr.get(element);
    if (!attrs) {
      attrs = new Map();
      shownAttr.set(element, attrs);
    }
    if (attrs.get(attrName) === attrValue) return;
    attrs.set(attrName, attrValue);
    element.setAttribute(attrName, attrValue);
  }

  function initHud() {
    els = {
      body: document.body,
      canvas: byId('view'),
      rearviewPip: byId('rearview-pip'),
      arrow: byId('arrow'),
      compassDial: byId('compass-dial'),
      compassWind: byId('compass-wind'),
      compassWindSpeed: byId('compass-wind-speed'),
      compassPts: Array.from(document.querySelectorAll('#compass-dial .compass-pt')),
      job: byId('job'),
      stats: byId('stats'),
      msg: byId('msg'),
      timeHelp: byId('time-help'),
      timeState: byId('time-state'),
      soundState: byId('sound-state'),
      volumeState: byId('volume-state'),
      demoBar: byId('demo-bar'),
      topControls: byId('top-controls'),
      btnGent: byId('btn-gent'),
      btnDame: byId('btn-dame'),
      btnSkinMilk: byId('btn-skin-milk'),
      btnSkinChoc: byId('btn-skin-choc'),
      help: byId('help'),
      btnTime: byId('btn-time'),
      btnMusicLab: byId('btn-music-lab'),
      btnSailLab: byId('btn-sail-lab'),
      btnHelp: byId('btn-help'),
      btnSkip: byId('btn-skip'),
      btnMuffler: byId('btn-muffler'),
      btnElectric: byId('btn-electric'),
      btnTough: byId('btn-tough'),
      btnCam: byId('btn-cam'),
      btnSound: byId('btn-sound'),
      btnLouder: byId('btn-louder'),
      btnPause: byId('btn-pause'),
      btnRestart: byId('btn-restart'),
      touchSteer: byId('touch-steer'),
      touchStickUp: byId('touch-stick-up'),
      touchStickDown: byId('touch-stick-down'),
      touchStickLeft: byId('touch-stick-left'),
      touchStickRight: byId('touch-stick-right'),
      touchSteerKnob: byId('touch-steer-knob'),
      touchRight: byId('touch-right'),
      btnInteract: byId('btn-interact'),
      btnHandbrake: byId('btn-handbrake'),
      btnSprint: byId('btn-sprint'),
      wasted: byId('wasted'),
      wastedDetail: byId('wasted-detail'),
      celebration: byId('celebration'),
      celebrationDetail: byId('celebration-detail'),
      lockPanel: byId('lock-panel'),
      lockTitle: byId('lock-title'),
      lockMessage: byId('lock-message'),
      lockDetail: byId('lock-detail'),
    };
  }

  function updateLockPanel(lockState) {
    const visible = !game.celebration && lockState !== null && lockState.kind !== 'checking';
    setHidden(els.lockPanel, !visible);
    if (!visible) return;
    if (lockState.kind === 'private') {
      setText(els.lockTitle, 'Private or Guest Mode Blocked');
      setText(els.lockMessage, 'Small Theft Auto requires a regular browser window to track daily play limits.');
      const reasonPrefix = lockState.reason ? `${lockState.reason} ` : '';
      setText(els.lockDetail, `${reasonPrefix}Open this page in a normal browser profile.`);
    } else if (lockState.kind === 'weekly') {
      const winCashPart = playLimits.lastWinCash > 0 ? ` (${formatCash(playLimits.lastWinCash)})` : '';
      setText(els.lockTitle, 'You Won!');
      setText(els.lockMessage, `Live play is locked for ${WEEKLY_BLOCK_DAYS} days after winning${winCashPart}.`);
      setText(els.lockDetail, `Unlocks ${formatUnlockDateTime(lockState.unlockMs)} (${formatLongCountdown(lockState.remainingMs)} left)`);
    } else if (lockState.kind === 'daily') {
      setText(els.lockTitle, 'Daily Limit Reached');
      setText(els.lockMessage, `You used all ${DAILY_PLAY_LIMIT_MINUTES} minutes of play for today.`);
      setText(els.lockDetail, `Unlocks ${formatUnlockDateTime(lockState.unlockMs)} (${formatLongCountdown(lockState.remainingMs)} left)`);
    }
  }

  function updatePageState(lockState) {
    const wasted = Boolean(game.wasted);
    const celebrating = Boolean(game.celebration);
    // Treat the initial async storage probe ('checking') as unlocked for layout
    // so #demo-bar stays visible from frame 0 without popping in 30 milliseconds into startup.
    const hardLocked = !celebrating && lockState !== null && lockState.kind !== 'checking';
    const touchChanged = els.body.classList.contains('touch') !== input.touch.enabled;
    setClass(els.body, 'demo', game.demo);
    setClass(els.body, 'touch', input.touch.enabled);
    if (touchChanged) measureAll();
    setClass(els.body, 'wasted', wasted);
    setClass(els.body, 'celebrating', celebrating);
    setClass(els.body, 'locked', hardLocked);
    setClass(els.rearviewPip, 'pip-hidden', !isRearviewActive());
    if (wasted) setText(els.wastedDetail, 'Game Over');
    setHidden(els.wasted, !wasted);
    if (celebrating) {
      const countdownSeconds = Math.max(1, Math.ceil(game.celebration.remaining));
      setText(
        els.celebrationDetail,
        `${formatCash(game.celebration.cash)} earned  /  ${WEEKLY_BLOCK_DAYS}-day break starts in ${countdownSeconds}s`,
      );
    }
    setHidden(els.celebration, !celebrating);
    updateLockPanel(lockState);
    setText(els.timeState, game.night ? 'day' : 'night');
    setText(els.soundState, sound.muted ? 'unmute' : 'mute');
    setText(els.volumeState, sound.muted ? 'unmute at 10%' : 'louder');
    setClass(els.btnHandbrake, 'active', isHeld('handbrake'));
    setClass(els.btnSprint, 'active', isHeld('sprint'));
    return hardLocked;
  }

  function messageText(activeRide, available) {
    if (game.celebration) return '';
    if (game.paused) return input.touch.enabled ? `Paused ${MIDDOT} Tap Resume` : `Paused ${MIDDOT} Esc to resume`;
    if (game.demo) return '';
    if (game.time < game.noteUntil) return game.note;
    if (input.touch.enabled) return '';
    if (activeRide) {
      if (activeRide.rideType === 'car') {
        return Math.abs(activeRide.speed) < EXIT_MAX_SPEED ? `E ${MIDDOT} Exit vehicle` : `E ${MIDDOT} Bail out`;
      }
      if (activeRide.rideType === 'windsurf') {
        return `Left/Right ${MIDDOT} Move sail ${MIDDOT} Up/Down ${MIDDOT} Tilt mast ${MIDDOT} Space ${MIDDOT} Neutral sail ${MIDDOT} E ${MIDDOT} Dismount`;
      }
      const clearance = activeRide.posY - Math.max(WATER_Y, groundHeightAt(activeRide.posX, activeRide.posZ));
      const exitWord = clearance <= PARAMOTOR_SAFE_EXIT_HEIGHT ? 'Exit powered paraglider' : 'Jump';
      return `Up/Down ${MIDDOT} Climb/Descend ${MIDDOT} Shift ${MIDDOT} Faster ${MIDDOT} Space ${MIDDOT} Slower ${MIDDOT} E ${MIDDOT} ${exitWord}`;
    }
    if (!available) return '';
    if (available.kind === 'cola') return `E ${MIDDOT} Buy Coca-Cola ($${COLA_PRICE})`;
    if (available.kind === 'windsurf') return `E ${MIDDOT} Ride windsurf`;
    if (available.kind === 'paramotor') return `E ${MIDDOT} Fly powered paraglider`;
    if (available.kind === 'copCar') return `E ${MIDDOT} Commandeer police car`;
    return `E ${MIDDOT} Enter vehicle`;
  }

  function updateJoystick(activeRide) {
    const keys = input.keys;
    const touch = input.touch;
    const wrecked = Boolean(activeRide && activeRide.rideType === 'car' && activeRide.kind === 'wreck');
    const steerHidden = game.demo || game.paused || Boolean(game.wasted) || Boolean(game.celebration) || wrecked;
    setHidden(els.touchSteer, steerHidden);
    if (steerHidden) {
      if (touch.steerPointerId !== null) clearTouchStick();
      return;
    }

    const rideKey = activeRide ? activeRide.rideType : 'foot';
    const labels = STICK_LABELS[rideKey];
    setText(els.touchStickUp, labels.up);
    setText(els.touchStickDown, labels.down);
    setText(els.touchStickLeft, labels.left);
    setText(els.touchStickRight, labels.right);
    setClass(els.touchSteer, 'stick-word-sides', rideKey === 'windsurf');

    const keyX = Number(keys.has('d') || keys.has('arrowright')) - Number(keys.has('a') || keys.has('arrowleft'));
    const keyY = Number(keys.has('s') || keys.has('arrowdown')) - Number(keys.has('w') || keys.has('arrowup'));
    const held = touch.steerPointerId !== null;
    let joyX = held ? touch.stickX : (keyX || mouseSteer());
    let joyY = held ? touch.stickY : (keyY || -mouseThrottle());
    const joyMag = Math.hypot(joyX, joyY);
    if (joyMag > 1) {
      joyX /= joyMag;
      joyY /= joyMag;
    }
    const maxTravel = Math.max(0, Math.min(layout.slotWidth, layout.slotHeight) / 2 - TOUCH_STEER_KNOB_PADDING_PX);
    setTransform(els.touchSteerKnob, `translate(${(joyX * maxTravel).toFixed(1)}px, ${(joyY * maxTravel).toFixed(1)}px)`);
    setClass(els.touchSteer, 'active', held || joyX !== 0 || joyY !== 0);
  }

  function updateTouchHud(activeRide, available) {
    const celebrating = Boolean(game.celebration);
    const controlsHidden = game.demo || game.paused || Boolean(game.wasted) || celebrating;
    const ridingWindsurf = Boolean(activeRide && activeRide.rideType === 'windsurf');
    const ridingParamotor = Boolean(activeRide && activeRide.rideType === 'paramotor');
    const inCar = Boolean(activeRide && activeRide.rideType === 'car');
    const wrecked = Boolean(inCar && activeRide.kind === 'wreck');
    const handbrakeHidden = !activeRide || wrecked;
    const sprintHidden = inCar || ridingWindsurf;

    setText(els.btnCam, CAMERA_MODE_LABELS[nextCameraMode()]);
    setHidden(els.btnCam, game.demo || celebrating);
    setText(els.btnPause, game.paused ? 'Resume' : 'Pause');
    setHidden(els.btnPause, game.demo || celebrating);
    // Restart waits in the pause menu, so a stray tap during play cannot end the run.
    setHidden(els.btnRestart, game.demo || celebrating || !game.paused);
    setHidden(els.touchRight, controlsHidden);
    setText(els.btnHandbrake, ridingParamotor ? 'Slower' : ridingWindsurf ? 'Neutral Sail' : 'Handbrake');
    setHidden(els.btnHandbrake, handbrakeHidden);
    if (handbrakeHidden) input.touch.holds.handbrake.clear();
    setText(els.btnSprint, ridingParamotor ? 'Faster' : 'Sprint');
    setHidden(els.btnSprint, sprintHidden);
    if (sprintHidden) input.touch.holds.sprint.clear();

    const interactLabel = ridingParamotor ? 'Exit'
      : ridingWindsurf ? 'Dismount'
      : inCar ? 'Exit Car'
      : !available ? 'Enter'
      : available.kind === 'cola' ? `Buy Coke $${COLA_PRICE}`
      : available.kind === 'windsurf' ? 'Ride'
      : available.kind === 'paramotor' ? 'Fly'
      : available.kind === 'copCar' ? 'Commandeer'
      : 'Enter';
    setText(els.btnInteract, interactLabel);
    setHidden(els.btnInteract, !(activeRide || available));
  }

  const COMPASS_RADIUS_PX = 15;
  const COMPASS_WORLD_ANGLES = [Math.PI / 2, 0, -Math.PI / 2, Math.PI];

  // The sound buttons sit in the Demo-mode bar beside Play and the look buttons while that bar shows;
  // whenever it is hidden (live play, pause, celebration, play-limit lock) they return to the top-right bar before Help.
  function placeSoundButtons(parentEl) {
    if (els.btnSound.parentNode === parentEl) return;
    const beforeEl = parentEl === els.topControls ? els.btnHelp : null;
    parentEl.insertBefore(els.btnSkip, beforeEl);
    parentEl.insertBefore(els.btnSound, beforeEl);
    parentEl.insertBefore(els.btnLouder, beforeEl);
  }

  function updateHud() {
    leaveDownViewOffParamotor();
    const nowMs = Date.now();
    const lockState = getPlayLockState(nowMs);
    const hardLocked = updatePageState(lockState);
    const celebrating = Boolean(game.celebration);
    const activeRide = getActiveRide();
    const ridingWindsurf = Boolean(activeRide && activeRide.rideType === 'windsurf');
    const ridingParamotor = Boolean(activeRide && activeRide.rideType === 'paramotor');

    // #info is hidden by CSS during Demo mode and celebration; skip updating its children then.
    if (!game.demo && !celebrating) {
      const actor = getActor();
      const target = getMissionTarget();
      const bearing = -angleDiff(viewState.camAngle, Math.atan2(target.posX - actor.posX, target.posZ - actor.posZ));
      setTransform(els.arrow, `rotate(${bearing.toFixed(3)}rad)`);

      for (let ptIdx = 0; ptIdx < els.compassPts.length; ptIdx++) {
        const screenAngle = -angleDiff(viewState.camAngle, COMPASS_WORLD_ANGLES[ptIdx]);
        const offsetX = Math.sin(screenAngle) * COMPASS_RADIUS_PX;
        const offsetY = -Math.cos(screenAngle) * COMPASS_RADIUS_PX;
        setTransform(els.compassPts[ptIdx], `translate(-50%, -50%) translate(${offsetX.toFixed(1)}px, ${offsetY.toFixed(1)}px)`);
      }

      setHidden(els.compassWind, !ridingWindsurf);
      setHidden(els.compassWindSpeed, !ridingWindsurf);
      if (ridingWindsurf) {
        const windScreenAngle = -angleDiff(viewState.camAngle, game.windFromAngle + Math.PI);
        setTransform(els.compassWind, `translate(-50%, -50%) rotate(${windScreenAngle.toFixed(3)}rad)`);
        setText(els.compassWindSpeed, `${Math.round(game.windSpeedMph)} mph`);
      }

      const mission = game.mission;
      const stageDetail = game.stage < 0
        ? 'Drive to gold pickup'
        : `Checkpoint ${game.stage + 1}/${mission.stops.length} ${MIDDOT} ${Math.ceil(game.timer)}s`;
      setText(els.job, `${mission.name} ${MIDDOT} ${stageDetail}`);

      // The stats line shows only what changes play moment to moment, so it fits on one line on a phone;
      // the frame rate and load are for Test Mode. In flight the altitude takes the place of the distance
      // to the target, because two meter readings side by side are hard to tell apart.
      const cashText = formatCash(game.cash);
      const timeText = formatDailyCountdown(getRemainingDailySeconds(nowMs));
      const speedText = activeRide
        ? `${Math.round(Math.abs(activeRide.speed) * MPH_DISPLAY_PER_MPS)} mph`
        : 'On foot';
      const placeText = ridingParamotor
        ? `Alt ${Math.round(Math.max(0, activeRide.posY))} m`
        : `${Math.round(dist2D(actor, target))} m`;
      const airText = !activeRide && game.submergedTime > 0
        ? `  /  Air ${Math.ceil(Math.max(0, UNDERWATER_AIR_SECONDS - game.submergedTime))}s`
        : '';
      const starsText = game.heat ? `  /  ${HEAT_STAR.repeat(game.heat)}` : '';
      const perfText = cheats.noCrash ? `  /  ${perf.displayFps} fps  /  ${perf.displayLoad}%` : '';
      setText(
        els.stats,
        `${cashText}  /  ${timeText}  /  ${speedText}  /  ${placeText}${perfText}${airText}${starsText}`,
      );
    }

    const available = activeRide || game.demo ? null : findAvailableInteraction();
    const prompt = messageText(activeRide, available);
    setHidden(els.msg, !prompt);
    setText(els.msg, prompt);

    const showDemoControls = game.demo && !game.paused && !celebrating && !hardLocked;
    setHidden(els.demoBar, !showDemoControls);
    placeSoundButtons(showDemoControls ? els.demoBar : els.topControls);

    const isGent = playerLook.gender === 'gent';
    const isMilk = playerLook.skin === 'milk';
    setClass(els.btnGent, 'active', isGent);
    setClass(els.btnDame, 'active', !isGent);
    setClass(els.btnSkinMilk, 'active', isMilk);
    setClass(els.btnSkinChoc, 'active', !isMilk);
    setAttr(els.btnGent, 'aria-pressed', isGent ? 'true' : 'false');
    setAttr(els.btnDame, 'aria-pressed', isGent ? 'false' : 'true');
    setAttr(els.btnSkinMilk, 'aria-pressed', isMilk ? 'true' : 'false');
    setAttr(els.btnSkinChoc, 'aria-pressed', isMilk ? 'false' : 'true');

    // A phone has little room, so during live play on a touch screen the top bar keeps only Pause and the
    // buttons that act on the current ride (Next Song, Muffler, Upgrade to Electric); pausing shows the rest.
    const touchPlayBar = input.touch.enabled && !game.demo && !game.paused && !game.wasted && !celebrating;

    setText(els.btnTime, game.night ? 'Day' : 'Night');
    setHidden(els.btnTime, (!cheats.noCrash && !game.demo) || celebrating || touchPlayBar);
    setHidden(els.btnMusicLab, !cheats.noCrash || celebrating || touchPlayBar);
    setHidden(els.btnSailLab, !cheats.noCrash || celebrating || touchPlayBar);
    setHidden(els.timeHelp, !cheats.noCrash);

    const soundLabel = game.demo && !sound.isRunning() && !sound.muted ? 'Sound' : sound.muted ? 'Unmute' : 'Mute';
    setText(els.btnSound, soundLabel);
    setHidden(els.btnSound, touchPlayBar);
    // A touch screen has no Shift+M, so touch players get the same action as a button.
    setHidden(els.btnLouder, !input.touch.enabled || touchPlayBar);

    const inRunningCar = Boolean(game.car && game.car.kind !== 'wreck');
    const skipVisible = !game.paused && !game.wasted && !celebrating && inRunningCar && Boolean(rootScope.AudioEngine) && (!game.demo || sound.isReady());
    setHidden(els.btnSkip, !skipVisible);
    setText(els.btnMuffler, `Muffler $${MUFFLER_PRICE}`);
    setHidden(els.btnMuffler, !canBuyMuffler());
    setText(els.btnElectric, `Upgrade to Electric $${ELECTRIC_MOTOR_PRICE}`);
    setHidden(els.btnElectric, !canBuyElectricMotor());

    const showHelp = !game.demo && !celebrating && !input.touch.enabled && (helpOpen || game.paused);
    setHidden(els.help, !showHelp);
    setHidden(els.btnHelp, game.demo || celebrating || input.touch.enabled);
    setAttr(els.btnHelp, 'aria-expanded', showHelp ? 'true' : 'false');
    setHidden(els.btnTough, !cheats.noCrash || celebrating || touchPlayBar);

    updateJoystick(activeRide);
    if (input.touch.enabled) updateTouchHud(activeRide, available);
  }

  // Keyboard, mouse, pointer-lock, and touch input wiring.
  const TRACKED_KEYS = new Set([
    'w', 'a', 's', 'd',
    'arrowup', 'arrowdown', 'arrowleft', 'arrowright',
    ' ', 'shift', 'e', 'escape', 'r', 'c', 'm', 'n', 'h', 'l',
  ]);
  const STEER_KEYS = new Set(['a', 'd', 'arrowleft', 'arrowright']);
  const THROTTLE_KEYS = new Set(['w', 's', 'arrowup', 'arrowdown']);
  const CAMERA_ORBIT_SCALE = 0.008;
  const MAX_POINTER_DELTA = 120;
  const TOUCH_STEER_DEADZONE = 0.08;
  const TOUCH_THROTTLE_DEADZONE = 0.16;
  const MOUSE_STEER_FULL_LOCK_FRACTION = 0.6;
  const MOUSE_THROTTLE_FULL_FRACTION = 0.45;
  const MOUSE_RIGHT_BUTTON = 2;
  const MOUSE_MIDDLE_BUTTONS_BIT = 4;

  let inputCanvasEl = null;

  // The view button names the mode that a press switches to.
  const CAMERA_MODE_LABELS = {
    [CAMERA_MODE_CHASE]: 'Chase',
    [CAMERA_MODE_AERIAL]: 'Aerial',
    [CAMERA_MODE_POV]: 'POV',
    [CAMERA_MODE_DOWN]: 'Down',
  };

  function isFlyingParamotor() {
    const activeRide = getActiveRide();
    return Boolean(activeRide && activeRide.rideType === 'paramotor');
  }

  // The down view (looking at the ground below the pilot) is offered only while flying the powered paraglider.
  function nextCameraMode() {
    const modeIdx = CAMERA_MODE_ORDER.indexOf(game.camMode);
    if (modeIdx < 0) throw new Error(`Unknown camera mode: ${game.camMode}`);
    const nextMode = CAMERA_MODE_ORDER[(modeIdx + 1) % CAMERA_MODE_ORDER.length];
    if (nextMode === CAMERA_MODE_DOWN && !isFlyingParamotor()) {
      return CAMERA_MODE_ORDER[(modeIdx + 2) % CAMERA_MODE_ORDER.length];
    }
    return nextMode;
  }

  // Leaving the paraglider while in the down view returns to the chase view.
  function leaveDownViewOffParamotor() {
    if (game.camMode === CAMERA_MODE_DOWN && !isFlyingParamotor()) {
      game.camMode = CAMERA_MODE_CHASE;
      game.camEye = null;
    }
  }

  function cycleCameraMode() {
    game.camMode = nextCameraMode();
    game.camEye = null;
  }

  function togglePause() {
    game.paused = !game.paused;
    clearAllInput();
  }

  function toggleDayNight() {
    game.night = !game.night;
  }

  function onDemoKey(keyEvent) {
    keyEvent.preventDefault();
    const keyName = keyEvent.key.toLowerCase();
    if (keyName !== 'm' && keyName !== 'n' && keyName !== 'l') {
      exitDemo();
      return;
    }
    if (keyEvent.repeat) return;
    if (keyName === 'l') {
      toggleDayNight();
    } else if (keyName === 'n') {
      sound.nextSong();
    } else {
      handleSoundAction(keyEvent.shiftKey);
    }
  }

  function onGameKey(keyEvent) {
    const keyName = keyEvent.key.toLowerCase();
    if (!TRACKED_KEYS.has(keyName) || keyEvent.ctrlKey || keyEvent.metaKey || keyEvent.altKey) return;
    keyEvent.preventDefault();

    if (!keyEvent.repeat && !sound.muted && keyName !== 'm') sound.activate();
    if (game.celebration) {
      if (keyName === 'm' && !keyEvent.repeat) {
        handleSoundAction(keyEvent.shiftKey);
      }
      if (keyName === 'l' && !keyEvent.repeat && cheats.noCrash) toggleDayNight();
      return;
    }
    if (keyName === 'escape' && !keyEvent.repeat) {
      if (!game.paused && helpOpen) helpOpen = false;
      else togglePause();
    } else if (keyName === 'm' && !keyEvent.repeat) {
      handleSoundAction(keyEvent.shiftKey);
    } else if (keyName === 'l' && !keyEvent.repeat && cheats.noCrash) {
      toggleDayNight();
    } else if (keyName === 'h' && !keyEvent.repeat) {
      helpOpen = !helpOpen;
    } else if (keyName === 'r' && !keyEvent.repeat) {
      helpOpen = false;
      returnToDemo();
      return;
    }
    if (keyName === 'c' && !keyEvent.repeat) cycleCameraMode();
    if (keyName === 'n' && !keyEvent.repeat && !game.paused) sound.nextSong();

    if (!game.paused) {
      input.keys.add(keyName);
      if (STEER_KEYS.has(keyName) || THROTTLE_KEYS.has(keyName)) {
        Object.assign(input.mouse, { steer: 0, steerActive: false, throttle: 0, throttleActive: false });
      }
      if (keyName === 'e' && !keyEvent.repeat) game.interactQueued = true;
    }
  }

  function onKeyDown(keyEvent) {
    if (trackCheatKey(keyEvent)) return;
    if (game.demo) onDemoKey(keyEvent);
    else onGameKey(keyEvent);
  }

  function capturePointerSafely(element, pointerId) {
    try {
      element.setPointerCapture(pointerId);
    } catch {
      // Window-level pointer listeners still track and release the pointer.
    }
  }

  function beginCameraDrag(pointerEvent) {
    pointerEvent.preventDefault();
    Object.assign(input.cameraDrag, {
      pointerId: pointerEvent.pointerId,
      pointerType: pointerEvent.pointerType,
      lastX: pointerEvent.clientX,
    });
    game.camDragging = true;
    capturePointerSafely(inputCanvasEl, pointerEvent.pointerId);
  }

  function onCanvasPointerDown(pointerEvent) {
    const dragFree = input.cameraDrag.pointerId === null;
    if (game.demo || game.celebration) return;
    if (game.paused) {
      const dragButton = pointerEvent.pointerType === 'mouse'
        ? pointerEvent.button <= MOUSE_RIGHT_BUTTON
        : pointerEvent.pointerType === 'touch';
      if (dragFree && dragButton) beginCameraDrag(pointerEvent);
      return;
    }
    if (pointerEvent.pointerType === 'mouse') {
      if (pointerEvent.button === 0) {
        pointerEvent.preventDefault();
        cycleCameraMode();
      } else if (pointerEvent.button === MOUSE_RIGHT_BUTTON) {
        pointerEvent.preventDefault();
        syncMouseActor();
        input.mouse.buttons = pointerEvent.buttons & 2;
      } else if (pointerEvent.button === 1 && dragFree) {
        beginCameraDrag(pointerEvent);
      }
      return;
    }
    if (pointerEvent.pointerType === 'touch' && dragFree) beginCameraDrag(pointerEvent);
  }

  function orbitCamera(deltaX) {
    input.mouse.steer = 0;
    input.mouse.throttle = 0;
    game.camOrbit -= deltaX * CAMERA_ORBIT_SCALE;
    game.camEye = null;
  }

  function onCameraDragMove(pointerEvent) {
    const rawDeltaX = document.pointerLockElement === inputCanvasEl
      ? (pointerEvent.movementX || 0)
      : (pointerEvent.clientX - input.cameraDrag.lastX);
    input.cameraDrag.lastX = pointerEvent.clientX;
    orbitCamera(clamp(rawDeltaX, -MAX_POINTER_DELTA, MAX_POINTER_DELTA));
  }

  function applyTouchStick(clientX, clientY) {
    const touch = input.touch;
    const maxRadius = Math.max(1, Math.min(layout.slotWidth, layout.slotHeight) / 2 - TOUCH_STEER_KNOB_PADDING_PX);
    let offsetX = clientX - (layout.slotLeft + layout.slotWidth / 2);
    let offsetY = clientY - (layout.slotTop + layout.slotHeight / 2);
    const dist = Math.hypot(offsetX, offsetY);
    if (dist > maxRadius) {
      const scale = maxRadius / dist;
      offsetX *= scale;
      offsetY *= scale;
    }
    touch.stickX = offsetX / maxRadius;
    touch.stickY = offsetY / maxRadius;
    touch.steer = applyStickDeadzone(touch.stickX, TOUCH_STEER_DEADZONE);
    const throttle = applyStickDeadzone(-touch.stickY, TOUCH_THROTTLE_DEADZONE);
    touch.gas = throttle > 0;
    touch.brake = throttle < 0;
  }

  function onStickPointerDown(pointerEvent) {
    if (game.paused || game.demo || game.celebration) return;
    pointerEvent.preventDefault();
    pointerEvent.stopPropagation();
    enableTouchUi();
    measureSlot();
    input.touch.steerPointerId = pointerEvent.pointerId;
    applyTouchStick(pointerEvent.clientX, pointerEvent.clientY);
    capturePointerSafely(pointerEvent.currentTarget, pointerEvent.pointerId);
  }

  function onMouseDriveMove(pointerEvent) {
    if (game.paused || game.demo || game.celebration) return;
    syncMouseActor();
    const deltaX = clamp(pointerEvent.movementX || 0, -MAX_POINTER_DELTA, MAX_POINTER_DELTA);
    const deltaY = clamp(pointerEvent.movementY || 0, -MAX_POINTER_DELTA, MAX_POINTER_DELTA);
    if (game.camDragging || (pointerEvent.buttons & MOUSE_MIDDLE_BUTTONS_BIT)) {
      orbitCamera(deltaX);
      return;
    }
    const mouse = input.mouse;
    if ((pointerEvent.movementX || 0) !== 0 || (pointerEvent.movementY || 0) !== 0) {
      mouse.steerActive = true;
      mouse.throttleActive = true;
    }
    const steerSpan = layout.canvasWidth / 2 * MOUSE_STEER_FULL_LOCK_FRACTION;
    const throttleSpan = layout.canvasHeight / 2 * MOUSE_THROTTLE_FULL_FRACTION;
    if (document.pointerLockElement === inputCanvasEl) {
      mouse.steer = clamp(mouse.steer + deltaX / steerSpan, -1, 1);
      mouse.throttle = clamp(mouse.throttle - deltaY / throttleSpan, -1, 1);
    } else {
      const offsetX = pointerEvent.clientX - (layout.canvasLeft + layout.canvasWidth / 2);
      const offsetY = (layout.canvasTop + layout.canvasHeight / 2) - pointerEvent.clientY;
      mouse.steer = clamp(offsetX / steerSpan, -1, 1);
      mouse.throttle = clamp(offsetY / throttleSpan, -1, 1);
    }
  }

  function onPointerMove(pointerEvent) {
    if (pointerEvent.pointerId === input.cameraDrag.pointerId) {
      onCameraDragMove(pointerEvent);
    } else if (pointerEvent.pointerId === input.touch.steerPointerId) {
      applyTouchStick(pointerEvent.clientX, pointerEvent.clientY);
    } else if (pointerEvent.pointerType === 'mouse') {
      onMouseDriveMove(pointerEvent);
    }
  }

  function releasePointer(pointerId) {
    if (pointerId === input.cameraDrag.pointerId) endCameraDrag();
    if (pointerId === input.touch.steerPointerId) clearTouchStick();
    input.touch.holds.handbrake.delete(pointerId);
    input.touch.holds.sprint.delete(pointerId);
  }

  function onPointerUp(pointerEvent) {
    if (pointerEvent.pointerType === 'mouse') input.mouse.buttons &= pointerEvent.buttons;
    releasePointer(pointerEvent.pointerId);
  }

  function bindTouchHold(holdName, buttonEl) {
    buttonEl.addEventListener('pointerdown', pointerEvent => {
      if (game.paused || game.demo || game.celebration) return;
      pointerEvent.preventDefault();
      pointerEvent.stopPropagation();
      enableTouchUi();
      input.touch.holds[holdName].add(pointerEvent.pointerId);
      capturePointerSafely(buttonEl, pointerEvent.pointerId);
    });
  }

  function installInput(canvasEl) {
    inputCanvasEl = canvasEl;
    rootScope.addEventListener('keydown', onKeyDown);
    rootScope.addEventListener('keyup', keyEvent => input.keys.delete(keyEvent.key.toLowerCase()));

    for (const eventName of ['blur', 'pagehide']) {
      rootScope.addEventListener(eventName, () => {
        flushPlayLimits(Date.now());
        clearAllInput();
        sound.update();
      });
    }
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        flushPlayLimits(Date.now());
        clearAllInput();
      } else {
        sound.restoreAfterHidden();
        STA.checkForUpdate(true);
      }
      sound.update();
    });
    rootScope.addEventListener('pointerdown', pointerEvent => {
      if (pointerEvent.pointerType === 'touch') enableTouchUi();
      if (!sound.muted) sound.activate();
    });
    rootScope.addEventListener('touchend', touchEvent => {
      if (touchEvent.target && touchEvent.target.closest && touchEvent.target.closest('#btn-sound')) return;
      if (!sound.muted && sound.needsUserGesture()) sound.activate();
    }, { passive: true });
    rootScope.addEventListener('pointermove', onPointerMove);
    rootScope.addEventListener('pointerup', onPointerUp);
    rootScope.addEventListener('pointercancel', pointerEvent => releasePointer(pointerEvent.pointerId));

    const touchSteer = byId('touch-steer');
    const contextElements = [
      inputCanvasEl, byId('demo-bar'),
      byId('btn-time'), byId('btn-music-lab'), byId('btn-sail-lab'), byId('btn-sound'), byId('btn-louder'),
      byId('btn-muffler'), byId('btn-electric'), byId('btn-skip'), byId('btn-help'), byId('btn-tough'),
      byId('touch-bar'), touchSteer, byId('touch-right'),
    ];
    for (let idx = 0; idx < contextElements.length; idx++) {
      contextElements[idx].addEventListener('contextmenu', ctxEvent => ctxEvent.preventDefault());
    }

    inputCanvasEl.addEventListener('auxclick', mouseEvent => {
      if (mouseEvent.button === 1) mouseEvent.preventDefault();
    });
    inputCanvasEl.addEventListener('pointerdown', onCanvasPointerDown);
    inputCanvasEl.addEventListener('dblclick', () => {
      if (input.touch.enabled || game.paused || game.demo || game.celebration || document.pointerLockElement === inputCanvasEl) {
        return;
      }
      try {
        const lockPromise = inputCanvasEl.requestPointerLock && inputCanvasEl.requestPointerLock();
        if (lockPromise && typeof lockPromise.catch === 'function') lockPromise.catch(() => {});
      } catch {
        // Uncaptured pointer input continues working if pointer lock is unavailable.
      }
    });
    document.addEventListener('pointerlockchange', () => {
      if (document.pointerLockElement !== inputCanvasEl) {
        clearDriveMouse();
        endCameraDrag();
      }
    });
    touchSteer.addEventListener('pointerdown', onStickPointerDown);

    const btnHandbrake = byId('btn-handbrake');
    const btnSprint = byId('btn-sprint');
    bindTouchHold('handbrake', btnHandbrake);
    bindTouchHold('sprint', btnSprint);
    for (const captureEl of [inputCanvasEl, touchSteer, btnHandbrake, btnSprint]) {
      captureEl.addEventListener('lostpointercapture', pointerEvent => releasePointer(pointerEvent.pointerId));
    }

    const infoPanel = byId('info');
    infoPanel.addEventListener('pointerdown', pointerEvent => {
      if (pointerEvent.pointerType === 'touch') enableTouchUi();
      pointerEvent.stopPropagation();
    });
    infoPanel.addEventListener('click', () => {
      if (!game.demo) recordCheatTap();
    });

    const btnPlay = byId('btn-play');
    btnPlay.addEventListener('pointerdown', pointerEvent => {
      if (pointerEvent.pointerType === 'touch') enableTouchUi();
      pointerEvent.stopPropagation();
    });
    btnPlay.addEventListener('click', () => {
      if (game.demo) exitDemo();
    });

    const tapButtons = {
      'btn-gent': () => { playerLook.gender = 'gent'; savePlayerLook(); },
      'btn-dame': () => { playerLook.gender = 'dame'; savePlayerLook(); },
      'btn-skin-milk': () => { playerLook.skin = 'milk'; savePlayerLook(); },
      'btn-skin-choc': () => { playerLook.skin = 'chocolate'; savePlayerLook(); },
      'btn-time': () => { if ((cheats.noCrash || game.demo) && !game.celebration) toggleDayNight(); },
      'btn-music-lab': () => {
        if (cheats.noCrash && !game.celebration) {
          const labUrl = new URL(MUSIC_LAB_URL);
          labUrl.searchParams.set('catalog', new URL('songs/catalog.js', document.baseURI).href);
          rootScope.open(labUrl.href, '_blank', 'noopener');
        }
      },
      'btn-sail-lab': () => {
        if (cheats.noCrash && !game.celebration) {
          rootScope.open('sail-lab/index.html', '_blank', 'noopener');
        }
      },
      'btn-muffler': () => buyMuffler(),
      'btn-electric': () => buyElectricMotor(),
      'btn-skip': () => { if (!game.paused && !game.wasted && !game.celebration) sound.nextSong(); },
      'btn-help': () => { if (!game.demo && !game.celebration) helpOpen = !helpOpen; },
      'btn-tough': () => turnCheatOff(),
      'btn-interact': () => { if (!game.paused && !game.demo && !game.celebration) game.interactQueued = true; },
      'btn-cam': () => { if (!game.demo && !game.celebration) cycleCameraMode(); },
      'btn-sound': clickEvent => handleSoundAction(clickEvent.shiftKey),
      'btn-louder': () => handleSoundAction(true),
      'btn-pause': () => { if (!game.demo && !game.celebration) togglePause(); },
      'btn-restart': () => { if (!game.demo && !game.celebration) returnToDemo(); },
    };
    for (const [buttonId, onClick] of Object.entries(tapButtons)) {
      const buttonEl = byId(buttonId);
      buttonEl.addEventListener('pointerdown', pointerEvent => {
        if (pointerEvent.pointerType === 'touch') enableTouchUi();
        pointerEvent.stopPropagation();
      });
      buttonEl.addEventListener('click', onClick);
    }

    if (rootScope.matchMedia && rootScope.matchMedia('(pointer: coarse)').matches) {
      enableTouchUi();
    }
  }

  // Main animation frame loop and application bootstrap.
  const MAX_FRAME_SECONDS = 0.05;
  const PHYSICS_STEPS_PER_SECOND = 70;
  const FIRST_FRAME_SECONDS = 0.016;

  function showError(messageTextValue) {
    const errorEl = byId('error');
    errorEl.hidden = false;
    errorEl.textContent = messageTextValue;
    document.body.dataset.game = 'error';
  }

  let lastFrameMs = 0;

  function frame(nowMs) {
    const workStartMs = performance.now();
    const rawDt = (nowMs - lastFrameMs) / 1000;
    const clampedDt = clamp(rawDt, 0, MAX_FRAME_SECONDS);
    lastFrameMs = nowMs;
    if (!game.paused) {
      const stepCount = Math.max(1, Math.ceil(clampedDt * PHYSICS_STEPS_PER_SECOND));
      const subStepDt = clampedDt / stepCount;
      for (let stepIdx = 0; stepIdx < stepCount; stepIdx++) {
        updateSimulation(subStepDt);
      }
    }
    renderFrame(clampedDt);
    updateHud();
    sound.update();
    perf.tick(rawDt, (performance.now() - workStartMs) / 1000);
    requestAnimationFrame(frame);
  }

  Object.assign(STA, {
    layout,
    setHelpOpen,
    isHudReady,
    updateHud,
  });

  if (rootScope.AudioEngine && typeof rootScope.AudioEngine.applyCatalogPlayPercents === 'function') {
    rootScope.AudioEngine.applyCatalogPlayPercents(rootScope.MUSIC_LAB_CATALOG);
  }

  const canvasEl = byId('view');
  canvasEl.addEventListener('webglcontextlost', contextEvent => {
    contextEvent.preventDefault();
    showError('WebGL context lost. Reload to restart.');
  });

  try {
    watchLayout(canvasEl, byId('touch-steer-slot'), byId('rearview-pip'), byId('top-hud'));
    initRenderer(canvasEl, buildIslandMeshes());
    initHud();
    installInput(canvasEl);
    loadPlayerLook();
    loadMutedState();
    initPlayLimits();
    resetGame();
    startDemo();
    renderFrame(FIRST_FRAME_SECONDS);
    updateHud();
    document.body.dataset.game = 'ready';
    lastFrameMs = performance.now();
    requestAnimationFrame(frame);
  } catch (startupError) {
    showError(startupError.message);
  }
}(window));
