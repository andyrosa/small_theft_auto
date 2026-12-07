'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const DEFAULT_REPO_ROOT = path.resolve(__dirname, '..');
const repoArg = process.argv.find(arg => arg.startsWith('--repo='));
const REPO_ROOT = repoArg ? repoArg.slice('--repo='.length) : DEFAULT_REPO_ROOT;
const CONFIG_PATH = path.join(REPO_ROOT, 'js', 'config.js');
const SIMULATION_PATH = path.join(REPO_ROOT, 'js', 'simulation.js');

const STEP_SECONDS = 0.05;
const OPEN_WATER_X = 380;
const OPEN_WATER_Z = -400;
const EPSILON = 1e-6;
const ANGLE_EPSILON = 1e-5;
const DEG_TO_RAD = Math.PI / 180;
const HEADING_STEP_DEG = 30;
const FULL_CIRCLE_DEG = 360;
const START_SPEEDS_MPH = [0, 5];
const MAST_STATES = [
  { label: 'fw', forwardInput: 1 },
  { label: 'up', forwardInput: 0 },
  { label: 'bk', forwardInput: -1 },
];

function loadSimulationContext() {
  const noop = () => {};
  const sandboxWindow = {
    STA: {},
    localStorage: {
      getItem: () => null,
      setItem: noop,
      removeItem: noop,
    },
    document: {
      getElementById: () => null,
    },
    performance: {
      now: () => 0,
    },
  };
  sandboxWindow.window = sandboxWindow;
  const context = vm.createContext(sandboxWindow);

  const configSource = fs.readFileSync(CONFIG_PATH, 'utf8');
  vm.runInContext(configSource, context, { filename: CONFIG_PATH });

  Object.assign(sandboxWindow.STA, {
    sandHeightAt: () => -5,
    isletHeightAt: () => null,
    coastDistanceOut: () => 200,
    groundHeightAt: () => -5,
    lampSpots: [],
    clouds: [],
    buildClouds: noop,
    isSolid: () => false,
    isPlayerSolid: () => false,
    createPointGrid: () => ({ clear: noop, insert: noop, query: noop }),
    sound: {
      playSfx: noop,
      stopEngine: noop,
      setRadioSong: noop,
    },
    WIN_CASH_TARGET: 1000,
    playLimits: {},
    syncPlayLimitsFromStorage: noop,
    flushPlayLimits: noop,
    persistSavedCash: noop,
    getPlayLockState: () => ({ locked: false }),
    recordActivePlayTime: noop,
    beginCelebration: noop,
    updateCelebration: noop,
  });

  const simSource = fs.readFileSync(SIMULATION_PATH, 'utf8');
  const exportMarker = '  Object.assign(STA, {';
  const injectedExports = [
    '  Object.assign(STA, {',
    '    updateWindsurf,',
    '    TESTMODE_WIND_MPH,',
    '    TESTMODE_WIND_FROM_SOUTH,',
    '    WINDSURF_MAX_SAIL_TRIM,',
    '    WINDSURF_PLAYER_CLEAR_TRIM,',
    '    WINDSURF_MAST_TILT_MAX,',
    '    WINDSURF_WATER_DRAG,',
    '    WINDSURF_LINEAR_DRAG,',
    '    WINDSURF_FIN_QUAD_DRAG,',
    '    WINDSURF_FIN_LINEAR_DRAG,',
  ].join('\n');
  if (!simSource.includes(exportMarker)) {
    throw new Error('Could not locate STA export block in simulation.js');
  }
  const instrumentedSource = simSource.replace(exportMarker, injectedExports);
  vm.runInContext(instrumentedSource, context, { filename: SIMULATION_PATH });
  return sandboxWindow.STA;
}

function runScenario(sta, headingDeg, startSpeedMph, mastState, sailPos) {
  const game = sta.game;
  game.night = false;
  game.player = { posX: OPEN_WATER_X, posZ: OPEN_WATER_Z, yaw: 0, moving: false };
  game.windFromAngle = sta.TESTMODE_WIND_FROM_SOUTH;
  game.windSpeedMph = sta.TESTMODE_WIND_MPH;
  game.windSpeedTargetMph = sta.TESTMODE_WIND_MPH;

  const initialYaw = game.windFromAngle + headingDeg * DEG_TO_RAD;
  const initialSpeedMps = startSpeedMph * sta.MPH_TO_MPS;
  const initialMastTilt = mastState.forwardInput * sta.WINDSURF_MAST_TILT_MAX;

  const board = {
    rideType: 'windsurf',
    posX: OPEN_WATER_X,
    posZ: OPEN_WATER_Z,
    yaw: initialYaw,
    speed: initialSpeedMps,
    leeway: 0,
    yawRate: 0,
    roll: 0,
    sailTrim: sailPos.rad,
    mastTilt: initialMastTilt,
    riding: true,
  };

  sta.updateWindsurf(board, STEP_SECONDS, mastState.forwardInput, 0);

  // Reconstruct exact keelDrive and lateralForce from updateWindsurf's semi-implicit update.
  const forwardDragRate = sta.WINDSURF_WATER_DRAG * Math.abs(initialSpeedMps) + sta.WINDSURF_LINEAR_DRAG;
  const finDragRate = sta.WINDSURF_FIN_LINEAR_DRAG;
  const keelDrive = (board.speed * (1 + forwardDragRate * STEP_SECONDS) - initialSpeedMps) / STEP_SECONDS;
  const lateralForce = (board.leeway * (1 + finDragRate * STEP_SECONDS)) / STEP_SECONDS;

  const boardFx = Math.sin(initialYaw);
  const boardFz = Math.cos(initialYaw);
  const boardRx = boardFz;
  const boardRz = -boardFx;

  const windBlowAngle = game.windFromAngle + Math.PI;
  const windSpeedMps = game.windSpeedMph * sta.MPH_TO_MPS;
  const appWindX = Math.sin(windBlowAngle) * windSpeedMps - boardFx * initialSpeedMps;
  const appWindZ = Math.cos(windBlowAngle) * windSpeedMps - boardFz * initialSpeedMps;
  const appSpeed = Math.hypot(appWindX, appWindZ);
  const windDirX = appWindX / appSpeed;
  const windDirZ = appWindZ / appSpeed;
  const liftDirX = -windDirZ;
  const liftDirZ = windDirX;

  const sailAngle = initialYaw + sailPos.rad;
  const chordX = -Math.sin(sailAngle);
  const chordZ = -Math.cos(sailAngle);
  const sailNx = Math.cos(sailAngle);
  const sailNz = -Math.sin(sailAngle);
  const cosAlpha = windDirX * chordX + windDirZ * chordZ;
  const sinAlpha = windDirX * sailNx + windDirZ * sailNz;

  const aeroX = keelDrive * boardFx + lateralForce * boardRx;
  const aeroZ = keelDrive * boardFz + lateralForce * boardRz;
  const aeroAlongWind = aeroX * windDirX + aeroZ * windDirZ;
  const aeroAlongLift = aeroX * liftDirX + aeroZ * liftDirZ;
  const aeroAlongChord = aeroX * chordX + aeroZ * chordZ;
  const aeroAlongNormal = aeroX * sailNx + aeroZ * sailNz;
  const normalDotBoardR = sailNx * boardRx + sailNz * boardRz;

  return {
    headingDeg,
    startSpeedMph,
    mastLabel: mastState.label,
    forwardInput: mastState.forwardInput,
    sailLabel: sailPos.label,
    mirrorSailLabel: sailPos.mirrorLabel,
    sailTrimRad: sailPos.rad,
    endSpeedMps: board.speed,
    deltaSpeedMps: board.speed - initialSpeedMps,
    leewayMps: board.leeway,
    yawRateRadPerSec: board.yawRate,
    rollRad: board.roll,
    keelDrive,
    lateralForce,
    cosAlpha,
    sinAlpha,
    aeroAlongWind,
    aeroAlongLift,
    aeroAlongChord,
    aeroAlongNormal,
    normalDotBoardR,
  };
}

function buildScenarioKey(headingDeg, startSpeedMph, mastLabel, sailLabel) {
  return `${headingDeg}|${startSpeedMph}|${mastLabel}|${sailLabel}`;
}

function main() {
  const sta = loadSimulationContext();
  const sailPositions = [
    { label: '0', rad: 0, mirrorLabel: '0' },
    { label: '+15', rad: 15 * DEG_TO_RAD, mirrorLabel: '-15' },
    { label: '-15', rad: -15 * DEG_TO_RAD, mirrorLabel: '+15' },
    { label: '+45', rad: 45 * DEG_TO_RAD, mirrorLabel: '-45' },
    { label: '-45', rad: -45 * DEG_TO_RAD, mirrorLabel: '+45' },
    { label: '+perp', rad: sta.WINDSURF_MAX_SAIL_TRIM, mirrorLabel: '-perp' },
    { label: '-perp', rad: -sta.WINDSURF_MAX_SAIL_TRIM, mirrorLabel: '+perp' },
  ];

  const headingSet = new Set([45, 135, 225, 315]);
  for (let angleDeg = 0; angleDeg < FULL_CIRCLE_DEG; angleDeg += HEADING_STEP_DEG) {
    headingSet.add(angleDeg);
  }
  const headings = Array.from(headingSet).sort((left, right) => left - right);

  const resultsByKey = new Map();
  const allResults = [];

  for (const headingDeg of headings) {
    for (const startSpeedMph of START_SPEEDS_MPH) {
      for (const mastState of MAST_STATES) {
        for (const sailPos of sailPositions) {
          const outcome = runScenario(sta, headingDeg, startSpeedMph, mastState, sailPos);
          const key = buildScenarioKey(headingDeg, startSpeedMph, mastState.label, sailPos.label);
          resultsByKey.set(key, outcome);
          allResults.push(outcome);
        }
      }
    }
  }

  const checkNames = [
    'positiveDragAlongWind',
    'noTrailingEdgeSuction',
    'obliqueNormalDeflection',
    'mastTiltYawSignAndPresence',
    'headToWindBraking',
    'downwindForwardDrive',
    'broadReachZeroSailForward',
    'closeHauledUpwindDrive',
    'reachLeewardDrive',
    'startSpeedApparentShift',
    'mirrorSymmetry',
    'neutralLatchAndUpright',
    'neutralMinimalForce',
    'neutralTracksWindShift',
    'neutralExitsOnInput',
    'bowSideSailFlip',
    'neutralDownwindBowFeather',
    'neutralCoastingDrift',
  ];
  const checkCounts = {};
  for (const name of checkNames) {
    checkCounts[name] = { pass: 0, fail: 0 };
  }
  const failures = [];

  function record(checkName, passed, detail) {
    if (passed) {
      checkCounts[checkName].pass += 1;
    } else {
      checkCounts[checkName].fail += 1;
      failures.push({ checkName, detail });
    }
  }

  // Per-scenario checks across ALL 360 scenarios (zero skipped cases).
  for (const rec of allResults) {
    const tag = `hdg=${rec.headingDeg} spd=${rec.startSpeedMph} mast=${rec.mastLabel} sail=${rec.sailLabel}`;

    // 1. Drag along apparent wind must always be positive (360/360).
    record(
      'positiveDragAlongWind',
      rec.aeroAlongWind > EPSILON,
      `${tag} aeroAlongWind=${rec.aeroAlongWind.toFixed(5)}`
    );

    // 2. When wind strikes trailing-edge-first (cosAlpha < 0), chordwise force must not pull backward against wind.
    const trailingEdgeOk = rec.cosAlpha >= -ANGLE_EPSILON || rec.aeroAlongChord <= EPSILON;
    record(
      'noTrailingEdgeSuction',
      trailingEdgeOk,
      `${tag} cosAlpha=${rec.cosAlpha.toFixed(4)} aeroAlongChord=${rec.aeroAlongChord.toFixed(5)}`
    );

    // 3. Oblique incidence (sinAlpha != 0 and cosAlpha != 0) must deflect wind perpendicular to windDir
    //    in the direction of sinAlpha * cosAlpha; aligned incidence (sinAlpha == 0 or cosAlpha == 0) has zero lift.
    const oblique = Math.abs(rec.sinAlpha) > ANGLE_EPSILON && Math.abs(rec.cosAlpha) > ANGLE_EPSILON;
    let deflectionOk;
    if (oblique) {
      const expectedLiftSign = Math.sign(rec.sinAlpha * rec.cosAlpha);
      deflectionOk = rec.aeroAlongLift * expectedLiftSign > EPSILON;
    } else {
      deflectionOk = Math.abs(rec.aeroAlongLift) < EPSILON;
    }
    record(
      'obliqueNormalDeflection',
      deflectionOk,
      `${tag} sinA=${rec.sinAlpha.toFixed(4)} cosA=${rec.cosAlpha.toFixed(4)} aeroAlongLift=${rec.aeroAlongLift.toFixed(5)}`
    );

    // 4. Mast tilt steering across ALL 360 scenarios (no heading skipped).
    let mastOk;
    if (rec.mastLabel === 'up') {
      mastOk = Math.abs(rec.yawRateRadPerSec) < EPSILON;
    } else if ((rec.headingDeg === 0 || rec.headingDeg === 180) && rec.sailLabel === '0') {
      // Strictly aligned sail on wind axis: zero lateral force, zero yaw.
      mastOk = Math.abs(rec.lateralForce) < EPSILON && Math.abs(rec.yawRateRadPerSec) < EPSILON;
    } else if ((rec.headingDeg === 0 || rec.headingDeg === 180) && rec.sailLabel !== '0') {
      // Angled sail on wind axis: normal pressure deflects wind laterally, so mast tilt MUST turn the board.
      const expectedLatSign = Math.sign(rec.sinAlpha * rec.normalDotBoardR);
      const expectedYawSign = Math.sign(rec.forwardInput * expectedLatSign);
      mastOk = rec.lateralForce * expectedLatSign > EPSILON
        && rec.yawRateRadPerSec * expectedYawSign > EPSILON;
    } else if (Math.abs(rec.lateralForce) > EPSILON) {
      const expectedYawSign = Math.sign(rec.forwardInput * rec.lateralForce);
      mastOk = rec.yawRateRadPerSec * expectedYawSign > EPSILON;
    } else {
      mastOk = Math.abs(rec.yawRateRadPerSec) < EPSILON;
    }
    record(
      'mastTiltYawSignAndPresence',
      mastOk,
      `${tag} latF=${rec.lateralForce.toFixed(5)} yawRate=${rec.yawRateRadPerSec.toFixed(5)}`
    );

    // 5. Mirror symmetry across ALL 360 scenarios.
    const mirrorHeadingDeg = (FULL_CIRCLE_DEG - rec.headingDeg) % FULL_CIRCLE_DEG;
    const mirror = resultsByKey.get(buildScenarioKey(mirrorHeadingDeg, rec.startSpeedMph, rec.mastLabel, rec.mirrorSailLabel));
    const symOk = Math.abs(rec.endSpeedMps - mirror.endSpeedMps) < EPSILON
      && Math.abs(rec.leewayMps + mirror.leewayMps) < EPSILON
      && Math.abs(rec.yawRateRadPerSec + mirror.yawRateRadPerSec) < EPSILON
      && Math.abs(rec.rollRad + mirror.rollRad) < EPSILON;
    record(
      'mirrorSymmetry',
      symOk,
      `${tag} vs hdg=${mirrorHeadingDeg} sail=${rec.mirrorSailLabel}`
    );
  }

  // Regime checks.
  for (const startSpeedMph of START_SPEEDS_MPH) {
    for (const mastState of MAST_STATES) {
      // Head-to-wind (0 deg): all sail angles brake (keelDrive < 0).
      for (const sailPos of sailPositions) {
        const rec = resultsByKey.get(buildScenarioKey(0, startSpeedMph, mastState.label, sailPos.label));
        record(
          'headToWindBraking',
          rec.keelDrive < -EPSILON,
          `hdg=0 spd=${startSpeedMph} mast=${mastState.label} sail=${sailPos.label} keelDrive=${rec.keelDrive.toFixed(5)}`
        );
      }

      // Dead downwind (180 deg): all sail angles drive forward, and perp > 45 > 0.
      const zeroRec = resultsByKey.get(buildScenarioKey(180, startSpeedMph, mastState.label, '0'));
      const plus45 = resultsByKey.get(buildScenarioKey(180, startSpeedMph, mastState.label, '+45'));
      const minus45 = resultsByKey.get(buildScenarioKey(180, startSpeedMph, mastState.label, '-45'));
      const plusPerp = resultsByKey.get(buildScenarioKey(180, startSpeedMph, mastState.label, '+perp'));
      const minusPerp = resultsByKey.get(buildScenarioKey(180, startSpeedMph, mastState.label, '-perp'));
      const orderOk = zeroRec.keelDrive > EPSILON
        && plus45.keelDrive > zeroRec.keelDrive
        && minus45.keelDrive > zeroRec.keelDrive
        && plusPerp.keelDrive > plus45.keelDrive
        && minusPerp.keelDrive > minus45.keelDrive;
      record(
        'downwindForwardDrive',
        orderOk,
        `hdg=180 spd=${startSpeedMph} mast=${mastState.label} k0=${zeroRec.keelDrive.toFixed(3)} k45=${plus45.keelDrive.toFixed(3)} kPerp=${plusPerp.keelDrive.toFixed(3)}`
      );
    }
  }

  // Broad reaches (120, 150, 210, 240) with 0 deg sail trim: positive forward drive.
  for (const headingDeg of [120, 150, 210, 240]) {
    for (const startSpeedMph of START_SPEEDS_MPH) {
      for (const mastState of MAST_STATES) {
        const rec = resultsByKey.get(buildScenarioKey(headingDeg, startSpeedMph, mastState.label, '0'));
        record(
          'broadReachZeroSailForward',
          rec.keelDrive > EPSILON,
          `hdg=${headingDeg} spd=${startSpeedMph} mast=${mastState.label} sail=0 keelDrive=${rec.keelDrive.toFixed(5)}`
        );
      }
    }
  }

  // Close-hauled upwind (45 deg with -15 deg sail, 315 deg with +15 deg sail): positive forward drive.
  const closeHauledPairs = [
    { headingDeg: 45, sailLabel: '-15' },
    { headingDeg: 315, sailLabel: '+15' },
  ];
  for (const pair of closeHauledPairs) {
    for (const startSpeedMph of START_SPEEDS_MPH) {
      for (const mastState of MAST_STATES) {
        const rec = resultsByKey.get(buildScenarioKey(pair.headingDeg, startSpeedMph, mastState.label, pair.sailLabel));
        record(
          'closeHauledUpwindDrive',
          rec.keelDrive > EPSILON,
          `hdg=${pair.headingDeg} spd=${startSpeedMph} mast=${mastState.label} sail=${pair.sailLabel} keelDrive=${rec.keelDrive.toFixed(5)}`
        );
      }
    }
  }

  // Reaches with leeward 45 deg sail trim: positive forward drive.
  const reachPairs = [
    { headingDeg: 60, sailLabel: '-45' },
    { headingDeg: 90, sailLabel: '-45' },
    { headingDeg: 120, sailLabel: '-45' },
    { headingDeg: 240, sailLabel: '+45' },
    { headingDeg: 270, sailLabel: '+45' },
    { headingDeg: 300, sailLabel: '+45' },
  ];
  for (const pair of reachPairs) {
    for (const startSpeedMph of START_SPEEDS_MPH) {
      for (const mastState of MAST_STATES) {
        const rec = resultsByKey.get(buildScenarioKey(pair.headingDeg, startSpeedMph, mastState.label, pair.sailLabel));
        record(
          'reachLeewardDrive',
          rec.keelDrive > EPSILON,
          `hdg=${pair.headingDeg} spd=${startSpeedMph} mast=${mastState.label} sail=${pair.sailLabel} keelDrive=${rec.keelDrive.toFixed(5)}`
        );
      }
    }
  }

  // Starting speed 5 mph vs 0 mph at 0 deg and 180 deg.
  for (const mastState of MAST_STATES) {
    for (const sailPos of sailPositions) {
      for (const headingDeg of [0, 180]) {
        const atZero = resultsByKey.get(buildScenarioKey(headingDeg, 0, mastState.label, sailPos.label));
        const atFive = resultsByKey.get(buildScenarioKey(headingDeg, 5, mastState.label, sailPos.label));
        record(
          'startSpeedApparentShift',
          atFive.keelDrive < atZero.keelDrive,
          `hdg=${headingDeg} mast=${mastState.label} sail=${sailPos.label} k0=${atZero.keelDrive.toFixed(4)} k5=${atFive.keelDrive.toFixed(4)}`
        );
      }
    }
  }

  // Neutral mode checks across all 12 headings x 2 starting speeds (24 scenarios).
  function computeSinAlpha(board, game, mphToMps) {
    const windBlow = game.windFromAngle + Math.PI;
    const windMps = game.windSpeedMph * mphToMps;
    const boardFx = Math.sin(board.yaw);
    const boardFz = Math.cos(board.yaw);
    const boardRx = boardFz;
    const boardRz = -boardFx;
    const appWindX = Math.sin(windBlow) * windMps - (boardFx * board.speed + boardRx * board.leeway);
    const appWindZ = Math.cos(windBlow) * windMps - (boardFz * board.speed + boardRz * board.leeway);
    const appSpeed = Math.hypot(appWindX, appWindZ);
    if (appSpeed <= EPSILON) return 0;
    const sailAngle = board.yaw + board.sailTrim;
    return (appWindX / appSpeed) * Math.cos(sailAngle) + (appWindZ / appSpeed) * (-Math.sin(sailAngle));
  }

  let neutralScenarioCount = 0;
  for (const headingDeg of headings) {
    for (const startSpeedMph of START_SPEEDS_MPH) {
      neutralScenarioCount += 1;
      const tag = `neutral hdg=${headingDeg} spd=${startSpeedMph}`;
      const game = sta.game;
      game.night = false;
      game.player = { posX: OPEN_WATER_X, posZ: OPEN_WATER_Z, yaw: 0, moving: false };
      game.windFromAngle = sta.TESTMODE_WIND_FROM_SOUTH;
      game.windSpeedMph = sta.TESTMODE_WIND_MPH;
      game.windSpeedTargetMph = sta.TESTMODE_WIND_MPH;

      const board = {
        rideType: 'windsurf',
        posX: OPEN_WATER_X,
        posZ: OPEN_WATER_Z,
        yaw: game.windFromAngle + headingDeg * DEG_TO_RAD,
        speed: startSpeedMph * sta.MPH_TO_MPS,
        leeway: 0,
        yawRate: 0,
        roll: 0,
        sailTrim: 0.8,
        mastTilt: sta.WINDSURF_MAST_TILT_MAX,
        neutralizing: false,
        riding: true,
      };

      sta.input.keys.clear();
      sta.input.mouse.buttons = 0;
      sta.input.touch.holds.handbrake.clear();
      sta.input.keys.add(' ');
      sta.updateWindsurf(board, STEP_SECONDS, 0, 0);
      sta.input.keys.delete(' ');

      for (let stepIdx = 0; stepIdx < 60; stepIdx++) {
        sta.updateWindsurf(board, STEP_SECONDS, 0, 0);
      }

      record(
        'neutralLatchAndUpright',
        board.neutralizing === true && Math.abs(board.mastTilt) < EPSILON,
        `${tag} neutralizing=${board.neutralizing} mastTilt=${board.mastTilt.toFixed(5)}`
      );

      const sinAlpha = computeSinAlpha(board, game, sta.MPH_TO_MPS);
      record(
        'neutralMinimalForce',
        Math.abs(sinAlpha) < 0.10 && Math.abs(board.roll) < 0.03 && Math.abs(board.yawRate) < 0.01,
        `${tag} sinA=${sinAlpha.toFixed(4)} roll=${board.roll.toFixed(4)} yawRate=${board.yawRate.toFixed(4)}`
      );

      game.windFromAngle += 30 * DEG_TO_RAD;
      for (let stepIdx = 0; stepIdx < 20; stepIdx++) {
        sta.updateWindsurf(board, STEP_SECONDS, 0, 0);
      }
      const sinAlphaShifted = computeSinAlpha(board, game, sta.MPH_TO_MPS);
      record(
        'neutralTracksWindShift',
        board.neutralizing === true && Math.abs(sinAlphaShifted) < 0.10 && Math.abs(board.mastTilt) < EPSILON,
        `${tag} afterShift neutralizing=${board.neutralizing} sinA=${sinAlphaShifted.toFixed(4)} mastTilt=${board.mastTilt.toFixed(5)}`
      );

      sta.updateWindsurf(board, STEP_SECONDS, 1, 0);
      record(
        'neutralExitsOnInput',
        board.neutralizing === false,
        `${tag} neutralizingAfterForward=${board.neutralizing}`
      );
    }
  }

  function trimToClockHour(sailTrimRad) {
    const rightComp = Math.sin(sailTrimRad);
    const fwdComp = -Math.cos(sailTrimRad);
    let clockAngleDeg = Math.atan2(rightComp, fwdComp) * (180 / Math.PI);
    if (clockAngleDeg < 0) clockAngleDeg += FULL_CIRCLE_DEG;
    const rawHour = Math.round(clockAngleDeg / 30) % 12;
    return rawHour === 0 ? 12 : rawHour;
  }

  function dedupeConsecutive(items) {
    const deduped = [];
    for (let itemIdx = 0; itemIdx < items.length; itemIdx++) {
      if (deduped.length === 0 || deduped[deduped.length - 1] !== items[itemIdx]) {
        deduped.push(items[itemIdx]);
      }
    }
    return deduped;
  }

  function makeInteractiveBoard(yawRad, startSpeedMph, startTrimRad) {
    return {
      rideType: 'windsurf',
      posX: OPEN_WATER_X,
      posZ: OPEN_WATER_Z,
      yaw: yawRad,
      speed: startSpeedMph * sta.MPH_TO_MPS,
      leeway: 0,
      yawRate: 0,
      roll: 0,
      sailTrim: startTrimRad,
      mastTilt: 0,
      neutralizing: false,
      riding: true,
    };
  }

  const FLIP_STEP_SECONDS = 1 / 120;
  const COAST_STEP_SECONDS = 1 / 60;
  const COAST_START_MPH = 20;
  const COAST_5S_MAX_MPH = 2.0;
  const COAST_STEADY_MAX_MPH = 0.50;
  const playerClearTrim = sta.WINDSURF_PLAYER_CLEAR_TRIM;
  let extraScenarioCount = 0;

  // Direct CW/CCW manual sail rotation checks across 12 o'clock (stops at 5 and 7 o'clock, holds noon).
  const flipCases = [
    {
      label: 'cw_right_7_to_5_and_stop',
      startTrim: -playerClearTrim,
      initialTurn: 1,
      stepCount: 400,
      reverseAtHour: null,
      stopAtHour: null,
      expectedSeq: '7,8,9,10,11,12,1,2,3,4,5',
      expectedFinalTrim: playerClearTrim,
    },
    {
      label: 'ccw_left_5_to_7_and_stop',
      startTrim: playerClearTrim,
      initialTurn: -1,
      stepCount: 400,
      reverseAtHour: null,
      stopAtHour: null,
      expectedSeq: '5,4,3,2,1,12,11,10,9,8,7',
      expectedFinalTrim: -playerClearTrim,
    },
    {
      label: 'manual_stop_at_12_and_reverse_ccw',
      startTrim: -playerClearTrim,
      initialTurn: 1,
      stepCount: 400,
      reverseAtHour: 12,
      stopAtHour: 10,
      expectedSeq: '7,8,9,10,11,12,11,10',
      expectedFinalTrim: null,
    },
  ];

  for (const flipCase of flipCases) {
    extraScenarioCount += 1;
    const game = sta.game;
    game.night = false;
    game.player = { posX: OPEN_WATER_X, posZ: OPEN_WATER_Z, yaw: 0, moving: false };
    game.windFromAngle = sta.TESTMODE_WIND_FROM_SOUTH;
    game.windSpeedMph = sta.TESTMODE_WIND_MPH;
    game.windSpeedTargetMph = sta.TESTMODE_WIND_MPH;
    sta.input.keys.clear();
    sta.input.mouse.buttons = 0;
    sta.input.touch.holds.handbrake.clear();

    const board = makeInteractiveBoard(0, 0, flipCase.startTrim);
    const visitedHours = [trimToClockHour(board.sailTrim)];
    let clearOfPlayer = true;
    let reversed = false;
    let stopped = false;
    for (let stepIdx = 0; stepIdx < flipCase.stepCount; stepIdx++) {
      board.posX = OPEN_WATER_X;
      board.posZ = OPEN_WATER_Z;
      const curHour = trimToClockHour(board.sailTrim);
      if (flipCase.reverseAtHour !== null && !reversed && curHour === flipCase.reverseAtHour) {
        reversed = true;
      } else if (reversed && flipCase.stopAtHour !== null && curHour === flipCase.stopAtHour) {
        stopped = true;
      }
      const turnInput = stopped ? 0 : (reversed ? -flipCase.initialTurn : flipCase.initialTurn);
      sta.updateWindsurf(board, FLIP_STEP_SECONDS, 0, turnInput);
      if (Math.abs(board.sailTrim) < playerClearTrim - EPSILON) clearOfPlayer = false;
      visitedHours.push(trimToClockHour(board.sailTrim));
    }
    const seqStr = dedupeConsecutive(visitedHours).join(',');
    const landedOk = flipCase.expectedFinalTrim === null
      ? stopped && trimToClockHour(board.sailTrim) === flipCase.stopAtHour
      : Math.abs(board.sailTrim - flipCase.expectedFinalTrim) < EPSILON;
    record(
      'bowSideSailFlip',
      clearOfPlayer && seqStr === flipCase.expectedSeq && landedOk,
      `${flipCase.label} clear=${clearOfPlayer} seq=${seqStr} finalTrimDeg=${(board.sailTrim * 180 / Math.PI).toFixed(1)}`
    );
  }

  // Neutral downwind (aimed North, wind from South) feathers forward to 12 o'clock from left or right.
  const downwindCases = [
    { label: 'left_8_to_12', startTrim: -60 * DEG_TO_RAD, expectedSeq: '8,9,10,11,12' },
    { label: 'right_4_to_12', startTrim: 60 * DEG_TO_RAD, expectedSeq: '4,3,2,1,12' },
  ];
  for (const downCase of downwindCases) {
    extraScenarioCount += 1;
    const game = sta.game;
    game.night = false;
    game.player = { posX: OPEN_WATER_X, posZ: OPEN_WATER_Z, yaw: 0, moving: false };
    game.windFromAngle = sta.TESTMODE_WIND_FROM_SOUTH;
    game.windSpeedMph = sta.TESTMODE_WIND_MPH;
    game.windSpeedTargetMph = sta.TESTMODE_WIND_MPH;
    sta.input.keys.clear();
    sta.input.mouse.buttons = 0;
    sta.input.touch.holds.handbrake.clear();

    const board = makeInteractiveBoard(sta.TESTMODE_WIND_FROM_SOUTH + Math.PI, 11, downCase.startTrim);
    const visitedHours = [trimToClockHour(board.sailTrim)];
    let clearOfPlayer = true;
    sta.input.keys.add(' ');
    sta.updateWindsurf(board, COAST_STEP_SECONDS, 0, 0);
    sta.input.keys.delete(' ');
    visitedHours.push(trimToClockHour(board.sailTrim));
    for (let stepIdx = 0; stepIdx < 60 * 15; stepIdx++) {
      board.posX = OPEN_WATER_X;
      board.posZ = OPEN_WATER_Z;
      sta.updateWindsurf(board, COAST_STEP_SECONDS, 0, 0);
      if (Math.abs(board.sailTrim) < playerClearTrim - EPSILON) clearOfPlayer = false;
      visitedHours.push(trimToClockHour(board.sailTrim));
    }
    const seqStr = dedupeConsecutive(visitedHours).join(',');
    const atBow = Math.abs(Math.abs(board.sailTrim) - Math.PI) < 1e-4;
    record(
      'neutralDownwindBowFeather',
      clearOfPlayer && seqStr === downCase.expectedSeq && atBow,
      `${downCase.label} clear=${clearOfPlayer} seq=${seqStr} finalTrimDeg=${(board.sailTrim * 180 / Math.PI).toFixed(2)}`
    );
  }

  // Neutral coasting from 20 mph across all 16 headings slows below 2.0 mph in 5 s and below 0.50 mph steady.
  for (const headingDeg of headings) {
    extraScenarioCount += 1;
    const game = sta.game;
    game.night = false;
    game.player = { posX: OPEN_WATER_X, posZ: OPEN_WATER_Z, yaw: 0, moving: false };
    game.windFromAngle = sta.TESTMODE_WIND_FROM_SOUTH;
    game.windSpeedMph = sta.TESTMODE_WIND_MPH;
    game.windSpeedTargetMph = sta.TESTMODE_WIND_MPH;
    sta.input.keys.clear();
    sta.input.mouse.buttons = 0;
    sta.input.touch.holds.handbrake.clear();

    const startTrimRad = (headingDeg <= 180 ? -45 : 45) * DEG_TO_RAD;
    const board = makeInteractiveBoard(game.windFromAngle + headingDeg * DEG_TO_RAD, COAST_START_MPH, startTrimRad);
    sta.input.keys.add(' ');
    sta.updateWindsurf(board, COAST_STEP_SECONDS, 0, 0);
    sta.input.keys.delete(' ');
    let speedAt5sMph = 0;
    for (let stepIdx = 1; stepIdx <= 60 * 25; stepIdx++) {
      board.posX = OPEN_WATER_X;
      board.posZ = OPEN_WATER_Z;
      sta.updateWindsurf(board, COAST_STEP_SECONDS, 0, 0);
      if (stepIdx === 60 * 5) speedAt5sMph = Math.abs(board.speed / sta.MPH_TO_MPS);
    }
    const steadySpeedMph = Math.abs(board.speed / sta.MPH_TO_MPS);
    record(
      'neutralCoastingDrift',
      speedAt5sMph < COAST_5S_MAX_MPH && steadySpeedMph < COAST_STEADY_MAX_MPH,
      `hdg=${headingDeg} speed5s=${speedAt5sMph.toFixed(2)} mph steady=${steadySpeedMph.toFixed(2)} mph`
    );
  }

  console.log(`REPO_ROOT=${REPO_ROOT}`);
  console.log(`TOTAL_SCENARIOS=${allResults.length + neutralScenarioCount + extraScenarioCount} (active=${allResults.length}, neutral=${neutralScenarioCount}, extra=${extraScenarioCount})`);
  for (const name of checkNames) {
    const counts = checkCounts[name];
    console.log(`CHECK ${name}: pass=${counts.pass} fail=${counts.fail}`);
  }
  console.log(`TOTAL_FAILURES=${failures.length}`);
  if (failures.length > 0) {
    const byCheck = new Map();
    for (const item of failures) {
      if (!byCheck.has(item.checkName)) byCheck.set(item.checkName, []);
      byCheck.get(item.checkName).push(item.detail);
    }
    for (const [checkName, items] of byCheck.entries()) {
      console.log(`--- FAILURES [${checkName}] (${items.length}) ---`);
      for (const line of items) {
        console.log(`  ${line}`);
      }
    }
  }
}

main();
