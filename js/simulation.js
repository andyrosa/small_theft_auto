(function (rootScope) {
  'use strict';

  const STA = rootScope.STA;
  const {
    TAU, clamp, lerp, dist2D, angleDiff, slowBy, approachSpeed,
    shade, createRng, randomSeed, seedRandom, rand, pick,
    GRAVITY, FOOT_TO_M, MPH_TO_MPS,
    BLOCK_STEP, GRID_COLS, GRID_ROWS, TRACK_COL_START, TRACK_START_X,
    WORLD_END_X, WORLD_END_Z, WORLD_PAD,
    PARKED_CURB_OFFSET, PARKED_CORNER_CLEARANCE, STARTER_CAR, PLAYER_START,
    WATER_Y, WATER_LINE_OUT, PLAYER_HEIGHT, OCEAN_LIMIT_OUT,
    AUTO_JUMP_LOOKAHEAD, AUTO_JUMP_MIN_STEP, AUTO_JUMP_CLEARANCE, AUTO_JUMP_MIN_SPEED,
    TRACK_CENTER_X, TRACK_CENTER_Z, TRACK_INNER_HALF_X, TRACK_STRAIGHT_HALF_Z,
    PALETTE, RESET_SEED, SPECTATOR_SEED, STAR_SEED, UNDERWATER_AIR_SECONDS,
    CAR_WHEELBASE, FAMILY_MAX_FRONT_WHEEL_ANGLE, SLICK_MAX_FRONT_WHEEL_ANGLE,
    TIRE_GRIP_G, SLICK_TIRE_GRIP_G, MIN_GRIP_SPEED,
    LOCKED_TIRE_GRIP_RATIO, SLIDE_SCRUB_DECEL,
    FRONT_AXLE_GRIP_SHARE, MAX_LONG_G_RATIO, RESTORE_YAW_RATE,
    STEER_OVERDRIVE_RATIO, FRONT_SLIDE_GRIP_RATIO,
    KEY_STEER_GENTLE_INPUT, KEY_STEER_TURN_IN_RATE, KEY_STEER_WIND_RATE, KEY_STEER_CENTER_RATE, UNDERSTEER_SCRUB_DECEL, CAR_AIRBORNE_MIN_LIFT,
    WALL_SCRAPE_FRICTION, WALL_BOUNCE,
    CAR_HALF_LENGTH, CAR_HALF_WIDTH, CAR_COLLISION_RADIUS,
    BRAKE_DECEL, COAST_DECEL, REVERSE_ACCEL, THROTTLE_BRAKE_MIN_SPEED,
    KEY_BRAKE_START_PEDAL, KEY_BRAKE_BUILD_RATE, KEY_THROTTLE_RISE_RATE, KEY_THROTTLE_FALL_RATE,
    FAMILY_CAR_ENGINE, SLICK_CAR_ENGINE, engineAccel, driveWheelAccel,
    WRECK_IMPACT, WASTED_IMPACT, PED_WASTED_IMPACT,
    ENTER_CAR_DISTANCE, ENTER_CAR_MAX_SPEED, EXIT_MAX_SPEED,
    NOTE_SECONDS, isLocalNight,
    COLA_SHACK_X, COLA_SHACK_Z, COLA_PRICE, MUFFLER_PRICE, ELECTRIC_MOTOR_PRICE,
    CLOUD_WRAP,
    sandHeightAt, isletHeightAt, coastDistanceOut, groundHeightAt,
    lampSpots, clouds, buildClouds, isSolid, isCarSolid, supportTopAt, carFloorY, createPointGrid,
    sound,
    WIN_CASH_TARGET, playLimits,
    syncPlayLimitsFromStorage, flushPlayLimits, persistSavedCash,
    getPlayLockState, recordActivePlayTime,
    beginCelebration, updateCelebration,
    CAMERA_MODE_CHASE, CAMERA_MODE_AERIAL,
  } = STA;

  const MOUSE_THROTTLE_DEADZONE = 0.16;
  const PLAYER_LOOK_STORAGE_KEY = 'smallTheftAuto.playerLook.v1';

  const MAX_HEAT = 3;
  const WASTED_SECONDS = 2.4;
  const HIT_PERSON_FINE = 50;
  const CRASH_FINE = 25;
  const TOTAL_CAR_FINE = 100;
  const CRASH_FINE_COOLDOWN = 1.0;
  const WRECK_COLOR_FACTOR = 0.35;
  const CHEAT_WORD = 'testmode';
  const CHEAT_TAP_COUNT = 4;
  const CHEAT_TAP_WINDOW_MS = 2000;
  const CHEAT_NOTE_SECONDS = 3;
  const CHEAT_CASH = 999;

  const WALK_TURN_RATE = 2.45;
  const MIN_FLIGHT_DIRECTION_SPEED = 1e-5;
  const CAR_BAILOUT_LAUNCH_Y = 0.6;
  // Top of the sedan roof in buildSedan in world.js, the tallest car template; an airborne car this high clears the cars under it.
  const CAR_ROOF_HEIGHT = 1.73;
  const CAR_LANDING_SOUND_MIN_SPEED = 6;
  // Water deeper than this at the car floods its engine; it is a game value below the 1.12 m top of the sedan body in buildSedan in world.js.
  const CAR_FLOOD_DEPTH = 0.7;
  const CAR_WATER_DECEL = 1.0 * GRAVITY;
  const PLAYER_RADIUS = 0.48;
  const PED_RADIUS = 0.4;
  const COP_COLLISION_RADIUS = 1.15;
  const PERSON_TOUCH_DISTANCE = 0.84;
  const CAR_CLEARANCE_REACH = 4;
  const TRAFFIC_LANE_HALF_WIDTH = 1.9;
  const COAST_TURN_RADIUS = 3.4;
  const COAST_TURN_CLEARANCE = 2.7;
  const COP_CAR_CLEARANCE = 3.1;
  const LAMP_HIT_HALF_LEN = 2.45;
  const LAMP_HIT_HALF_WID = 1.15;
  const LAMP_REACH = 3.2;
  const LAMP_KNOCK_MIN_SPEED = 5 * MPH_TO_MPS;
  const LAMP_FALL_GRAVITY = 4.2;
  const LAMP_MAX_TILT = Math.PI / 2;
  const LAMP_FALL_SOUND_DISTANCE = 60;

  const TRAFFIC_ACCEL = 0.25 * GRAVITY;
  const TRAFFIC_BRAKE = 0.6 * GRAVITY;
  const COP_ACCEL = 0.5 * GRAVITY;
  const COP_BRAKE = 1.0 * GRAVITY;
  const COAST_TURN_SPEED = 5;
  const NPC_STUCK_SPEED = 0.5;
  const NPC_STUCK_SECONDS = 2.0;
  const NPC_REVERSE_SPEED = 4.5;
  const NPC_MAX_REVERSE_DIST = 18;
  const NPC_BYPASS_MIN_GAP = 9.5;
  const NPC_BYPASS_PASS_MARGIN = 7.5;
  const NPC_BYPASS_AIM_AHEAD = 6.0;
  const NPC_BYPASS_SPEED = 8.0;
  const NPC_BYPASS_TURN_RATE = 2.2;
  const NPC_BYPASS_CAR_CLEARANCE = 3.2;
  const NPC_BYPASS_OFFSETS = [4.2, -4.2, 6.4, -6.4];
  const NPC_BYPASS_REJOIN_TOLERANCE = 0.25;
  const NPC_BYPASS_HEADING_TOLERANCE = 0.08;
  const NPC_COP_MIN_REVERSE_DIST = 4.0;
  const NPC_COP_CLEAR_LOOKAHEAD = 8.0;
  const NPC_COP_REVERSE_TURN_RATE = 0.9;
  const NPC_COP_PROBE_ANGLE = 0.65;
  const TRAFFIC_LOOKAHEAD_BASE = 7;
  const TRAFFIC_REVERSE_CLEARANCE = 6;
  const TRAFFIC_YIELD_CLEARANCE = 9;

  const WIND_MIN_MPH = 5;
  const WIND_MAX_MPH = 25;
  const WIND_WALK_SIGMA_MPH = 0.75;
  const WIND_SMOOTH_RATE = 0.6;
  const WIND_TURN_RATE = TAU / 300;
  const TESTMODE_WIND_MPH = 20;
  const TESTMODE_WIND_FROM_SOUTH = -Math.PI / 2;

  const WINDSURF_TOP_SPEED = 32 * MPH_TO_MPS;
  const WINDSURF_SAIL_AERO = 0.16;
  const WINDSURF_SAIL_LIFT_MAX = 1.55;
  const WINDSURF_SAIL_DRAG_BASE = 0.008;
  const WINDSURF_SAIL_DRAG_INDUCED = 1.15;
  const WINDSURF_WATER_DRAG = 0.025;
  const WINDSURF_LINEAR_DRAG = 0.45;
  const WINDSURF_FIN_QUAD_DRAG = 2.2;
  const WINDSURF_FIN_LINEAR_DRAG = 4.5;
  const WINDSURF_SAIL_TRIM_RATE = 1.9;
  const WINDSURF_SAIL_NEUTRAL_RATE = WINDSURF_SAIL_TRIM_RATE * 2;
  const WINDSURF_SAIL_FLIP_RATE = 7.5;
  const WINDSURF_MAX_SAIL_TRIM = 1.48;
  const WINDSURF_PLAYER_CLEAR_TRIM = Math.PI / 6;
  const WINDSURF_MAX_BOW_OFFSET = Math.PI - WINDSURF_PLAYER_CLEAR_TRIM;
  const WINDSURF_INITIAL_SAIL_TRIM = 0.60;
  const WINDSURF_MAST_TILT_MAX = 0.32;
  const WINDSURF_MAST_TORQUE_GAIN = 2.4;
  const WINDSURF_YAW_QUAD_DRAG = 2.2;
  const WINDSURF_YAW_LINEAR_DRAG = 1.6;
  const WINDSURF_ROLL_GAIN = 0.014;
  const WINDSURF_ROLL_MAX = 0.28;
  const WINDSURF_SPAWN_X = BLOCK_STEP + 9.0;
  const WINDSURF_SPAWN_Z = -WORLD_PAD - WATER_LINE_OUT - 3.0;

  const PARAMOTOR_TOP_SPEED = 48 * MPH_TO_MPS;
  const PARAMOTOR_MIN_AIR_SPEED = 12 * MPH_TO_MPS;
  const PARAMOTOR_ACCEL = 11.0;
  const PARAMOTOR_DECEL = 11.0;
  const PARAMOTOR_GROUND_DRAG = 4.5;
  const PARAMOTOR_TURN_RATE = 1.65;
  const PARAMOTOR_CLIMB_SPEED = 10.5;
  const PARAMOTOR_MIN_WATER_CLEARANCE = 1.5;
  const PARAMOTOR_SAFE_EXIT_HEIGHT = 4.5;
  const PARAMOTOR_UNMANNED_DESCENT = 3.5;
  const PARAMOTOR_SPAWN_X = BLOCK_STEP + 9.0 + 30 * FOOT_TO_M;
  const PARAMOTOR_SPAWN_Z = -WORLD_PAD - 5.5;

  const DOG_COUNT = 10;
  const DOG_COATS = [
    { body: STA.hexToRgb('d69d52'), ear: STA.hexToRgb('9c6a2c') },
    { body: STA.hexToRgb('6b442a'), ear: STA.hexToRgb('472a18') },
    { body: STA.hexToRgb('e8dcc4'), ear: STA.hexToRgb('b89f7c') },
    { body: STA.hexToRgb('a85d38'), ear: STA.hexToRgb('6e3820') },
    { body: STA.hexToRgb('3e424d'), ear: STA.hexToRgb('24272e') },
  ];
  const DOG_LEAD_OFFSET = 0.85;
  const DOG_SIDE_OFFSET = 0.62;

  const SPECTATOR_COUNT = 100;
  const SPECTATOR_INFIELD_RADIUS = TRACK_INNER_HALF_X - 2.8;
  const SPECTATOR_MIN_SPACING = 1.8;
  const SPECTATOR_TRACK_AREA_MARGIN = 20;

  const COLA_VENDOR_POS = {
    posX: COLA_SHACK_X,
    posY: sandHeightAt(5.2) + 0.10,
    posZ: COLA_SHACK_Z - 1.25,
    yaw: Math.PI,
  };

  const MISSION_AREAS = ['Harbor', 'Coastline', 'Midtown', 'Pier', 'Bayview', 'Boardwalk', 'Palm', 'Cross-Island', 'Seawall', 'Lagoon'];
  const MISSION_TYPES = ['Run', 'Express', 'Relay', 'Dash', 'Drop', 'Circuit'];

  const game = {
    player: null,
    car: null,
    cars: [],
    windsurf: null,
    paramotor: null,
    windFromAngle: 0,
    windSpeedMph: 10,
    windSpeedTargetMph: 10,
    playerMoved: false,
    lamps: [],
    peds: [],
    dogs: [],
    cops: [],
    policeFleet: [],
    mission: null,
    stage: -1,
    timer: 0,
    cash: 0,
    heat: 0,
    unseenTime: 0,
    copCooldown: 0,
    crashCooldown: 0,
    crashFineUntil: 0,
    time: 0,
    submergedTime: 0,
    note: '',
    noteUntil: 0,
    paused: false,
    interactQueued: false,
    camYaw: 0,
    camOrbit: 0,
    camDragging: false,
    camMode: CAMERA_MODE_CHASE,
    demo: false,
    camEye: null,
    camCut: false,
    wasted: null,
    celebration: null,
    cheatUsedInRun: false,
    night: isLocalNight(new Date()),
    starSeed: STAR_SEED,
    shootingStarSeed: 0,
  };

  const cheats = { noCrash: false };

  const playerLook = {
    gender: 'gent',
    skin: 'milk',
  };

  function loadPlayerLook() {
    try {
      const rawText = rootScope.localStorage.getItem(PLAYER_LOOK_STORAGE_KEY);
      if (!rawText) return;
      const parsed = JSON.parse(rawText);
      if (parsed && (parsed.gender === 'gent' || parsed.gender === 'dame')) {
        playerLook.gender = parsed.gender;
      }
      if (parsed && (parsed.skin === 'milk' || parsed.skin === 'chocolate')) {
        playerLook.skin = parsed.skin;
      }
    } catch {
      // Keep defaults if browser storage is unavailable or holds invalid JSON.
    }
  }

  function savePlayerLook() {
    try {
      rootScope.localStorage.setItem(PLAYER_LOOK_STORAGE_KEY, JSON.stringify(playerLook));
    } catch {
      // Ignore storage write failures when browser storage is unavailable.
    }
  }

  const input = {
    keys: new Set(),
    mouse: { actor: null, buttons: 0, steer: 0, steerActive: false, throttle: 0, throttleActive: false },
    touch: {
      enabled: false,
      stickX: 0,
      stickY: 0,
      steer: 0,
      steerPointerId: null,
      gas: false,
      brake: false,
      holds: { handbrake: new Set(), sprint: new Set() },
    },
    cameraDrag: { pointerId: null, pointerType: null, lastX: 0 },
  };

  function getActiveRide() {
    if (game.car) return game.car;
    if (game.windsurf && game.windsurf.riding) return game.windsurf;
    if (game.paramotor && game.paramotor.riding) return game.paramotor;
    return null;
  }

  function getActor() {
    return getActiveRide() || game.player;
  }

  function getMissionTarget() {
    return game.stage < 0 ? game.mission.start : game.mission.stops[game.stage];
  }

  function makeCar(posX, posZ, yaw, color, kind, isSlick) {
    return {
      rideType: 'car',
      posX,
      posZ,
      yaw,
      color,
      kind,
      slick: isSlick,
      police: false,
      muffled: false,
      speed: 0,
      slip: 0,
      lift: 0,
      supportTopY: -Infinity,
      velY: 0,
      bodyPitch: 0,
      bodyRoll: 0,
      cruise: 0,
      driveMode: 'N',
      stuckTime: 0,
      avoid: null,
      coastTurn: null,
    };
  }

  function resetNpcReverse(car) {
    car.stuckTime = 0;
    car.avoid = null;
  }

  function say(text, durationSeconds) {
    game.note = text;
    game.noteUntil = game.time + durationSeconds;
  }

  function isHeld(holdName) {
    return input.touch.holds[holdName].size > 0;
  }

  function applyStickDeadzone(rawValue, deadzone) {
    if (Math.abs(rawValue) <= deadzone) return 0;
    return Math.sign(rawValue) * (Math.abs(rawValue) - deadzone) / (1 - deadzone);
  }

  function mouseSteer() {
    return input.mouse.steerActive ? input.mouse.steer : 0;
  }

  function mouseThrottle() {
    return input.mouse.throttleActive ? applyStickDeadzone(input.mouse.throttle, MOUSE_THROTTLE_DEADZONE) : 0;
  }

  function clearDriveMouse() {
    Object.assign(input.mouse, {
      actor: null,
      buttons: 0,
      steer: 0,
      steerActive: false,
      throttle: 0,
      throttleActive: false,
    });
  }

  function syncMouseActor() {
    const actor = getActor();
    if (input.mouse.actor !== actor) {
      clearDriveMouse();
      input.mouse.actor = actor;
    }
  }

  function clearTouchStick() {
    const touch = input.touch;
    touch.stickX = 0;
    touch.stickY = 0;
    touch.steer = 0;
    touch.steerPointerId = null;
    touch.gas = false;
    touch.brake = false;
  }

  function endCameraDrag() {
    input.cameraDrag.pointerId = null;
    input.cameraDrag.pointerType = null;
    game.camDragging = false;
  }

  function clearAllInput() {
    input.keys.clear();
    clearDriveMouse();
    clearTouchStick();
    input.touch.holds.handbrake.clear();
    input.touch.holds.sprint.clear();
    endCameraDrag();
    game.interactQueued = false;
  }

  function enableTouchUi() {
    input.touch.enabled = true;
  }

  function isPlayerUnderwater() {
    return WATER_Y - groundHeightAt(game.player.posX, game.player.posZ) > PLAYER_HEIGHT;
  }

  function isNearWindsurf() {
    return Boolean(
      game.windsurf &&
      !game.windsurf.riding &&
      game.submergedTime === 0 &&
      !isPlayerUnderwater() &&
      dist2D(game.player, game.windsurf) < ENTER_CAR_DISTANCE
    );
  }

  function isNearColaVendor() {
    return dist2D(game.player, COLA_VENDOR_POS) < ENTER_CAR_DISTANCE + 1.0;
  }

  function isNearParamotor() {
    if (!game.paramotor || game.paramotor.riding) return false;
    const clearance = game.paramotor.posY - groundHeightAt(game.paramotor.posX, game.paramotor.posZ);
    return clearance < 4.5 && dist2D(game.player, game.paramotor) < 5.5;
  }

  function findNearbyCar() {
    let bestCar = null;
    let bestDist = ENTER_CAR_DISTANCE;
    for (let carIdx = 0; carIdx < game.cars.length; carIdx++) {
      const candidate = game.cars[carIdx];
      const distance = dist2D(game.player, candidate);
      if (candidate.kind !== 'wreck' && distance < bestDist && Math.abs(candidate.speed) < ENTER_CAR_MAX_SPEED) {
        bestCar = candidate;
        bestDist = distance;
      }
    }
    return bestCar;
  }

  function findAvailableInteraction() {
    if (getActiveRide() || !game.player) return null;
    const nearbyCar = findNearbyCar();
    if (nearbyCar) {
      return { kind: nearbyCar.police ? 'copCar' : 'car', car: nearbyCar };
    }
    if (isNearColaVendor()) return { kind: 'cola', car: null };
    if (isNearWindsurf()) return { kind: 'windsurf', car: null };
    if (isNearParamotor()) return { kind: 'paramotor', car: null };
    return null;
  }

  // Collision & line-of-sight helpers.
  const HIT_X = 1;
  const HIT_Z = 2;

  function moveWithSolidAxes(entity, deltaX, deltaZ, radius, solidFn) {
    const moveDist = Math.hypot(deltaX, deltaZ);
    if (moveDist <= radius) {
      let hits = 0;
      if (!solidFn(entity.posX + deltaX, entity.posZ, radius)) entity.posX += deltaX;
      else hits |= HIT_X;
      if (!solidFn(entity.posX, entity.posZ + deltaZ, radius)) entity.posZ += deltaZ;
      else hits |= HIT_Z;
      return hits;
    }
    const stepCount = Math.ceil(moveDist / radius);
    const stepX = deltaX / stepCount;
    const stepZ = deltaZ / stepCount;
    let hits = 0;
    for (let stepIdx = 0; stepIdx < stepCount; stepIdx++) {
      if ((hits & HIT_X) === 0) {
        if (!solidFn(entity.posX + stepX, entity.posZ, radius)) entity.posX += stepX;
        else hits |= HIT_X;
      }
      if ((hits & HIT_Z) === 0) {
        if (!solidFn(entity.posX, entity.posZ + stepZ, radius)) entity.posZ += stepZ;
        else hits |= HIT_Z;
      }
      if (hits === (HIT_X | HIT_Z)) break;
    }
    return hits;
  }

  function moveWithCollisionAxes(car, deltaX, deltaZ, radius) {
    const bottomY = carFloorY(car) + car.lift;
    return moveWithSolidAxes(car, deltaX, deltaZ, radius, (posX, posZ, testRadius) => isCarSolid(posX, posZ, testRadius, bottomY));
  }

  function moveWithCollision(car, deltaX, deltaZ, radius) {
    return moveWithCollisionAxes(car, deltaX, deltaZ, radius) !== 0;
  }

  function hasLineOfSightCoords(fromX, fromZ, toX, toZ, radius) {
    const distance = Math.hypot(toX - fromX, toZ - fromZ);
    const steps = Math.ceil(distance / 2);
    for (let stepIdx = 1; stepIdx <= steps; stepIdx++) {
      const share = stepIdx / steps;
      if (isSolid(lerp(fromX, toX, share), lerp(fromZ, toZ, share), radius)) return false;
    }
    return true;
  }

  function nearestRoad(coord, worldEnd) {
    return clamp(Math.round(coord / BLOCK_STEP) * BLOCK_STEP, 0, worldEnd);
  }

  // Preallocated waypoint scratch slots avoid per-cop object/array allocation every physics step.
  const WAYPOINT_CANDIDATES = Array.from({ length: 6 }, () => ({ posX: 0, posZ: 0 }));

  function setSnapToStreet(point, outSlot) {
    const roadX = nearestRoad(point.posX, WORLD_END_X);
    const roadZ = nearestRoad(point.posZ, WORLD_END_Z);
    if (Math.abs(roadX - point.posX) < Math.abs(roadZ - point.posZ)) {
      outSlot.posX = roadX;
      outSlot.posZ = point.posZ;
    } else {
      outSlot.posX = point.posX;
      outSlot.posZ = roadZ;
    }
  }

  function findWaypoint(fromPt, toPt) {
    if (hasLineOfSightCoords(fromPt.posX, fromPt.posZ, toPt.posX, toPt.posZ, 1)) return toPt;
    const snapTo = WAYPOINT_CANDIDATES[0];
    const cornerTo = WAYPOINT_CANDIDATES[1];
    const crossA = WAYPOINT_CANDIDATES[2];
    const crossB = WAYPOINT_CANDIDATES[3];
    const cornerFrom = WAYPOINT_CANDIDATES[4];
    const snapFrom = WAYPOINT_CANDIDATES[5];

    setSnapToStreet(fromPt, snapFrom);
    setSnapToStreet(toPt, snapTo);
    cornerFrom.posX = nearestRoad(snapFrom.posX, WORLD_END_X);
    cornerFrom.posZ = nearestRoad(snapFrom.posZ, WORLD_END_Z);
    cornerTo.posX = nearestRoad(snapTo.posX, WORLD_END_X);
    cornerTo.posZ = nearestRoad(snapTo.posZ, WORLD_END_Z);
    crossA.posX = cornerTo.posX;
    crossA.posZ = cornerFrom.posZ;
    crossB.posX = cornerFrom.posX;
    crossB.posZ = cornerTo.posZ;

    for (let candIdx = 0; candIdx < WAYPOINT_CANDIDATES.length; candIdx++) {
      const candidate = WAYPOINT_CANDIDATES[candIdx];
      if (dist2D(fromPt, candidate) > 2 && hasLineOfSightCoords(fromPt.posX, fromPt.posZ, candidate.posX, candidate.posZ, 1)) {
        return candidate;
      }
    }
    return cornerFrom;
  }

  // Heat, fines, wasted states, and Test Mode cheats.
  function addHeat() {
    if (game.demo) return;
    game.heat = Math.min(MAX_HEAT, game.heat + 1);
    game.unseenTime = 0;
  }

  function removeFromPursuit(car) {
    const copIdx = game.cops.indexOf(car);
    if (copIdx !== -1) game.cops.splice(copIdx, 1);
    resetNpcReverse(car);
  }

  function spawnCopNear(target) {
    let closestCop = null;
    let bestDist = Infinity;
    for (let idx = 0; idx < game.policeFleet.length; idx++) {
      const copCar = game.policeFleet[idx];
      if (copCar.kind !== 'cop' || game.cops.includes(copCar)) continue;
      const distance = dist2D(copCar, target);
      if (distance < bestDist) {
        closestCop = copCar;
        bestDist = distance;
      }
    }
    if (closestCop) game.cops.push(closestCop);
  }

  function endPursuit() {
    for (let copIdx = 0; copIdx < game.cops.length; copIdx++) {
      const copCar = game.cops[copIdx];
      copCar.speed = 0;
      resetNpcReverse(copCar);
    }
    game.cops.length = 0;
  }

  function markWreck(car) {
    if (car.kind === 'wreck') return;
    removeFromPursuit(car);
    car.kind = 'wreck';
    car.coastTurn = null;
    resetNpcReverse(car);
    car.color = shade(car.color, WRECK_COLOR_FACTOR);
  }

  function deductCash(amount, reasonText) {
    if (game.demo || game.wasted || game.celebration || amount <= 0) return 0;
    game.cash -= amount;
    if (!game.cheatUsedInRun) persistSavedCash(game.cash);
    if (reasonText) say(`${reasonText} (-$${amount})`, NOTE_SECONDS);
    return amount;
  }

  function beginWasted() {
    if (game.wasted || cheats.noCrash) return;
    game.wasted = { remaining: WASTED_SECONDS };
    if (game.car) game.car.speed = 0;
    clearAllInput();
    sound.cue('wasted');
  }

  function finishWasted() {
    game.wasted = null;
    if (!game.cheatUsedInRun) persistSavedCash(0);
    resetGame();
    game.cash = 0;
    say('Game over.', NOTE_SECONDS);
  }

  function wreckPlayerCar(impactSpeed) {
    markWreck(game.car);
    if (impactSpeed >= WASTED_IMPACT) {
      beginWasted();
      return;
    }
    const lost = deductCash(TOTAL_CAR_FINE, null);
    const fineSuffix = lost > 0 ? ` (-$${lost})` : '';
    const exitHint = input.touch.enabled
      ? `Car totaled${fineSuffix}. Tap Exit to get out.`
      : `Car totaled${fineSuffix}. Press E to get out.`;
    say(exitHint, 5);
  }

  // A car driven into the sea is totaled with no fine, and the water stops it; Test Mode and Demo mode do not total cars.
  function floodCar(car, deltaSeconds) {
    car.speed = slowBy(car.speed, CAR_WATER_DECEL * deltaSeconds);
    if (car.kind === 'wreck' || cheats.noCrash || game.demo) return;
    markWreck(car);
    const exitHint = input.touch.enabled
      ? 'Engine flooded. Tap Exit to get out.'
      : 'Engine flooded. Press E to get out.';
    say(exitHint, 5);
  }

  function findClosestCarForGodMode(wantSlick) {
    let bestCar = null;
    let bestDist = Infinity;
    for (let carIdx = 0; carIdx < game.cars.length; carIdx++) {
      const candidate = game.cars[carIdx];
      if (candidate.kind === 'wreck' || candidate.police) continue;
      if (Boolean(candidate.slick) !== wantSlick) continue;
      const distance = dist2D(game.player, candidate);
      if (distance < bestDist) {
        bestDist = distance;
        bestCar = candidate;
      }
    }
    return bestCar;
  }

  function putPlayerInClosestFastCar() {
    if (game.demo || game.wasted) return 'none';
    game.interactQueued = false;
    if (game.windsurf) {
      game.windsurf.riding = false;
      game.windsurf.speed = 0;
    }
    if (game.paramotor) {
      game.paramotor.riding = false;
      game.paramotor.speed = 0;
      game.paramotor.velY = 0;
    }
    game.noteUntil = 0;
    let targetCar = findClosestCarForGodMode(true);
    let carType = 'slick';
    if (!targetCar) {
      targetCar = findClosestCarForGodMode(false);
      carType = targetCar ? 'regular' : 'none';
    }
    if (!targetCar) return carType;
    const switchingCar = game.car !== targetCar;
    if (game.car && switchingCar && game.car.kind !== 'wreck') {
      game.car.kind = 'parked';
    }
    removeFromPursuit(targetCar);
    targetCar.kind = 'player';
    targetCar.coastTurn = null;
    resetNpcReverse(targetCar);
    targetCar.speed = 0;
    targetCar.slip = 0;
    targetCar.driveMode = 'N';
    if (switchingCar) {
      game.car = targetCar;
      sound.door(true);
    }
    game.player.posX = targetCar.posX;
    game.player.posZ = targetCar.posZ;
    game.player.yaw = targetCar.yaw;
    game.camYaw = targetCar.yaw;
    game.camOrbit = 0;
    game.camEye = null;
    return carType;
  }

  function setCheat(enabled) {
    if (game.celebration) return;
    cheats.noCrash = enabled;
    if (enabled && !game.demo) game.cheatUsedInRun = true;
    if (enabled) game.cash = CHEAT_CASH;
    const carType = enabled ? putPlayerInClosestFastCar() : null;
    const suffix = enabled && (carType === 'regular' || carType === 'none') ? '. No fast cars left.' : '';
    say(`Test Mode ${enabled ? 'on' : 'off'}${suffix}`, CHEAT_NOTE_SECONDS);
  }

  function turnCheatOff() {
    setCheat(false);
  }

  let cheatTyped = '';
  function trackCheatKey(keyEvent) {
    if (game.celebration || getPlayLockState(Date.now()) !== null) return false;
    if (keyEvent.repeat || keyEvent.key.length !== 1) return false;
    cheatTyped = (cheatTyped + keyEvent.key.toLowerCase()).slice(-CHEAT_WORD.length);
    if (cheatTyped === CHEAT_WORD) {
      cheatTyped = '';
      setCheat(!cheats.noCrash);
      return true;
    }
    return false;
  }

  const cheatTapTimes = [];
  function recordCheatTap() {
    if (game.celebration || getPlayLockState(Date.now()) !== null) return;
    const nowMs = performance.now();
    cheatTapTimes.push(nowMs);
    while (cheatTapTimes.length > CHEAT_TAP_COUNT) cheatTapTimes.shift();
    if (cheatTapTimes.length === CHEAT_TAP_COUNT && nowMs - cheatTapTimes[0] <= CHEAT_TAP_WINDOW_MS) {
      cheatTapTimes.length = 0;
      if (!cheats.noCrash) setCheat(true);
    }
  }

  // Scripted south-shore Demo chase choreography.
  const DEMO_SATELLITE_FROM = 5.5;
  const DEMO_ROADSIDE_FROM = 8;
  const DEMO_MAX_SECONDS = 30;
  const DEMO_PLANNED_DECEL = 0.8 * GRAVITY;
  const DEMO_LANE_OFFSET = 3.4;
  const DEMO_ROUTE_CLEARANCE = 9;
  const DEMO_CORNER_RADIUS = 24;
  const DEMO_START_STRAIGHT = 40;
  const DEMO_END = { posX: WORLD_END_X, posZ: DEMO_LANE_OFFSET };
  const DEMO_ROADSIDE_EYE = { posX: 6 * BLOCK_STEP, posY: 2.2, posZ: -11 };
  const DEMO_CUT_PAST = 6;
  const DEMO_SIDE_ROAD_X = 2 * BLOCK_STEP;
  const DEMO_POLICE = [
    { behind: 15 },
    { behind: 27 },
    { joinLaneX: DEMO_SIDE_ROAD_X + DEMO_LANE_OFFSET },
  ];
  const DEMO_POLICE_ACCEL = 0.6 * GRAVITY;
  const DEMO_POLICE_TOP_SPEED = 100 * MPH_TO_MPS;
  const DEMO_POLICE_PLANNED_DECEL = 0.8 * GRAVITY;
  const DEMO_CORNER_STEP = 2;
  const DEMO_POLICE_MIN_GAP = 12;
  const DEMO_POLICE_SPACING = 10;
  const DEMO_LANE_ENTRY_CLEARANCE = 3;
  const DEMO_PASS_OFFSET = 2 * DEMO_LANE_OFFSET;
  const DEMO_PASS_FULL = 8;
  const DEMO_PASS_RAMP = 55;
  const DEMO_PREDICTION_STEP = 1 / 240;
  const DEMO_CHASE_ORBIT = 150 * Math.PI / 180;
  const DEMO_CORNER_SPEED = Math.sqrt(TIRE_GRIP_G * GRAVITY * DEMO_CORNER_RADIUS);
  const demoState = { trail: [], joinStraight: 0, police: [], passed: new Set() };

  function demoCornerPoint(laneX, straightLen, arcDist) {
    const radius = DEMO_CORNER_RADIUS;
    const turnZ = DEMO_LANE_OFFSET + radius;
    const totalLen = straightLen + Math.PI * radius / 2;
    if (arcDist <= straightLen) {
      return { posX: laneX, posZ: turnZ + straightLen - arcDist, yaw: Math.PI, length: totalLen };
    }
    const theta = Math.PI + Math.min(arcDist - straightLen, totalLen - straightLen) / radius;
    const centerX = laneX + radius;
    return {
      posX: centerX + radius * Math.cos(theta),
      posZ: turnZ + radius * Math.sin(theta),
      yaw: Math.atan2(-Math.sin(theta), Math.cos(theta)),
      length: totalLen,
    };
  }

  function demoRoadDistance(posX) {
    const corner = demoCornerPoint(DEMO_LANE_OFFSET, DEMO_START_STRAIGHT, Infinity);
    return corner.length + (posX - corner.posX);
  }

  function demoCarDistance() {
    const lastPt = demoState.trail[demoState.trail.length - 1];
    return lastPt.dist + Math.hypot(game.car.posX - lastPt.posX, game.car.posZ - lastPt.posZ);
  }

  function demoSlickTime(targetDist) {
    let speed = DEMO_CORNER_SPEED;
    let covered = 0;
    let elapsed = 0;
    while (covered < targetDist) {
      speed = Math.min(SLICK_CAR_ENGINE.topSpeed, speed + engineAccel(SLICK_CAR_ENGINE, speed, false) * DEMO_PREDICTION_STEP);
      covered += speed * DEMO_PREDICTION_STEP;
      elapsed += DEMO_PREDICTION_STEP;
    }
    return elapsed;
  }

  function demoRoadsideEye() {
    return game.demo && game.time >= DEMO_ROADSIDE_FROM ? DEMO_ROADSIDE_EYE : null;
  }

  function demoFinished() {
    if (game.time >= DEMO_MAX_SECONDS) return true;
    const isPassingCamera = vehicle => Math.abs(vehicle.posZ) < BLOCK_STEP / 2 && vehicle.posX > DEMO_ROADSIDE_EYE.posX + DEMO_CUT_PAST;
    if (isPassingCamera(game.car)) demoState.passed.add(game.car);
    for (let copIdx = 0; copIdx < game.cops.length; copIdx++) {
      if (demoState.police[copIdx].phase === 'chasing' && isPassingCamera(game.cops[copIdx])) {
        demoState.passed.add(game.cops[copIdx]);
      }
    }
    return demoState.passed.size === 1 + game.cops.length;
  }

  function demoTrailPoint(distanceBehind) {
    const trail = demoState.trail;
    const lastPt = trail[trail.length - 1];
    const wanted = demoCarDistance() - distanceBehind;
    if (wanted <= trail[0].dist) return { posX: trail[0].posX, posZ: trail[0].posZ, yaw: trail[0].yaw };
    if (wanted >= lastPt.dist) return { posX: lastPt.posX, posZ: lastPt.posZ, yaw: lastPt.yaw };
    let lowIdx = 0;
    let highIdx = trail.length - 1;
    while (highIdx - lowIdx > 1) {
      const midIdx = (lowIdx + highIdx) >> 1;
      if (trail[midIdx].dist <= wanted) lowIdx = midIdx;
      else highIdx = midIdx;
    }
    const fromPt = trail[lowIdx];
    const toPt = trail[highIdx];
    const share = (wanted - fromPt.dist) / (toPt.dist - fromPt.dist);
    return {
      posX: lerp(fromPt.posX, toPt.posX, share),
      posZ: lerp(fromPt.posZ, toPt.posZ, share),
      yaw: fromPt.yaw + angleDiff(fromPt.yaw, toPt.yaw) * share,
    };
  }

  function demoCornerLimit(behind, speed) {
    const lookAhead = Math.min(behind - DEMO_CORNER_STEP, speed * speed / (2 * DEMO_POLICE_PLANNED_DECEL) + 20);
    let speedLimit = Infinity;
    let prevPt = demoTrailPoint(behind);
    for (let ahead = DEMO_CORNER_STEP; ahead <= lookAhead; ahead += DEMO_CORNER_STEP) {
      const nextPt = demoTrailPoint(behind - ahead);
      const curvature = Math.abs(angleDiff(prevPt.yaw, nextPt.yaw)) / DEMO_CORNER_STEP;
      if (curvature > 0.001) {
        const cornerSpeed = Math.sqrt(TIRE_GRIP_G * GRAVITY / curvature);
        const brakingRoom = ahead - DEMO_CORNER_STEP;
        speedLimit = Math.min(speedLimit, Math.sqrt(cornerSpeed * cornerSpeed + 2 * DEMO_POLICE_PLANNED_DECEL * brakingRoom));
      }
      prevPt = nextPt;
    }
    return speedLimit;
  }

  function demoPassOffset(gapAlong) {
    const outside = Math.abs(gapAlong) - DEMO_PASS_FULL;
    if (outside <= 0) return DEMO_PASS_OFFSET;
    if (outside >= DEMO_PASS_RAMP) return 0;
    return DEMO_PASS_OFFSET * (1 + Math.cos(Math.PI * outside / DEMO_PASS_RAMP)) / 2;
  }

  function updateDemoPolice(deltaSeconds) {
    const leadCar = game.car;
    const lastPt = demoState.trail[demoState.trail.length - 1];
    const stepDist = Math.hypot(leadCar.posX - lastPt.posX, leadCar.posZ - lastPt.posZ);
    if (stepDist >= 0.5) {
      demoState.trail.push({ posX: leadCar.posX, posZ: leadCar.posZ, yaw: leadCar.yaw, dist: lastPt.dist + stepDist });
    }
    const carDistance = demoCarDistance();
    for (let idx = 0; idx < DEMO_POLICE.length; idx++) {
      const spec = DEMO_POLICE[idx];
      const copState = demoState.police[idx];
      if (copState.phase !== 'joining') continue;
      copState.arcDist += copState.speed * deltaSeconds;
      const turnEnd = demoCornerPoint(spec.joinLaneX, demoState.joinStraight, Infinity);
      if (copState.arcDist >= turnEnd.length) {
        const roadDistance = demoRoadDistance(turnEnd.posX) + (copState.arcDist - turnEnd.length);
        copState.phase = 'chasing';
        copState.behind = carDistance - roadDistance;
      }
    }
    const carLeader = { behind: 0, speed: leadCar.speed, gap: DEMO_POLICE_MIN_GAP };
    const startersAhead = [carLeader];
    const chasing = demoState.police
      .filter(copState => copState.phase === 'chasing')
      .sort((firstState, secondState) => firstState.behind - secondState.behind);

    for (let idx = 0; idx < chasing.length; idx++) {
      const copState = chasing[idx];
      const specIdx = demoState.police.indexOf(copState);
      const joined = DEMO_POLICE[specIdx].joinLaneX !== undefined;
      const leaders = joined ? [carLeader] : startersAhead;
      let nearestLeader = leaders[0];
      for (let leaderIdx = 1; leaderIdx < leaders.length; leaderIdx++) {
        const candidate = leaders[leaderIdx];
        if (candidate.behind < copState.behind && candidate.behind > nearestLeader.behind) {
          nearestLeader = candidate;
        }
      }
      const room = Math.max(0, copState.behind - nearestLeader.behind - nearestLeader.gap);
      const followLimit = Math.sqrt(nearestLeader.speed * nearestLeader.speed + 2 * DEMO_POLICE_PLANNED_DECEL * room);
      const limit = Math.min(DEMO_POLICE_TOP_SPEED, demoCornerLimit(copState.behind, copState.speed), followLimit);
      copState.speed = approachSpeed(copState.speed, limit, DEMO_POLICE_ACCEL, BRAKE_DECEL, deltaSeconds);
      copState.behind += (leadCar.speed - copState.speed) * deltaSeconds;
      if (copState.behind < nearestLeader.behind + nearestLeader.gap) {
        copState.behind = nearestLeader.behind + nearestLeader.gap;
        copState.speed = Math.min(copState.speed, nearestLeader.speed);
      }
      if (!joined) {
        startersAhead.push({ behind: copState.behind, speed: copState.speed, gap: DEMO_POLICE_SPACING });
      }
    }

    const joinIndex = DEMO_POLICE.findIndex(spec => spec.joinLaneX !== undefined);
    const placeOnPath = copIdx => {
      const copState = demoState.police[copIdx];
      return copState.phase === 'joining'
        ? demoCornerPoint(DEMO_POLICE[joinIndex].joinLaneX, demoState.joinStraight, copState.arcDist)
        : demoTrailPoint(copState.behind);
    };
    const joinerPt = placeOnPath(joinIndex);
    for (let copIdx = 0; copIdx < game.cops.length; copIdx++) {
      const copCar = game.cops[copIdx];
      const point = copIdx === joinIndex ? joinerPt : placeOnPath(copIdx);
      if (copIdx !== joinIndex && Math.abs(joinerPt.posZ) < WORLD_PAD) {
        const lateral = demoPassOffset(joinerPt.posX - point.posX);
        const slope = demoPassOffset(joinerPt.posX - point.posX - 1) - lateral;
        point.posX += Math.cos(point.yaw) * lateral;
        point.posZ -= Math.sin(point.yaw) * lateral;
        point.yaw += Math.atan(slope);
      }
      copCar.posX = point.posX;
      copCar.posZ = point.posZ;
      copCar.yaw = point.yaw;
      copCar.speed = demoState.police[copIdx].speed;
    }
  }

  function startDemo() {
    game.demo = true;
    STA.checkForUpdate(false);
    const leadCar = game.cars[0];
    const startPt = demoCornerPoint(DEMO_LANE_OFFSET, DEMO_START_STRAIGHT, Infinity);
    Object.assign(leadCar, {
      kind: 'player',
      slick: true,
      posX: startPt.posX,
      posZ: startPt.posZ,
      yaw: startPt.yaw,
      speed: DEMO_CORNER_SPEED,
      slip: 0,
      spinRate: 0,
      coastTurn: null,
    });
    game.car = leadCar;

    const joinSpec = DEMO_POLICE.find(spec => spec.joinLaneX !== undefined);
    const radius = DEMO_CORNER_RADIUS;
    const entryAngle = Math.asin((radius - DEMO_LANE_ENTRY_CLEARANCE) / radius);
    const entryX = joinSpec.joinLaneX + radius - radius * Math.cos(entryAngle);
    const joinTime = demoSlickTime(entryX + DEMO_POLICE_MIN_GAP - startPt.posX);
    demoState.joinStraight = DEMO_CORNER_SPEED * joinTime - radius * entryAngle;
    if (demoState.joinStraight < 0) {
      throw new Error(`demo: joining police car turn exceeds ${joinTime.toFixed(2)} s lead run`);
    }

    const turnZ = DEMO_LANE_OFFSET + DEMO_CORNER_RADIUS;
    const routeSegments = [
      [{ posX: 0, posZ: turnZ + DEMO_START_STRAIGHT }, { posX: 0, posZ: 0 }],
      [{ posX: 0, posZ: 0 }, { posX: WORLD_END_X, posZ: 0 }],
      [{ posX: DEMO_SIDE_ROAD_X, posZ: turnZ + demoState.joinStraight }, { posX: DEMO_SIDE_ROAD_X, posZ: 0 }],
    ];
    const nearDemoRoad = otherCar => routeSegments.some(([fromSeg, toSeg]) => {
      const alongX = Math.abs(toSeg.posX - fromSeg.posX) > Math.abs(toSeg.posZ - fromSeg.posZ);
      const lo = alongX ? Math.min(fromSeg.posX, toSeg.posX) : Math.min(fromSeg.posZ, toSeg.posZ);
      const hi = alongX ? Math.max(fromSeg.posX, toSeg.posX) : Math.max(fromSeg.posZ, toSeg.posZ);
      const along = alongX ? otherCar.posX : otherCar.posZ;
      const across = alongX ? Math.abs(otherCar.posZ - fromSeg.posZ) : Math.abs(otherCar.posX - fromSeg.posX);
      return along > lo - DEMO_ROUTE_CLEARANCE && along < hi + DEMO_ROUTE_CLEARANCE && across < DEMO_ROUTE_CLEARANCE;
    });
    game.cars = game.cars.filter(otherCar => otherCar === leadCar || otherCar.kind !== 'traffic' || !nearDemoRoad(otherCar));

    demoState.trail = [];
    for (let arcPos = 0; arcPos < startPt.length; arcPos += 0.5) {
      const pt = demoCornerPoint(DEMO_LANE_OFFSET, DEMO_START_STRAIGHT, arcPos);
      demoState.trail.push({ posX: pt.posX, posZ: pt.posZ, yaw: pt.yaw, dist: arcPos });
    }
    demoState.trail.push({ posX: startPt.posX, posZ: startPt.posZ, yaw: startPt.yaw, dist: startPt.length });

    game.cops = game.policeFleet.slice(0, DEMO_POLICE.length);
    for (let idx = 0; idx < game.cops.length; idx++) game.cops[idx].kind = 'cop';
    demoState.police = DEMO_POLICE.map(spec => spec.joinLaneX !== undefined
      ? { phase: 'joining', arcDist: 0, behind: 0, speed: DEMO_CORNER_SPEED }
      : { phase: 'chasing', arcDist: 0, behind: spec.behind, speed: DEMO_CORNER_SPEED });
    updateDemoPolice(0);
    demoState.passed = new Set();
    game.camMode = CAMERA_MODE_CHASE;
    game.camOrbit = DEMO_CHASE_ORBIT;
    game.camYaw = leadCar.yaw;
    game.camEye = null;
  }

  function demoDrive(car) {
    const demoCamMode = game.time >= DEMO_SATELLITE_FROM && game.time < DEMO_ROADSIDE_FROM ? CAMERA_MODE_AERIAL : CAMERA_MODE_CHASE;
    if (demoCamMode !== game.camMode) {
      game.camMode = demoCamMode;
      game.camEye = null;
      game.camOrbit = 0;
    }
    const allowedSpeed = Math.sqrt(2 * DEMO_PLANNED_DECEL * Math.max(0, DEMO_END.posX - car.posX));
    const headingError = angleDiff(car.yaw, Math.atan2(DEMO_END.posX - car.posX, DEMO_END.posZ - car.posZ));
    return {
      steer: clamp(-headingError * 2.5, -1, 1),
      throttle: car.speed < allowedSpeed - 0.5 ? 1 : 0,
      brake: car.speed > allowedSpeed + 0.5,
    };
  }

  // Dynamic entity spatial grids and reusable query buffers.
  const MOVER_CELL = 16;
  const MOVER_QUERY_PAD = 2.5;
  const gridBounds = [MOVER_CELL, -WORLD_PAD, -WORLD_PAD, WORLD_END_X + WORLD_PAD, WORLD_END_Z + WORLD_PAD];
  const carGrid = createPointGrid(...gridBounds);
  const pedGrid = createPointGrid(...gridBounds);
  const lampGrid = createPointGrid(...gridBounds);

  const nearCarsAhead = [];
  const nearCarsForTurn = [];
  const nearCarsForCop = [];
  const nearCarsForPerson = [];
  const nearPedsForPerson = [];
  const nearPedsForCar = [];
  const nearLamps = [];

  let trackSpectators = null;

  function queryAround(grid, posX, posZ, reach, outList) {
    return grid.query(posX - reach, posZ - reach, posX + reach, posZ + reach, outList);
  }

  function indexLamps() {
    lampGrid.clear();
    for (let idx = 0; idx < game.lamps.length; idx++) {
      lampGrid.insert(game.lamps[idx]);
    }
  }

  function anyVehicleNearTrack() {
    if (game.car && game.car.posX >= TRACK_START_X - SPECTATOR_TRACK_AREA_MARGIN) return true;
    for (let copIdx = 0; copIdx < game.cops.length; copIdx++) {
      if (game.cops[copIdx].posX >= TRACK_START_X - SPECTATOR_TRACK_AREA_MARGIN) return true;
    }
    if (game.player && !getActiveRide() && game.player.posX >= TRACK_START_X - SPECTATOR_TRACK_AREA_MARGIN) {
      return true;
    }
    return false;
  }

  function indexMovers() {
    carGrid.clear();
    for (let idx = 0; idx < game.cars.length; idx++) {
      carGrid.insert(game.cars[idx]);
    }
    pedGrid.clear();
    for (let idx = 0; idx < game.peds.length; idx++) {
      pedGrid.insert(game.peds[idx]);
    }
    // Track spectators stand inside the east raceway infield; skip inserting 100
    // static points into pedGrid when no actor or police vehicle is near the track.
    if (trackSpectators && anyVehicleNearTrack()) {
      for (let idx = 0; idx < trackSpectators.length; idx++) {
        pedGrid.insert(trackSpectators[idx]);
      }
    }
  }

  function carClearance(personX, personZ, carX, carZ, sinYaw, cosYaw) {
    const deltaX = personX - carX;
    const deltaZ = personZ - carZ;
    if (Math.abs(deltaX) > CAR_CLEARANCE_REACH || Math.abs(deltaZ) > CAR_CLEARANCE_REACH) return Infinity;
    return Math.max(Math.abs(deltaX * sinYaw + deltaZ * cosYaw) - 2.65, Math.abs(deltaX * cosYaw - deltaZ * sinYaw) - 1.5);
  }

  function launchPerson(person, car, impact, sideOffset) {
    const travel = car.yaw + (car.slip || 0);
    const strength = clamp(impact, 0, 45);
    const push = Math.sign(car.speed) * strength * 0.38;
    person.air = {
      jump: false,
      relY: 0,
      worldY: groundHeightAt(person.posX, person.posZ),
      velX: Math.sin(travel) * push,
      velZ: Math.cos(travel) * push,
      velY: strength * 0.24,
      spin: (sideOffset < 0 ? -1 : 1) * strength * 0.162,
      fatal: false,
      impactSpeed: 0,
    };
    person.moving = false;
  }

  function startAutoJump(person, startY, targetY, speed) {
    const jumpSpeed = Math.max(speed, AUTO_JUMP_MIN_SPEED);
    const launchVy = Math.sqrt(2 * GRAVITY * (targetY - startY + AUTO_JUMP_CLEARANCE));
    person.air = {
      jump: true,
      relY: 0,
      worldY: startY,
      velX: Math.sin(person.yaw) * jumpSpeed,
      velZ: Math.cos(person.yaw) * jumpSpeed,
      velY: launchVy,
      spin: 0,
      fatal: false,
      impactSpeed: 0,
    };
    person.moving = false;
  }

  function flightYawOrFallback(velX, velZ, fallbackYaw) {
    return Math.hypot(velX, velZ) > MIN_FLIGHT_DIRECTION_SPEED
      ? Math.atan2(velX, velZ)
      : fallbackYaw;
  }

  function advanceAir(person, deltaSeconds) {
    const air = person.air;
    if (air.jump) {
      if (!isSolid(person.posX + air.velX * deltaSeconds, person.posZ, PLAYER_RADIUS)) {
        person.posX += air.velX * deltaSeconds;
      }
      if (!isSolid(person.posX, person.posZ + air.velZ * deltaSeconds, PLAYER_RADIUS)) {
        person.posZ += air.velZ * deltaSeconds;
      }
      air.velY -= GRAVITY * deltaSeconds;
      air.worldY += air.velY * deltaSeconds;
      const floorY = groundHeightAt(person.posX, person.posZ);
      air.relY = Math.max(0, air.worldY - floorY);
      if (air.velY <= 0 && air.worldY <= floorY) {
        person.air = null;
        return true;
      }
      return false;
    }
    const airRadius = person === game.player ? PLAYER_RADIUS : PED_RADIUS;
    moveWithSolidAxes(person, air.velX * deltaSeconds, air.velZ * deltaSeconds, airRadius, isSolid);
    person.yaw += air.spin * deltaSeconds;
    air.velY = Math.max(-55, air.velY - GRAVITY * deltaSeconds);
    air.worldY += air.velY * deltaSeconds;
    const floorY = groundHeightAt(person.posX, person.posZ);
    const landingY = Math.max(floorY, WATER_Y);
    air.relY = Math.max(0, air.worldY - floorY);
    if (air.velY > 0 || air.worldY > landingY) return false;
    person.air = null;
    if (person === game.player) {
      person.yaw = game.camYaw + game.camOrbit;
      game.camYaw = person.yaw;
      game.camOrbit = 0;
    }
    if (person === game.player && air.fatal) {
      sound.crash(game.time, air.impactSpeed || WASTED_IMPACT, false);
      if (!cheats.noCrash) {
        beginWasted();
        return true;
      }
    }
    person.getUpAt = game.time + 0.55;
    return true;
  }

  function personBlocksCar(person, car, testX, testZ, sinYaw, cosYaw, prevSin, prevCos) {
    return !person.air &&
      carClearance(person.posX, person.posZ, testX, testZ, sinYaw, cosYaw) <
      Math.min(0, carClearance(person.posX, person.posZ, car.posX, car.posZ, prevSin, prevCos));
  }

  function peopleBlockCar(car, testX, testZ, headingAngle) {
    const sinYaw = Math.sin(headingAngle);
    const cosYaw = Math.cos(headingAngle);
    const prevSin = Math.sin(car.yaw);
    const prevCos = Math.cos(car.yaw);
    const peds = queryAround(pedGrid, testX, testZ, CAR_CLEARANCE_REACH + MOVER_QUERY_PAD, nearPedsForCar);
    for (let idx = 0; idx < peds.length; idx++) {
      if (personBlocksCar(peds[idx], car, testX, testZ, sinYaw, cosYaw, prevSin, prevCos)) return true;
    }
    const player = game.player;
    if (getActiveRide() || !personBlocksCar(player, car, testX, testZ, sinYaw, cosYaw, prevSin, prevCos)) {
      return false;
    }
    const deltaX = player.posX - car.posX;
    const deltaZ = player.posZ - car.posZ;
    const distance = Math.hypot(deltaX, deltaZ);
    const closing = distance > 0.01 ? car.speed * (deltaX * prevSin + deltaZ * prevCos) / distance : Math.abs(car.speed);
    if (closing < 3) return true;
    launchPerson(player, car, closing, deltaX * prevCos - deltaZ * prevSin);
    sound.crash(game.time, closing, false);
    if (closing >= PED_WASTED_IMPACT && !cheats.noCrash && !game.demo) {
      beginWasted();
    }
    return false;
  }

  function personTouches(person, other, testX, testZ) {
    if (other === person || other.air) return false;
    const nextDist = Math.hypot(testX - other.posX, testZ - other.posZ);
    return nextDist < PERSON_TOUCH_DISTANCE && nextDist < Math.hypot(person.posX - other.posX, person.posZ - other.posZ);
  }

  function personTouchesCar(person, car, testX, testZ) {
    if (Math.abs(testX - car.posX) > CAR_CLEARANCE_REACH || Math.abs(testZ - car.posZ) > CAR_CLEARANCE_REACH) {
      return false;
    }
    const sinYaw = Math.sin(car.yaw);
    const cosYaw = Math.cos(car.yaw);
    return carClearance(testX, testZ, car.posX, car.posZ, sinYaw, cosYaw) <
      Math.min(0, carClearance(person.posX, person.posZ, car.posX, car.posZ, sinYaw, cosYaw));
  }

  function personBlocked(person, testX, testZ, radius) {
    if (isSolid(testX, testZ, radius)) return true;
    if (!getActiveRide() && personTouches(person, game.player, testX, testZ)) return true;
    const peds = queryAround(pedGrid, testX, testZ, PERSON_TOUCH_DISTANCE + MOVER_QUERY_PAD, nearPedsForPerson);
    for (let idx = 0; idx < peds.length; idx++) {
      if (personTouches(person, peds[idx], testX, testZ)) return true;
    }
    const cars = queryAround(carGrid, testX, testZ, CAR_CLEARANCE_REACH + MOVER_QUERY_PAD, nearCarsForPerson);
    for (let idx = 0; idx < cars.length; idx++) {
      if (personTouchesCar(person, cars[idx], testX, testZ)) return true;
    }
    return false;
  }

  function movePerson(person, deltaX, deltaZ, radius) {
    let hit = false;
    if (deltaX) {
      if (personBlocked(person, person.posX + deltaX, person.posZ, radius)) hit = true;
      else person.posX += deltaX;
    }
    if (deltaZ) {
      if (personBlocked(person, person.posX, person.posZ + deltaZ, radius)) hit = true;
      else person.posZ += deltaZ;
    }
    return hit;
  }

  function buildDogs(peds) {
    const dogs = [];
    const count = Math.min(DOG_COUNT, peds.length);
    for (let dogIdx = 0; dogIdx < count; dogIdx++) {
      const owner = peds[dogIdx];
      const sinYaw = Math.sin(owner.yaw);
      const cosYaw = Math.cos(owner.yaw);
      const coat = DOG_COATS[dogIdx % DOG_COATS.length];
      dogs.push({
        owner,
        posX: owner.posX + sinYaw * DOG_LEAD_OFFSET + cosYaw * DOG_SIDE_OFFSET,
        posZ: owner.posZ + cosYaw * DOG_LEAD_OFFSET - sinYaw * DOG_SIDE_OFFSET,
        bodyColor: coat.body,
        earColor: coat.ear,
        stride: dogIdx * 1.1,
        yaw: owner.yaw,
      });
    }
    return dogs;
  }

  function updateDogs(deltaSeconds) {
    const activeCar = !game.demo && !game.wasted && !game.celebration && game.car && Math.abs(game.car.speed) >= 2
      ? game.car
      : null;
    const carSin = activeCar ? Math.sin(activeCar.yaw) : 0;
    const carCos = activeCar ? Math.cos(activeCar.yaw) : 0;
    for (let dogIdx = 0; dogIdx < game.dogs.length; dogIdx++) {
      const pup = game.dogs[dogIdx];
      if (activeCar) {
        const relX = pup.posX - activeCar.posX;
        const relZ = pup.posZ - activeCar.posZ;
        const forward = relX * carSin + relZ * carCos;
        const side = relX * carCos - relZ * carSin;
        if (Math.abs(forward) < 2.55 && Math.abs(side) < 1.35) {
          beginWasted();
          return;
        }
      }
      const owner = pup.owner;
      if (!owner) continue;
      const sinOwner = Math.sin(owner.yaw);
      const cosOwner = Math.cos(owner.yaw);
      const targetX = owner.posX + sinOwner * DOG_LEAD_OFFSET + cosOwner * DOG_SIDE_OFFSET;
      const targetZ = owner.posZ + cosOwner * DOG_LEAD_OFFSET - sinOwner * DOG_SIDE_OFFSET;
      const deltaX = targetX - pup.posX;
      const deltaZ = targetZ - pup.posZ;
      const distance = Math.hypot(deltaX, deltaZ);
      if (distance > 0.04) {
        const maxSpeed = Math.max(Math.abs(owner.speed) * 1.25, 2.8, distance * 3.2);
        const step = Math.min(distance, maxSpeed * deltaSeconds);
        pup.posX += (deltaX / distance) * step;
        pup.posZ += (deltaZ / distance) * step;
        pup.yaw = Math.atan2(deltaX, deltaZ);
        pup.stride += step * 5.2;
      } else {
        pup.yaw = owner.yaw;
      }
    }
  }

  function checkPlayerCarHitPerson(person, carSin, carCos, walkVx, walkVz, fineReason) {
    const car = game.car;
    const deltaX = person.posX - car.posX;
    const deltaZ = person.posZ - car.posZ;
    const forward = deltaX * carSin + deltaZ * carCos;
    const side = deltaX * carCos - deltaZ * carSin;
    if (Math.abs(forward) >= 2.65 || Math.abs(side) >= 1.5) return false;
    const travel = car.yaw + (car.slip || 0);
    const relVx = Math.sin(travel) * car.speed - walkVx;
    const relVz = Math.cos(travel) * car.speed - walkVz;
    const impact = clamp(Math.hypot(relVx, relVz), 3, 45);
    launchPerson(person, car, impact, side);
    sound.crash(game.time, impact, false);
    deductCash(HIT_PERSON_FINE, fineReason);
    return true;
  }

  function updatePedestrian(ped, deltaSeconds, carStrikesPeople, carSin, carCos) {
    if (ped.air) {
      if (advanceAir(ped, deltaSeconds)) {
        const axisPos = ped.horizontal ? ped.posX : ped.posZ;
        const worldEnd = ped.horizontal ? WORLD_END_X : WORLD_END_Z;
        ped.lo = Math.min(axisPos, clamp(axisPos - 14, 0, worldEnd));
        ped.hi = Math.max(axisPos, clamp(axisPos + 14, 0, worldEnd));
      }
      return;
    }
    if (game.time < ped.getUpAt) return;

    if (carStrikesPeople) {
      const walking = ped.moving ? ped.speed : 0;
      const walkVx = ped.horizontal ? walking : 0;
      const walkVz = ped.horizontal ? 0 : walking;
      if (checkPlayerCarHitPerson(ped, carSin, carCos, walkVx, walkVz, 'Hit pedestrian')) return;
    }

    ped.moving = true;
    const currentAxis = ped.horizontal ? ped.posX : ped.posZ;
    const step = clamp(currentAxis + ped.speed * deltaSeconds, ped.lo, ped.hi) - currentAxis;
    const hit = movePerson(ped, ped.horizontal ? step : 0, ped.horizontal ? 0 : step, PED_RADIUS);
    ped.moving = !hit && step !== 0;
    const nextAxis = ped.horizontal ? ped.posX : ped.posZ;
    if (ped.moving) ped.stride += 6 * deltaSeconds;
    if (hit || nextAxis <= ped.lo || nextAxis >= ped.hi) ped.speed *= -1;
    ped.yaw = ped.horizontal ? Math.sign(ped.speed) * Math.PI / 2 : (ped.speed < 0 ? Math.PI : 0);
  }

  function isInTrackArea(actor) {
    return actor.posX >= TRACK_START_X - SPECTATOR_TRACK_AREA_MARGIN
      && actor.posX <= WORLD_END_X + WORLD_PAD
      && actor.posZ >= -WORLD_PAD
      && actor.posZ <= WORLD_END_Z + WORLD_PAD;
  }

  function buildTrackSpectators() {
    const crowd = [];
    const specRng = createRng(cheats.noCrash ? SPECTATOR_SEED : randomSeed());
    const zSpan = TRACK_STRAIGHT_HALF_Z + SPECTATOR_INFIELD_RADIUS;
    let attempts = 0;
    while (crowd.length < SPECTATOR_COUNT && attempts < SPECTATOR_COUNT * 30) {
      attempts++;
      const posX = TRACK_CENTER_X + (specRng() * 2 - 1) * SPECTATOR_INFIELD_RADIUS;
      const posZ = TRACK_CENTER_Z + (specRng() * 2 - 1) * zSpan;
      const clampedZ = clamp(posZ, TRACK_CENTER_Z - TRACK_STRAIGHT_HALF_Z, TRACK_CENTER_Z + TRACK_STRAIGHT_HALF_Z);
      const deltaX = posX - TRACK_CENTER_X;
      const deltaZ = posZ - clampedZ;
      if (Math.hypot(deltaX, deltaZ) > SPECTATOR_INFIELD_RADIUS) continue;
      let tooClose = false;
      for (let existingIdx = 0; existingIdx < crowd.length; existingIdx++) {
        const other = crowd[existingIdx];
        if (Math.hypot(posX - other.posX, posZ - other.posZ) < SPECTATOR_MIN_SPACING) {
          tooClose = true;
          break;
        }
      }
      if (tooClose) continue;
      const restYaw = Math.atan2(deltaX, deltaZ) + (specRng() - 0.5) * 0.65;
      crowd.push({
        color: PALETTE.vehicles[Math.floor(specRng() * PALETTE.vehicles.length)],
        gender: specRng() < 0.5 ? 'dame' : 'gent',
        skin: specRng() < 0.5 ? 'chocolate' : 'milk',
        air: null,
        getUpAt: 0,
        posX,
        posY: groundHeightAt(posX, posZ),
        posZ,
        yaw: restYaw,
        restYaw,
      });
    }
    return crowd;
  }

  function getTrackSpectators() {
    if (!trackSpectators) trackSpectators = buildTrackSpectators();
    return trackSpectators;
  }

  function updateTrackSpectators(deltaSeconds, carStrikesPeople, carSin, carCos) {
    const crowd = getTrackSpectators();
    const actor = getActor();
    const watchActor = isInTrackArea(actor);
    const checkCarHit = carStrikesPeople && game.car.posX >= TRACK_START_X - SPECTATOR_TRACK_AREA_MARGIN;

    for (let specIdx = 0; specIdx < crowd.length; specIdx++) {
      const spec = crowd[specIdx];
      if (spec.air) {
        if (advanceAir(spec, deltaSeconds)) {
          spec.posY = groundHeightAt(spec.posX, spec.posZ);
        }
        continue;
      }
      if (game.time < spec.getUpAt) continue;
      if (checkCarHit && checkPlayerCarHitPerson(spec, carSin, carCos, 0, 0, 'Hit spectator')) {
        continue;
      }
      spec.yaw = watchActor ? Math.atan2(actor.posX - spec.posX, actor.posZ - spec.posZ) : spec.restYaw;
    }
  }

  // Wind, windsurf, paramotor, car, and walking physics.
  function currentWindSpeedMps() {
    return game.windSpeedMph * MPH_TO_MPS;
  }

  function updateWind(deltaSeconds) {
    if (cheats.noCrash) {
      game.windFromAngle = TESTMODE_WIND_FROM_SOUTH;
      game.windSpeedMph = TESTMODE_WIND_MPH;
      game.windSpeedTargetMph = TESTMODE_WIND_MPH;
      return;
    }
    game.windFromAngle = (game.windFromAngle + WIND_TURN_RATE * deltaSeconds) % TAU;
    const unitNoise = (Math.random() + Math.random() + Math.random() - 1.5) * 2;
    let target = game.windSpeedTargetMph + WIND_WALK_SIGMA_MPH * Math.sqrt(deltaSeconds) * unitNoise;
    if (target < WIND_MIN_MPH) target = WIND_MIN_MPH + (WIND_MIN_MPH - target);
    else if (target > WIND_MAX_MPH) target = WIND_MAX_MPH - (target - WIND_MAX_MPH);
    game.windSpeedTargetMph = clamp(target, WIND_MIN_MPH, WIND_MAX_MPH);
    game.windSpeedMph = lerp(game.windSpeedMph, game.windSpeedTargetMph, Math.min(1, deltaSeconds * WIND_SMOOTH_RATE));
  }

  function isNavigableWater(posX, posZ) {
    const outDist = coastDistanceOut(posX, posZ);
    return outDist >= WATER_LINE_OUT + 1.0 && outDist <= OCEAN_LIMIT_OUT - 2 && isletHeightAt(posX, posZ) === null;
  }

  function windsurfNeutralSailTrim(boardYaw, appWindX, appWindZ, appSpeed) {
    if (appSpeed <= 1e-6) return 0;
    const appWindFromAngle = Math.atan2(-appWindX, -appWindZ);
    return angleDiff(boardYaw, appWindFromAngle);
  }

  function stepWindsurfManualTrim(board, deltaSeconds, manualTurn) {
    if (manualTurn === 0) return;
    const currentBowOffset = angleDiff(Math.PI, board.sailTrim);
    const nextBowOffset = clamp(
      currentBowOffset - manualTurn * WINDSURF_SAIL_TRIM_RATE * deltaSeconds,
      -WINDSURF_MAX_BOW_OFFSET,
      WINDSURF_MAX_BOW_OFFSET,
    );
    board.sailTrim = angleDiff(0, Math.PI + nextBowOffset);
  }

  function updateWindsurf(board, deltaSeconds, forward, manualTurn) {
    const windBlowAngle = game.windFromAngle + Math.PI;
    const windSpeedMps = currentWindSpeedMps();
    const boardFx = Math.sin(board.yaw);
    const boardFz = Math.cos(board.yaw);
    const boardRx = boardFz;
    const boardRz = -boardFx;
    const velX = boardFx * board.speed + boardRx * board.leeway;
    const velZ = boardFz * board.speed + boardRz * board.leeway;
    const appWindX = Math.sin(windBlowAngle) * windSpeedMps - velX;
    const appWindZ = Math.cos(windBlowAngle) * windSpeedMps - velZ;
    const appSpeed = Math.hypot(appWindX, appWindZ);

    const neutralHeld = input.keys.has(' ') || isHeld('handbrake') || Boolean(input.mouse.buttons & 2);
    if (neutralHeld) {
      board.neutralizing = true;
      input.mouse.steer = 0;
      input.mouse.steerActive = false;
      input.mouse.throttle = 0;
      input.mouse.throttleActive = false;
    } else if (board.neutralizing && (manualTurn !== 0 || forward !== 0)) {
      board.neutralizing = false;
    }
    if (board.neutralizing) {
      let targetTrim = windsurfNeutralSailTrim(board.yaw, appWindX, appWindZ, appSpeed);
      if (board.riding && Math.abs(targetTrim) < WINDSURF_PLAYER_CLEAR_TRIM) {
        targetTrim = angleDiff(0, targetTrim + Math.PI);
      }
      const routeAroundBow = Boolean(board.riding) && (
        (board.sailTrim < 0 && targetTrim > 0) ||
        (board.sailTrim > 0 && targetTrim < 0) ||
        Math.abs(board.sailTrim) > WINDSURF_MAX_SAIL_TRIM ||
        Math.abs(targetTrim) > WINDSURF_MAX_SAIL_TRIM
      );
      if (routeAroundBow) {
        const currentBowOffset = angleDiff(Math.PI, board.sailTrim);
        const targetBowOffset = angleDiff(Math.PI, targetTrim);
        const nextBowOffset = approachSpeed(currentBowOffset, targetBowOffset, WINDSURF_SAIL_FLIP_RATE, WINDSURF_SAIL_FLIP_RATE, deltaSeconds);
        board.sailTrim = angleDiff(0, Math.PI + nextBowOffset);
      } else {
        const trimStep = WINDSURF_SAIL_NEUTRAL_RATE * deltaSeconds;
        board.sailTrim = angleDiff(0, board.sailTrim + clamp(angleDiff(board.sailTrim, targetTrim), -trimStep, trimStep));
      }
      board.mastTilt = approachSpeed(board.mastTilt, 0, WINDSURF_MAST_TILT_MAX * 4, WINDSURF_MAST_TILT_MAX * 4, deltaSeconds);
    } else {
      stepWindsurfManualTrim(board, deltaSeconds, manualTurn);
      board.mastTilt = lerp(board.mastTilt, forward * WINDSURF_MAST_TILT_MAX, Math.min(1, deltaSeconds * 8));
    }

    let aeroX = 0;
    let aeroZ = 0;
    if (appSpeed > 1e-6) {
      const windDirX = appWindX / appSpeed;
      const windDirZ = appWindZ / appSpeed;
      const liftDirX = -windDirZ;
      const liftDirZ = windDirX;
      const sailAngle = board.yaw + board.sailTrim;
      const chordX = -Math.sin(sailAngle);
      const chordZ = -Math.cos(sailAngle);
      const sailNx = Math.cos(sailAngle);
      const sailNz = -Math.sin(sailAngle);
      const cosAlpha = windDirX * chordX + windDirZ * chordZ;
      const sinAlpha = windDirX * sailNx + windDirZ * sailNz;
      // Combine skin drag along apparent wind, flat-plate normal pressure
      // perpendicular to the sail at all angles, and attached airfoil
      // circulation lift only when flow enters from the leading edge.
      const normalCoeff = WINDSURF_SAIL_DRAG_INDUCED * sinAlpha;
      const circulationLiftCoeff = cosAlpha > 0
        ? (WINDSURF_SAIL_LIFT_MAX * 2 - WINDSURF_SAIL_DRAG_INDUCED) * sinAlpha * cosAlpha
        : 0;
      const dynPressure = WINDSURF_SAIL_AERO * appSpeed * appSpeed;
      aeroX = dynPressure * (WINDSURF_SAIL_DRAG_BASE * windDirX + normalCoeff * sailNx + circulationLiftCoeff * liftDirX);
      aeroZ = dynPressure * (WINDSURF_SAIL_DRAG_BASE * windDirZ + normalCoeff * sailNz + circulationLiftCoeff * liftDirZ);
    }

    const keelDrive = aeroX * boardFx + aeroZ * boardFz;
    const lateralForce = aeroX * boardRx + aeroZ * boardRz;

    const yawTorque = board.mastTilt * lateralForce * WINDSURF_MAST_TORQUE_GAIN;
    const yawDragRate = WINDSURF_YAW_QUAD_DRAG * Math.abs(board.yawRate) + WINDSURF_YAW_LINEAR_DRAG;
    board.yawRate = (board.yawRate + yawTorque * deltaSeconds) / (1 + yawDragRate * deltaSeconds);
    board.yaw += board.yawRate * deltaSeconds;

    const forwardDragRate = WINDSURF_WATER_DRAG * Math.abs(board.speed) + WINDSURF_LINEAR_DRAG;
    board.speed = (board.speed + keelDrive * deltaSeconds) / (1 + forwardDragRate * deltaSeconds);
    const finDragRate = WINDSURF_FIN_QUAD_DRAG * Math.abs(board.leeway) + WINDSURF_FIN_LINEAR_DRAG;
    board.leeway = (board.leeway + lateralForce * deltaSeconds) / (1 + finDragRate * deltaSeconds);
    board.roll = lerp(board.roll, clamp(-lateralForce * WINDSURF_ROLL_GAIN, -WINDSURF_ROLL_MAX, WINDSURF_ROLL_MAX), Math.min(1, deltaSeconds * 6));

    const nextFx = Math.sin(board.yaw);
    const nextFz = Math.cos(board.yaw);
    const stepX = (nextFx * board.speed + nextFz * board.leeway) * deltaSeconds;
    const stepZ = (nextFz * board.speed - nextFx * board.leeway) * deltaSeconds;
    const nextX = board.posX + stepX;
    const nextZ = board.posZ + stepZ;
    if (isNavigableWater(nextX, nextZ)) {
      board.posX = nextX;
      board.posZ = nextZ;
    } else if (isNavigableWater(nextX, board.posZ)) {
      board.posX = nextX;
      board.speed *= 0.92;
      board.leeway *= 0.5;
    } else if (isNavigableWater(board.posX, nextZ)) {
      board.posZ = nextZ;
      board.speed *= 0.92;
      board.leeway *= 0.5;
    } else {
      board.speed = 0;
      board.leeway = 0;
      board.yawRate = 0;
    }
    game.player.posX = board.posX;
    game.player.posZ = board.posZ;
    game.player.yaw = board.yaw;
    game.player.moving = false;
  }

  function updateParamotor(craft, deltaSeconds, forward, manualTurn) {
    const floorY = Math.max(WATER_Y + PARAMOTOR_MIN_WATER_CLEARANCE, groundHeightAt(craft.posX, craft.posZ) + 0.15);
    const airborne = craft.posY > floorY + 0.5;
    const minSpeed = airborne ? PARAMOTOR_MIN_AIR_SPEED : 0;
    const faster = input.keys.has('shift') || isHeld('sprint');
    const slower = input.keys.has(' ') || isHeld('handbrake') || Boolean(input.mouse.buttons & 2);
    const throttle = Number(faster) - Number(slower);
    craft.throttle = throttle;
    if (throttle > 0) {
      const nextSpeed = craft.speed + PARAMOTOR_ACCEL * deltaSeconds;
      craft.speed = cheats.noCrash ? nextSpeed : Math.min(PARAMOTOR_TOP_SPEED, nextSpeed);
    } else if (throttle < 0) {
      craft.speed = Math.max(minSpeed, craft.speed - PARAMOTOR_DECEL * deltaSeconds);
    } else if (!airborne) {
      craft.speed = slowBy(craft.speed, PARAMOTOR_GROUND_DRAG * deltaSeconds);
    } else if (craft.speed < PARAMOTOR_MIN_AIR_SPEED) {
      craft.speed = Math.min(PARAMOTOR_MIN_AIR_SPEED, craft.speed + PARAMOTOR_ACCEL * deltaSeconds);
    } else if (!cheats.noCrash && craft.speed > PARAMOTOR_TOP_SPEED) {
      craft.speed = slowBy(craft.speed, PARAMOTOR_DECEL * deltaSeconds);
    }
    const targetVy = forward * PARAMOTOR_CLIMB_SPEED;
    craft.velY = lerp(craft.velY, targetVy, Math.min(1, deltaSeconds * 6));
    craft.yaw -= manualTurn * PARAMOTOR_TURN_RATE * deltaSeconds;
    craft.roll = lerp(craft.roll, manualTurn * 0.24, Math.min(1, deltaSeconds * 6));
    craft.pitch = lerp(craft.pitch, clamp(craft.velY / PARAMOTOR_CLIMB_SPEED, -1, 1) * 0.14, Math.min(1, deltaSeconds * 6));

    const windBlowAngle = game.windFromAngle + Math.PI;
    const windSpeedMps = currentWindSpeedMps();
    const airborneDrift = airborne ? 1 : 0;
    const driftX = Math.sin(windBlowAngle) * windSpeedMps * airborneDrift;
    const driftZ = Math.cos(windBlowAngle) * windSpeedMps * airborneDrift;
    const nextX = craft.posX + (Math.sin(craft.yaw) * craft.speed + driftX) * deltaSeconds;
    const nextZ = craft.posZ + (Math.cos(craft.yaw) * craft.speed + driftZ) * deltaSeconds;
    if (coastDistanceOut(nextX, nextZ) <= OCEAN_LIMIT_OUT - 10) {
      craft.posX = nextX;
      craft.posZ = nextZ;
    } else {
      craft.speed = 0;
    }
    const nextFloorY = Math.max(WATER_Y + PARAMOTOR_MIN_WATER_CLEARANCE, groundHeightAt(craft.posX, craft.posZ) + 0.15);
    craft.posY = Math.max(nextFloorY, craft.posY + craft.velY * deltaSeconds);
    if (craft.posY <= nextFloorY + 0.01 && craft.velY < 0) craft.velY = 0;

    game.player.posX = craft.posX;
    game.player.posZ = craft.posZ;
    game.player.yaw = craft.yaw;
    game.player.moving = false;
  }

  function setCarVelocity(car, velX, velZ) {
    const speed = Math.hypot(velX, velZ);
    if (speed < 1e-5) {
      car.speed = 0;
      car.slip = 0;
      return;
    }
    const slip = angleDiff(car.yaw, Math.atan2(velX, velZ));
    if (Math.abs(slip) > Math.PI / 2) {
      car.speed = -speed;
      car.slip = angleDiff(0, slip - Math.PI * Math.sign(slip));
    } else {
      car.speed = speed;
      car.slip = slip;
    }
  }

  // Moves the car's keyboard steering input (car.keySteer, -1 to 1) toward the held key's direction and returns it.
  // keyDirection is -1, 0, or 1. A released key returns the wheel to center at KEY_STEER_CENTER_RATE. A held key moves the
  // wheel at KEY_STEER_TURN_IN_RATE, also through center from the other side, up to KEY_STEER_GENTLE_INPUT, then at KEY_STEER_WIND_RATE.
  function windKeySteer(car, keyDirection, deltaSeconds) {
    const current = car.keySteer || 0;
    let next;
    if (keyDirection === 0) {
      next = slowBy(current, KEY_STEER_CENTER_RATE * deltaSeconds);
    } else {
      const along = current * keyDirection;
      const nextAlong = along < KEY_STEER_GENTLE_INPUT
        ? Math.min(KEY_STEER_GENTLE_INPUT, along + KEY_STEER_TURN_IN_RATE * deltaSeconds)
        : Math.min(1, along + KEY_STEER_WIND_RATE * deltaSeconds);
      next = nextAlong * keyDirection;
    }
    car.keySteer = next;
    return next;
  }

  function driveCar(car, deltaSeconds, keyForward, mousePedal, forward, manualTurn) {
    const waterDepth = WATER_Y - (carFloorY(car) + car.lift);
    if (waterDepth > CAR_FLOOD_DEPTH) floodCar(car, deltaSeconds);
    if (car.lift > CAR_AIRBORNE_MIN_LIFT) {
      moveCar(car, deltaSeconds);
      return;
    }
    const touch = input.touch;
    const autopilot = game.demo ? demoDrive(car) : null;
    // The Demo mode driver's steering was tuned with full input at the grip limit, so it never overdrives.
    const turnInput = autopilot ? autopilot.steer / STEER_OVERDRIVE_RATIO : manualTurn;
    const wrecked = car.kind === 'wreck';
    const rightHandbrake = (input.mouse.buttons & 2) !== 0;
    const brakePressed = touch.brake || (keyForward === 0 && mousePedal < 0);
    const footBrake = autopilot ? autopilot.brake && car.speed > 0 : !wrecked && brakePressed && car.speed > THROTTLE_BRAKE_MIN_SPEED;
    const handbrake = !autopilot && !wrecked && (input.keys.has(' ') || isHeld('handbrake') || rightHandbrake);
    const throttle = autopilot ? autopilot.throttle
      : wrecked ? 0
      : brakePressed ? (footBrake ? 0 : -1)
      : (touch.gas || (keyForward === 0 && mousePedal > 0)) ? 1 : forward;
    const engine = car.slick ? SLICK_CAR_ENGINE : FAMILY_CAR_ENGINE;
    const revSpeed = (car.slick ? -35 : -30) * MPH_TO_MPS;
    const uncappedSpeed = cheats.noCrash && !game.demo;
    const throttleBrakes = throttle !== 0 && Math.abs(car.speed) > THROTTLE_BRAKE_MIN_SPEED && Math.sign(throttle) !== Math.sign(car.speed);
    const braking = footBrake || throttleBrakes;
    car.slip = car.slip || 0;
    let longitudinalG = 0;

    // The keys and touch buttons move the pedals gradually; the mouse pedal and the Demo mode driver press them fully at once.
    const instantPedals = Boolean(autopilot) || (keyForward === 0 && !touch.gas && !touch.brake);
    const lastBrakePedal = car.brakePedal || 0;
    car.brakePedal = !braking ? 0
      : instantPedals ? 1
      : lastBrakePedal > 0 ? Math.min(1, lastBrakePedal + KEY_BRAKE_BUILD_RATE * deltaSeconds)
      : KEY_BRAKE_START_PEDAL;
    const lastThrottlePedal = car.throttlePedal || 0;
    car.throttlePedal = throttle > 0 && !braking
      ? (instantPedals ? 1 : Math.min(1, lastThrottlePedal + KEY_THROTTLE_RISE_RATE * deltaSeconds))
      : slowBy(lastThrottlePedal, KEY_THROTTLE_FALL_RATE * deltaSeconds);

    // Braking shares the tires' grip with the cornering that the steering asks for, as on a friction circle. A brake
    // that asks for more than the rest locks the wheels: they slide at LOCKED_TIRE_GRIP_RATIO of the grip and do not steer.
    const grip = car.slick ? SLICK_TIRE_GRIP_G : TIRE_GRIP_G;
    const maxWheelAngle = car.slick ? SLICK_MAX_FRONT_WHEEL_ANGLE : FAMILY_MAX_FRONT_WHEEL_ANGLE;
    const brakeCheckSpeed = Math.max(Math.abs(car.speed), MIN_GRIP_SPEED);
    const steerAngleAtFullGrip = Math.abs(turnInput) * Math.min(maxWheelAngle, Math.atan(STEER_OVERDRIVE_RATIO * grip * GRAVITY * CAR_WHEELBASE / (brakeCheckSpeed * brakeCheckSpeed)));
    const steerDemandG = Math.min(grip, brakeCheckSpeed * brakeCheckSpeed * Math.tan(steerAngleAtFullGrip) / (CAR_WHEELBASE * GRAVITY));
    const brakeGrip = Math.sqrt(grip * grip - steerDemandG * steerDemandG);
    const brakeDemandG = car.brakePedal * BRAKE_DECEL / GRAVITY;
    const wheelsLocked = braking && brakeDemandG > brakeGrip;
    car.brakeGripShare = !braking ? 0 : wheelsLocked ? 1 : brakeDemandG / brakeGrip;
    car.wheelspin = 0;

    if (braking) {
      longitudinalG = wheelsLocked ? LOCKED_TIRE_GRIP_RATIO * grip : brakeDemandG;
      car.speed = slowBy(car.speed, longitudinalG * GRAVITY * deltaSeconds);
    } else if (throttle > 0) {
      const drive = driveWheelAccel(engine, car.speed, car.throttlePedal, uncappedSpeed);
      const accel = drive.accel;
      car.wheelspin = drive.wheelspin;
      longitudinalG = Math.max(0, accel) / GRAVITY;
      const vFwd = car.speed * Math.cos(car.slip) + accel * deltaSeconds;
      const vLat = car.speed * Math.sin(car.slip);
      const rawNextSpeed = Math.hypot(vFwd, vLat);
      const nextSpeed = uncappedSpeed ? rawNextSpeed : Math.min(engine.topSpeed, rawNextSpeed);
      const nextSlip = Math.atan2(vLat, vFwd);
      if (Math.abs(nextSlip) > Math.PI / 2) {
        car.speed = -nextSpeed;
        car.slip = angleDiff(0, nextSlip - Math.PI * Math.sign(nextSlip));
      } else {
        car.speed = nextSpeed;
        car.slip = nextSlip;
      }
    } else if (throttle < 0) {
      longitudinalG = REVERSE_ACCEL / GRAVITY;
      const nextRevSpeed = car.speed - REVERSE_ACCEL * deltaSeconds;
      car.speed = uncappedSpeed ? nextRevSpeed : Math.max(revSpeed, nextRevSpeed);
    } else if (!handbrake) {
      car.speed = slowBy(car.speed, COAST_DECEL * deltaSeconds);
    }

    // slideOnLockedRear applies the tire forces of a handbrake slide, which include this scrub.
    if (!handbrake && Math.abs(car.slip) > 0.01) {
      car.speed = slowBy(car.speed, SLIDE_SCRUB_DECEL * Math.abs(Math.sin(car.slip)) * deltaSeconds);
    }
    if (throttle > 0 && car.speed >= -THROTTLE_BRAKE_MIN_SPEED) car.driveMode = 'D';
    else if (throttle < 0 && car.speed <= THROTTLE_BRAKE_MIN_SPEED) car.driveMode = 'R';

    const sinHead = Math.sin(car.yaw);
    const cosHead = Math.cos(car.yaw);
    const hFwd = groundHeightAt(car.posX + sinHead * 1.8, car.posZ + cosHead * 1.8);
    const hBack = groundHeightAt(car.posX - sinHead * 1.8, car.posZ - cosHead * 1.8);
    const hRight = groundHeightAt(car.posX + cosHead * 1.0, car.posZ - sinHead * 1.0);
    const hLeft = groundHeightAt(car.posX - cosHead * 1.0, car.posZ + sinHead * 1.0);
    const slopeSin = (hFwd - hBack) / Math.hypot(3.6, hFwd - hBack);
    car.speed -= GRAVITY * slopeSin * deltaSeconds;
    const bankTan = (hRight - hLeft) / 2.0;
    car.bodyPitch = Math.atan2(hFwd - hBack, 3.6);
    car.bodyRoll = Math.atan2(hRight - hLeft, 2.0);

    car.rearLocked = handbrake;
    if (handbrake) {
      car.frontOverdrive = 0;
      car.tireLoadG = 0;
      slideOnLockedRear(car, turnInput, grip, deltaSeconds);
      moveCar(car, deltaSeconds);
      return;
    }
    const usedLongG = Math.min(grip * MAX_LONG_G_RATIO, longitudinalG);
    const lateralGrip = Math.sqrt(Math.max(0, grip * grip - usedLongG * usedLongG));
    const gripSpeed = Math.max(Math.abs(car.speed), MIN_GRIP_SPEED);
    const gripYawRate = lateralGrip * GRAVITY / gripSpeed;
    const bankYawAssist = -GRAVITY * bankTan / gripSpeed;
    const steerInput = wheelsLocked ? 0 : turnInput;
    const effectiveLatG = lateralGrip + Math.max(0, -Math.sign(steerInput || 1) * bankTan);
    const fullLockAngle = Math.min(maxWheelAngle, Math.atan(STEER_OVERDRIVE_RATIO * effectiveLatG * GRAVITY * CAR_WHEELBASE / (gripSpeed * gripSpeed)));
    const pathYawRate = car.speed * Math.tan(steerInput * fullLockAngle) / CAR_WHEELBASE;
    const gripYawLimit = pathYawRate >= 0
      ? Math.max(gripYawRate, gripYawRate + bankYawAssist)
      : Math.max(gripYawRate, gripYawRate - bankYawAssist);
    // Grip falls and scrub rises gradually past the limit, as a tire's force falls past its peak slip angle.
    const overdrive = clamp((Math.abs(pathYawRate) / gripYawLimit - 1) / (STEER_OVERDRIVE_RATIO - 1), 0, 1);
    const frontGripShare = 1 - (1 - FRONT_SLIDE_GRIP_RATIO) * overdrive;
    const yawRate = clamp(pathYawRate, -gripYawLimit * frontGripShare, gripYawLimit * frontGripShare);
    const straightenRate = gripYawRate * frontGripShare;
    car.speed = slowBy(car.speed, UNDERSTEER_SCRUB_DECEL * overdrive * deltaSeconds);
    car.frontOverdrive = overdrive;
    // The combined acceleration the tires carry, which sets how loudly overdriven front tires squeal.
    car.tireLoadG = Math.hypot(usedLongG, yawRate * car.speed / GRAVITY);
    const startYaw = car.yaw;
    if (Math.abs(car.slip) > 0.02 && Math.abs(car.speed) >= MIN_GRIP_SPEED) {
      const alignYaw = clamp(car.slip, -RESTORE_YAW_RATE * deltaSeconds, RESTORE_YAW_RATE * deltaSeconds) * clamp(Math.abs(car.speed) / 8, 0, 1);
      car.yaw += alignYaw;
      car.slip -= alignYaw;
    }
    car.yaw -= yawRate * deltaSeconds;
    car.slip += yawRate * deltaSeconds;
    // The tires change the car's rotation no faster than their grip allows, so a spin left by the handbrake fades
    // instead of reversing in one step. With the yaw inertia per mass of slideOnLockedRear (the product of the axle
    // distances from the center of mass) and every tire at full grip, the most yaw acceleration is 2 * grip * g / wheelbase.
    if (deltaSeconds > 0) {
      const maxSpinChange = 2 * grip * GRAVITY / CAR_WHEELBASE * deltaSeconds;
      const startSpinRate = car.spinRate || 0;
      const spinRate = clamp(angleDiff(startYaw, car.yaw) / deltaSeconds, startSpinRate - maxSpinChange, startSpinRate + maxSpinChange);
      const yawShortfall = angleDiff(startYaw + spinRate * deltaSeconds, car.yaw);
      car.yaw -= yawShortfall;
      car.slip += yawShortfall;
      // A handbrake pull starts from the car's rotation at that moment, so slideOnLockedRear needs the latest rate.
      car.spinRate = spinRate;
    }
    car.slip = angleDiff(0, car.slip);
    if (Math.abs(car.slip) > Math.PI / 2) {
      car.slip = angleDiff(0, car.slip - Math.PI * Math.sign(car.slip));
      car.speed = -car.speed;
    }
    car.slip -= clamp(car.slip, -straightenRate * deltaSeconds, straightenRate * deltaSeconds);
    if (Math.abs(car.speed) < MIN_GRIP_SPEED) car.slip = 0;
    moveCar(car, deltaSeconds);
  }

  // A car with locked rear wheels, as two axles on a rigid body. The car keeps its rotation rate (car.spinRate,
  // radians per second, positive as car.yaw grows) from step to step, because only tire forces change it.
  // The rolling front tires push across their wheels, up to their share of the grip, toward the direction the wheels point.
  // The locked rear tires slide, and their friction pushes against the direction the rear axle moves.
  // Each push is limited to what stops its axle's motion in this step, so a slow car settles instead of jittering.
  function slideOnLockedRear(car, turnInput, grip, deltaSeconds) {
    // updateSimulation receives a zero step when two animation frames share a timestamp; nothing moves in it.
    if (deltaSeconds <= 0) return;
    // The front axle carries FRONT_AXLE_GRIP_SHARE of the weight, so the center of mass is that share of the wheelbase from the rear axle.
    const frontArm = CAR_WHEELBASE * (1 - FRONT_AXLE_GRIP_SHARE);
    const rearArm = CAR_WHEELBASE * FRONT_AXLE_GRIP_SHARE;
    // The yaw moment of inertia per unit mass of a car is close to the product of its axle distances from the center of mass.
    const inertiaPerMass = frontArm * rearArm;
    const maxWheelAngle = car.slick ? SLICK_MAX_FRONT_WHEEL_ANGLE : FAMILY_MAX_FRONT_WHEEL_ANGLE;
    // Positive turnInput lowers car.yaw, so the wheels point at a negative angle in car.yaw's direction.
    const wheelAngle = -turnInput * maxWheelAngle;
    const wheelSin = Math.sin(wheelAngle);
    const wheelCos = Math.cos(wheelAngle);
    let alongVel = car.speed * Math.cos(car.slip);
    let acrossVel = car.speed * Math.sin(car.slip);
    let spinRate = car.spinRate || 0;

    const frontAcrossWheelVel = -alongVel * wheelSin + (acrossVel + frontArm * spinRate) * wheelCos;
    const frontResponse = 1 + (frontArm * wheelCos) ** 2 / inertiaPerMass;
    const frontMaxAccel = FRONT_AXLE_GRIP_SHARE * grip * GRAVITY;
    const frontAccel = clamp(-frontAcrossWheelVel / (frontResponse * deltaSeconds), -frontMaxAccel, frontMaxAccel);
    alongVel -= wheelSin * frontAccel * deltaSeconds;
    acrossVel += wheelCos * frontAccel * deltaSeconds;
    spinRate += frontArm * wheelCos * frontAccel / inertiaPerMass * deltaSeconds;

    const rearAcrossVel = acrossVel - rearArm * spinRate;
    const rearSlideSpeed = Math.hypot(alongVel, rearAcrossVel);
    if (rearSlideSpeed > 1e-6) {
      const slideAlong = alongVel / rearSlideSpeed;
      const slideAcross = rearAcrossVel / rearSlideSpeed;
      const rearResponse = 1 + (rearArm * slideAcross) ** 2 / inertiaPerMass;
      const rearMaxAccel = (1 - FRONT_AXLE_GRIP_SHARE) * grip * LOCKED_TIRE_GRIP_RATIO * GRAVITY;
      const rearAccel = Math.min(rearMaxAccel, rearSlideSpeed / (rearResponse * deltaSeconds));
      alongVel -= slideAlong * rearAccel * deltaSeconds;
      acrossVel -= slideAcross * rearAccel * deltaSeconds;
      spinRate += rearArm * slideAcross * rearAccel / inertiaPerMass * deltaSeconds;
    }

    const travel = car.yaw + Math.atan2(acrossVel, alongVel);
    const speed = Math.hypot(alongVel, acrossVel);
    car.spinRate = spinRate;
    car.yaw += spinRate * deltaSeconds;
    setCarVelocity(car, speed * Math.sin(travel), speed * Math.cos(travel));
  }

  function moveCar(car, deltaSeconds) {
    const startFloorY = carFloorY(car);
    moveCarAcrossGround(car, deltaSeconds);
    updateCarHeight(car, startFloorY, deltaSeconds);
  }

  function carHeightAboveGround(car) {
    return carFloorY(car) + car.lift - groundHeightAt(car.posX, car.posZ);
  }

  // The car follows the ground while the ground holds it up. Where the ground curves down faster than gravity
  // can pull the car down, such as the outer edge of the raised north end of the track, the car flies until it lands.
  // car.lift is the height of the car above its floor: the ground, or the top of a building, tree trunk, or the cola shack
  // that the car is above (carFloorY), so the car keeps its height when it moves sideways.
  function updateCarHeight(car, startFloorY, deltaSeconds) {
    // updateSimulation receives a zero step when two animation frames share a timestamp; nothing moves in it.
    if (deltaSeconds <= 0) return;
    const startY = startFloorY + car.lift;
    const fallVelY = car.velY - GRAVITY * deltaSeconds;
    const freeY = startY + fallVelY * deltaSeconds;
    const startSupportTopY = car.supportTopY;
    car.supportTopY = supportTopAt(car.posX, car.posZ, CAR_COLLISION_RADIUS, startY);
    const floorY = carFloorY(car);
    if (freeY > floorY) {
      car.lift = freeY - floorY;
      car.velY = fallVelY;
      return;
    }
    // The rate at which the ground under the moving car rises; a landing car takes it, and the gap it falls through in this step does not count.
    // Obstacle tops are flat, so a car that lands on one, or moves from the ground onto one, takes a rate of 0.
    const onGroundBothEnds = startSupportTopY === -Infinity && car.supportTopY === -Infinity;
    const floorVelY = onGroundBothEnds ? (floorY - startFloorY) / deltaSeconds : 0;
    const landingSpeed = floorVelY - fallVelY;
    if (car.lift > 0 && landingSpeed > CAR_LANDING_SOUND_MIN_SPEED) {
      sound.crash(game.time, landingSpeed, true);
    }
    car.lift = 0;
    car.velY = floorVelY;
  }

  function moveCarAcrossGround(car, deltaSeconds) {
    const travel = car.yaw + car.slip;
    const deltaX = Math.sin(travel) * car.speed * deltaSeconds;
    const deltaZ = Math.cos(travel) * car.speed * deltaSeconds;
    if (Math.abs(car.speed) < 3 && peopleBlockCar(car, car.posX + deltaX, car.posZ + deltaZ, car.yaw)) {
      car.speed = 0;
      return;
    }
    const wallHit = moveWithCollisionAxes(car, deltaX, deltaZ, CAR_COLLISION_RADIUS);
    if (wallHit === 0) return;
    const hitX = (wallHit & HIT_X) !== 0;
    const hitZ = (wallHit & HIT_Z) !== 0;
    const velX = Math.sin(travel) * car.speed;
    const velZ = Math.cos(travel) * car.speed;
    const normalSpeed = Math.hypot(hitX ? velX : 0, hitZ ? velZ : 0);
    const tangentSpeed = Math.hypot(hitX ? 0 : velX, hitZ ? 0 : velZ);
    if (normalSpeed > 6) sound.crash(game.time, normalSpeed, true);
    if (normalSpeed >= WRECK_IMPACT && !cheats.noCrash && !game.demo) {
      wreckPlayerCar(normalSpeed);
    } else if (normalSpeed > 6 && game.time >= game.crashFineUntil) {
      game.crashFineUntil = game.time + CRASH_FINE_COOLDOWN;
      deductCash(CRASH_FINE, 'Crash damage');
    }
    const kept = Math.max(0, tangentSpeed - normalSpeed * WALL_SCRAPE_FRICTION);
    if ((hitX && hitZ) || kept === 0) {
      car.driveMode = 'N';
      car.speed *= -WALL_BOUNCE;
    } else {
      const scale = kept / tangentSpeed;
      setCarVelocity(car, hitX ? -velX * WALL_BOUNCE : velX * scale, hitZ ? -velZ * WALL_BOUNCE : velZ * scale);
    }
  }

  function walkPlayer(player, deltaSeconds, forward, manualTurn) {
    player.yaw -= manualTurn * WALK_TURN_RATE * deltaSeconds;
    game.camYaw = player.yaw;
    player.moving = forward !== 0;
    if (player.moving) {
      const sprinting = (input.keys.has('shift') || isHeld('sprint')) && forward > 0;
      const speed = (sprinting ? 22 : forward < 0 ? 9 : 12) * MPH_TO_MPS;
      const prevY = groundHeightAt(player.posX, player.posZ);
      const targetY = forward > 0 && !game.demo
        ? isletHeightAt(player.posX + Math.sin(player.yaw) * AUTO_JUMP_LOOKAHEAD, player.posZ + Math.cos(player.yaw) * AUTO_JUMP_LOOKAHEAD)
        : null;
      if (targetY !== null && targetY > prevY + AUTO_JUMP_MIN_STEP) {
        startAutoJump(player, prevY, targetY, speed);
      } else {
        const startX = player.posX;
        const startZ = player.posZ;
        movePerson(player, Math.sin(player.yaw) * forward * speed * deltaSeconds, Math.cos(player.yaw) * forward * speed * deltaSeconds, PLAYER_RADIUS);
        player.moving = player.posX !== startX || player.posZ !== startZ;
        if (player.moving) player.stride += speed * 2.25 * deltaSeconds;
      }
    }
    if (!player.air && !game.demo && isPlayerUnderwater()) {
      game.submergedTime += deltaSeconds;
      if (game.submergedTime >= UNDERWATER_AIR_SECONDS) {
        beginWasted();
      }
    } else {
      game.submergedTime = 0;
    }
  }

  function updatePlayer(deltaSeconds) {
    const keys = input.keys;
    const touch = input.touch;
    const hasEitherKey = (keyA, keyB) => keys.has(keyA) || keys.has(keyB);
    syncMouseActor();
    const mousePedal = mouseThrottle();
    const keyForward = Number(hasEitherKey('w', 'arrowup')) - Number(hasEitherKey('s', 'arrowdown'));
    const activeRide = getActiveRide();
    const inVehicle = Boolean(activeRide);
    const touchForward = Number(touch.gas || (!inVehicle && isHeld('sprint'))) - Number(touch.brake);
    const forward = keyForward || touchForward || (mousePedal > 0 ? 1 : mousePedal < 0 ? -1 : 0);
    const keyboardTurn = Number(hasEitherKey('d', 'arrowright')) - Number(hasEitherKey('a', 'arrowleft'));
    const manualTurn = keyboardTurn || touch.steer || mouseSteer();
    if (!game.demo && (forward !== 0 || manualTurn !== 0 || inVehicle)) {
      game.playerMoved = true;
    }

    if (game.car) {
      game.submergedTime = 0;
      const carTurn = windKeySteer(game.car, keyboardTurn, deltaSeconds) || touch.steer || mouseSteer();
      driveCar(game.car, deltaSeconds, keyForward, mousePedal, forward, carTurn);
    } else if (game.windsurf && game.windsurf.riding) {
      game.submergedTime = 0;
      updateWindsurf(game.windsurf, deltaSeconds, forward, manualTurn);
    } else if (game.paramotor && game.paramotor.riding) {
      game.submergedTime = 0;
      updateParamotor(game.paramotor, deltaSeconds, forward, manualTurn);
    } else if (game.player.air) {
      game.submergedTime = 0;
      advanceAir(game.player, deltaSeconds);
    } else if (!(game.time < game.player.getUpAt)) {
      walkPlayer(game.player, deltaSeconds, forward, manualTurn);
    }
  }

  // Streetlamps, traffic AI, car-vs-car OBB collision, and police pursuit.
  function updateLamps(deltaSeconds) {
    for (let idx = 0; idx < game.lamps.length; idx++) {
      const lamp = game.lamps[idx];
      if (!lamp.knocked || lamp.tilt >= LAMP_MAX_TILT) continue;
      lamp.tiltVel += LAMP_FALL_GRAVITY * Math.sin(Math.max(0.15, lamp.tilt)) * deltaSeconds;
      lamp.tilt = Math.min(LAMP_MAX_TILT, lamp.tilt + lamp.tiltVel * deltaSeconds);
      if (lamp.tilt >= LAMP_MAX_TILT && dist2D(getActor(), lamp) < LAMP_FALL_SOUND_DISTANCE) {
        sound.postFall();
      }
    }
    for (let carIdx = 0; carIdx < game.cars.length; carIdx++) {
      const car = game.cars[carIdx];
      if (Math.abs(car.speed) <= LAMP_KNOCK_MIN_SPEED) continue;
      const lamps = queryAround(lampGrid, car.posX, car.posZ, LAMP_REACH, nearLamps);
      for (let lampIdx = 0; lampIdx < lamps.length; lampIdx++) {
        const lamp = lamps[lampIdx];
        if (lamp.knocked || Math.abs(car.speed) <= LAMP_KNOCK_MIN_SPEED) continue;
        const deltaX = lamp.posX - car.posX;
        const deltaZ = lamp.posZ - car.posZ;
        if (Math.abs(deltaX) > LAMP_REACH || Math.abs(deltaZ) > LAMP_REACH) continue;
        const sinCar = Math.sin(car.yaw);
        const cosCar = Math.cos(car.yaw);
        const along = deltaX * sinCar + deltaZ * cosCar;
        const side = deltaX * cosCar - deltaZ * sinCar;
        if (Math.abs(along) < LAMP_HIT_HALF_LEN && Math.abs(side) < LAMP_HIT_HALF_WID) {
          lamp.knocked = true;
          const travel = car.yaw + (car.slip || 0);
          lamp.fallAngle = car.speed >= 0 ? travel : travel + Math.PI;
          lamp.tiltVel = clamp(Math.abs(car.speed) * 0.22, 1.4, 7.5);
          car.speed *= 0.94;
          if (car === game.car) {
            sound.postHit(Math.abs(car.speed));
          }
        }
      }
    }
  }

  function coastTurn(car, deltaSeconds) {
    const turn = car.coastTurn;
    const radius = COAST_TURN_RADIUS;
    const angle = clamp(turn.angle + car.speed * deltaSeconds / radius, 0, Math.PI);
    const heading = turn.heading + angle;
    const nextX = turn.posX + radius * (Math.cos(turn.heading) - Math.cos(heading));
    const nextZ = turn.posZ + radius * (Math.sin(heading) - Math.sin(turn.heading));
    let blocked = peopleBlockCar(car, nextX, nextZ, heading);
    if (!blocked) {
      const others = queryAround(carGrid, nextX, nextZ, COAST_TURN_CLEARANCE + MOVER_QUERY_PAD, nearCarsForTurn);
      for (let idx = 0; idx < others.length && !blocked; idx++) {
        const other = others[idx];
        if (other === car) continue;
        const nextDist = Math.hypot(other.posX - nextX, other.posZ - nextZ);
        blocked = nextDist < COAST_TURN_CLEARANCE && nextDist < Math.hypot(other.posX - car.posX, other.posZ - car.posZ);
      }
    }
    if (blocked) {
      car.speed = approachSpeed(car.speed, 0, TRAFFIC_BRAKE, TRAFFIC_BRAKE, deltaSeconds);
      return;
    }
    car.posX = nextX;
    car.posZ = nextZ;
    car.yaw = heading;
    turn.angle = angle;
    if (angle === Math.PI || (car.speed < 0 && angle === 0)) car.coastTurn = null;
  }

  function trafficBlockerInDirection(car, dirX, dirZ, baseClearance, speedAlongDir) {
    const stoppingDist = speedAlongDir > 0 ? speedAlongDir * speedAlongDir / (2 * TRAFFIC_BRAKE) : 0;
    const lookAhead = baseClearance + stoppingDist;
    const endX = car.posX + dirX * lookAhead;
    const endZ = car.posZ + dirZ * lookAhead;
    const reach = TRAFFIC_LANE_HALF_WIDTH + MOVER_QUERY_PAD;
    const others = carGrid.query(
      Math.min(car.posX, endX) - reach, Math.min(car.posZ, endZ) - reach,
      Math.max(car.posX, endX) + reach, Math.max(car.posZ, endZ) + reach,
      nearCarsAhead,
    );
    let nearestCar = null;
    let nearestDist = Infinity;
    for (let idx = 0; idx < others.length; idx++) {
      const other = others[idx];
      if (other === car) continue;
      const deltaX = other.posX - car.posX;
      const deltaZ = other.posZ - car.posZ;
      const ahead = deltaX * dirX + deltaZ * dirZ;
      if (ahead > 0 && ahead < lookAhead && Math.abs(deltaX * dirZ - deltaZ * dirX) < TRAFFIC_LANE_HALF_WIDTH && ahead < nearestDist) {
        nearestCar = other;
        nearestDist = ahead;
      }
    }
    return nearestCar ? { car: nearestCar, dist: nearestDist } : null;
  }

  function isCarReversing(car) {
    return Boolean(car.avoid && (car.avoid.phase === 'reverse' || car.avoid.phase === 'yield'));
  }

  // Traffic drives only on the island's roads, so for traffic the island's edge is a wall; the player's car has no such wall.
  function isTrafficSolid(posX, posZ) {
    const radius = CAR_COLLISION_RADIUS;
    return posX < -WORLD_PAD + radius || posZ < -WORLD_PAD + radius
      || posX > WORLD_END_X + WORLD_PAD - radius || posZ > WORLD_END_Z + WORLD_PAD - radius
      || isSolid(posX, posZ, radius);
  }

  function isTrafficPointClear(car, testX, testZ, edge) {
    if (isTrafficSolid(testX, testZ)) return false;
    if (testZ > WORLD_PAD && testZ < WORLD_END_Z - WORLD_PAD && testX > TRACK_START_X - edge) return false;
    const others = queryAround(carGrid, testX, testZ, NPC_BYPASS_CAR_CLEARANCE + MOVER_QUERY_PAD, nearCarsForTurn);
    for (let idx = 0; idx < others.length; idx++) {
      const other = others[idx];
      if (other !== car && Math.hypot(other.posX - testX, other.posZ - testZ) < NPC_BYPASS_CAR_CLEARANCE) return false;
    }
    return true;
  }

  function findTrafficBypass(car, laneHeading, homeX, homeZ, edge) {
    const forwardX = Math.sin(laneHeading);
    const forwardZ = Math.cos(laneHeading);
    const sideX = Math.cos(laneHeading);
    const sideZ = -Math.sin(laneHeading);
    const carAlong = (car.posX - homeX) * forwardX + (car.posZ - homeZ) * forwardZ;
    const blocker = trafficBlockerInDirection(car, forwardX, forwardZ, NPC_BYPASS_MIN_GAP + 6, 0);
    if (blocker && blocker.dist < NPC_BYPASS_MIN_GAP) return null;
    const blockerAlong = blocker ? carAlong + blocker.dist : carAlong + NPC_BYPASS_MIN_GAP;
    const passAlong = blockerAlong + NPC_BYPASS_PASS_MARGIN;
    const shiftEndAlong = carAlong + NPC_BYPASS_MIN_GAP;
    for (let offsetIdx = 0; offsetIdx < NPC_BYPASS_OFFSETS.length; offsetIdx++) {
      const sideOffset = NPC_BYPASS_OFFSETS[offsetIdx];
      const shiftEndX = homeX + forwardX * shiftEndAlong + sideX * sideOffset;
      const shiftEndZ = homeZ + forwardZ * shiftEndAlong + sideZ * sideOffset;
      let clear = true;
      for (let step = 1; step <= 4 && clear; step++) {
        const share = step / 4;
        clear = isTrafficPointClear(car, lerp(car.posX, shiftEndX, share), lerp(car.posZ, shiftEndZ, share), edge);
      }
      for (let probeAlong = shiftEndAlong + 2.5; probeAlong <= passAlong && clear; probeAlong += 2.5) {
        const probeX = homeX + forwardX * probeAlong + sideX * sideOffset;
        const probeZ = homeZ + forwardZ * probeAlong + sideZ * sideOffset;
        clear = isTrafficPointClear(car, probeX, probeZ, edge);
      }
      if (clear) return { sideOffset, passAlong };
    }
    return null;
  }

  function stepTrafficBack(car, deltaSeconds, forwardX, forwardZ, edge) {
    const behindBlocker = trafficBlockerInDirection(car, -forwardX, -forwardZ, TRAFFIC_REVERSE_CLEARANCE, Math.max(0, -car.speed));
    const targetSpeed = behindBlocker ? 0 : -NPC_REVERSE_SPEED;
    car.speed = approachSpeed(car.speed, targetSpeed, TRAFFIC_BRAKE, REVERSE_ACCEL, deltaSeconds);
    const nextX = car.posX + forwardX * car.speed * deltaSeconds;
    const nextZ = car.posZ + forwardZ * car.speed * deltaSeconds;
    const pastTrackEdge = car.posZ > WORLD_PAD && car.posZ < WORLD_END_Z - WORLD_PAD && nextX > TRACK_START_X - edge;
    if (isTrafficSolid(nextX, nextZ) || pastTrackEdge) {
      car.speed = 0;
      return 'solid';
    }
    if (peopleBlockCar(car, nextX, nextZ, car.yaw)) {
      car.speed = approachSpeed(car.speed, 0, TRAFFIC_BRAKE, TRAFFIC_BRAKE, deltaSeconds);
      return 'blocked';
    }
    car.posX = nextX;
    car.posZ = nextZ;
    return behindBlocker ? 'blocked' : 'moved';
  }

  function driveTrafficAvoid(car, deltaSeconds, edge) {
    const avoid = car.avoid;
    if (avoid.phase === 'yield') {
      const forwardX = Math.sin(car.yaw);
      const forwardZ = Math.cos(car.yaw);
      const front = trafficBlockerInDirection(car, forwardX, forwardZ, TRAFFIC_YIELD_CLEARANCE, 0);
      if (!front || front.car.kind !== 'traffic' || !isCarReversing(front.car)) {
        car.avoid = null;
        return;
      }
      if (stepTrafficBack(car, deltaSeconds, forwardX, forwardZ, edge) === 'solid') {
        car.avoid = null;
      }
      return;
    }

    const laneForwardX = Math.sin(avoid.laneHeading);
    const laneForwardZ = Math.cos(avoid.laneHeading);
    const sideX = Math.cos(avoid.laneHeading);
    const sideZ = -Math.sin(avoid.laneHeading);

    if (avoid.phase === 'reverse') {
      if (car.coastTurn) {
        car.speed = approachSpeed(car.speed, -NPC_REVERSE_SPEED, TRAFFIC_BRAKE, REVERSE_ACCEL, deltaSeconds);
        coastTurn(car, deltaSeconds);
        avoid.reverseDist += Math.abs(car.speed * deltaSeconds);
        return;
      }
      const headingError = angleDiff(car.yaw, avoid.laneHeading);
      car.yaw += clamp(headingError, -NPC_BYPASS_TURN_RATE * deltaSeconds, NPC_BYPASS_TURN_RATE * deltaSeconds);
      const bypass = findTrafficBypass(car, avoid.laneHeading, avoid.homeX, avoid.homeZ, edge);
      if (bypass) {
        car.avoid = {
          phase: 'bypass',
          laneHeading: avoid.laneHeading,
          homeX: avoid.homeX,
          homeZ: avoid.homeZ,
          sideOffset: bypass.sideOffset,
          passAlong: bypass.passAlong,
        };
        car.stuckTime = 0;
        return;
      }
      if (avoid.reverseDist >= NPC_MAX_REVERSE_DIST) {
        car.speed = 0;
        car.avoid = null;
        car.stuckTime = 0;
        return;
      }
      const prevX = car.posX;
      const prevZ = car.posZ;
      const status = stepTrafficBack(car, deltaSeconds, laneForwardX, laneForwardZ, edge);
      const backed = Math.hypot(car.posX - prevX, car.posZ - prevZ);
      avoid.reverseDist += backed;
      if (status === 'solid') {
        car.avoid = null;
        car.stuckTime = 0;
      } else if (backed < NPC_STUCK_SPEED * deltaSeconds) {
        avoid.blockedTime += deltaSeconds;
        if (avoid.blockedTime >= NPC_STUCK_SECONDS) {
          car.speed = 0;
          car.avoid = null;
          car.stuckTime = 0;
        }
      } else {
        avoid.blockedTime = 0;
      }
      return;
    }

    const prevX = car.posX;
    const prevZ = car.posZ;
    const along = (car.posX - avoid.homeX) * laneForwardX + (car.posZ - avoid.homeZ) * laneForwardZ;
    const targetLateral = avoid.phase === 'bypass' ? avoid.sideOffset : 0;
    const aimX = avoid.homeX + laneForwardX * (along + NPC_BYPASS_AIM_AHEAD) + sideX * targetLateral;
    const aimZ = avoid.homeZ + laneForwardZ * (along + NPC_BYPASS_AIM_AHEAD) + sideZ * targetLateral;
    const desiredHeading = Math.atan2(aimX - car.posX, aimZ - car.posZ);
    car.yaw += clamp(angleDiff(car.yaw, desiredHeading), -NPC_BYPASS_TURN_RATE * deltaSeconds, NPC_BYPASS_TURN_RATE * deltaSeconds);

    const forwardX = Math.sin(car.yaw);
    const forwardZ = Math.cos(car.yaw);
    const blockedAhead = Boolean(trafficBlockerInDirection(car, forwardX, forwardZ, 5.5, Math.max(0, car.speed)));
    const targetSpeed = blockedAhead ? 0 : Math.min(car.cruise, NPC_BYPASS_SPEED);
    const accelRate = car.speed < 0 ? TRAFFIC_BRAKE : TRAFFIC_ACCEL;
    car.speed = approachSpeed(car.speed, targetSpeed, accelRate, TRAFFIC_BRAKE, deltaSeconds);
    const nextX = car.posX + forwardX * car.speed * deltaSeconds;
    const nextZ = car.posZ + forwardZ * car.speed * deltaSeconds;
    const pastTrackEdge = nextZ > WORLD_PAD && nextZ < WORLD_END_Z - WORLD_PAD && nextX > TRACK_START_X - edge;
    if (isTrafficSolid(nextX, nextZ) || pastTrackEdge || peopleBlockCar(car, nextX, nextZ, car.yaw)) {
      car.speed = approachSpeed(car.speed, 0, TRAFFIC_BRAKE, TRAFFIC_BRAKE, deltaSeconds);
    } else {
      car.posX = nextX;
      car.posZ = nextZ;
    }

    const nextAlong = (car.posX - avoid.homeX) * laneForwardX + (car.posZ - avoid.homeZ) * laneForwardZ;
    const nextLateral = (car.posX - avoid.homeX) * sideX + (car.posZ - avoid.homeZ) * sideZ;
    if (avoid.phase === 'bypass' && nextAlong >= avoid.passAlong) {
      const rejoinClear = isTrafficPointClear(car, avoid.homeX + laneForwardX * (nextAlong + 4), avoid.homeZ + laneForwardZ * (nextAlong + 4), edge) &&
        isTrafficPointClear(car, avoid.homeX + laneForwardX * (nextAlong + 8), avoid.homeZ + laneForwardZ * (nextAlong + 8), edge);
      if (rejoinClear) avoid.phase = 'rejoin';
      else avoid.passAlong = nextAlong + 4;
    } else if (avoid.phase === 'rejoin' &&
        Math.abs(nextLateral) < NPC_BYPASS_REJOIN_TOLERANCE &&
        Math.abs(angleDiff(car.yaw, avoid.laneHeading)) < NPC_BYPASS_HEADING_TOLERANCE) {
      car.yaw = avoid.laneHeading;
      car.posX = avoid.homeX + laneForwardX * nextAlong;
      car.posZ = avoid.homeZ + laneForwardZ * nextAlong;
      car.avoid = null;
      car.stuckTime = 0;
      return;
    }

    const moved = Math.hypot(car.posX - prevX, car.posZ - prevZ);
    if (moved < NPC_STUCK_SPEED * deltaSeconds) {
      car.stuckTime += deltaSeconds;
      if (car.stuckTime >= NPC_STUCK_SECONDS) {
        car.stuckTime = 0;
        car.avoid = {
          phase: 'reverse',
          laneHeading: avoid.laneHeading,
          homeX: avoid.homeX,
          homeZ: avoid.homeZ,
          reverseDist: 0,
          blockedTime: 0,
        };
      }
    } else {
      car.stuckTime = 0;
    }
  }

  function driveTraffic(car, deltaSeconds) {
    const edge = 6;
    if (car.avoid) {
      driveTrafficAvoid(car, deltaSeconds, edge);
      return;
    }
    const forwardX = Math.sin(car.yaw);
    const forwardZ = Math.cos(car.yaw);
    const yieldBlocker = trafficBlockerInDirection(car, forwardX, forwardZ, TRAFFIC_YIELD_CLEARANCE, 0);
    if (yieldBlocker && yieldBlocker.car.kind === 'traffic' && isCarReversing(yieldBlocker.car)) {
      car.avoid = { phase: 'yield' };
      car.stuckTime = 0;
      driveTrafficAvoid(car, deltaSeconds, edge);
      return;
    }
    const prevX = car.posX;
    const prevZ = car.posZ;
    const eastLimit = car.posZ > WORLD_PAD && car.posZ < WORLD_END_Z - WORLD_PAD ? TRACK_START_X - edge : WORLD_END_X + edge;
    const coastDistance = forwardX < -0.5 ? car.posX + edge
      : forwardX > 0.5 ? eastLimit - car.posX
      : forwardZ < -0.5 ? car.posZ + edge : WORLD_END_Z + edge - car.posZ;
    if (!car.coastTurn && coastDistance <= 0) {
      car.coastTurn = { posX: car.posX, posZ: car.posZ, heading: car.yaw, angle: 0 };
    }
    let frontBlocker = null;
    if (car.coastTurn) {
      const accelRate = car.speed < 0 ? TRAFFIC_BRAKE : TRAFFIC_ACCEL;
      car.speed = approachSpeed(car.speed, COAST_TURN_SPEED, accelRate, TRAFFIC_BRAKE, deltaSeconds);
      coastTurn(car, deltaSeconds);
    } else {
      const coastLimit = Math.sqrt(COAST_TURN_SPEED ** 2 + 2 * TRAFFIC_BRAKE * Math.max(0, coastDistance));
      frontBlocker = trafficBlockerInDirection(car, forwardX, forwardZ, TRAFFIC_LOOKAHEAD_BASE, Math.max(0, car.speed));
      const targetSpeed = frontBlocker ? 0 : Math.min(car.cruise, coastLimit);
      const accelRate = car.speed < 0 ? TRAFFIC_BRAKE : TRAFFIC_ACCEL;
      car.speed = approachSpeed(car.speed, targetSpeed, accelRate, TRAFFIC_BRAKE, deltaSeconds);
      const nextX = car.posX + forwardX * car.speed * deltaSeconds;
      const nextZ = car.posZ + forwardZ * car.speed * deltaSeconds;
      if ((car.speed < 0 && isTrafficSolid(nextX, nextZ)) || peopleBlockCar(car, nextX, nextZ, car.yaw)) {
        car.speed = approachSpeed(car.speed, 0, TRAFFIC_BRAKE, TRAFFIC_BRAKE, deltaSeconds);
      } else {
        car.posX = nextX;
        car.posZ = nextZ;
      }
    }

    const moved = Math.hypot(car.posX - prevX, car.posZ - prevZ);
    if (moved < NPC_STUCK_SPEED * deltaSeconds) {
      const waitingInQueue = Boolean(
        frontBlocker &&
        frontBlocker.car.kind === 'traffic' &&
        (Math.sin(frontBlocker.car.yaw) * forwardX + Math.cos(frontBlocker.car.yaw) * forwardZ) > 0.7
      );
      if (waitingInQueue) {
        car.stuckTime = 0;
        return;
      }
      car.stuckTime += deltaSeconds;
      if (car.stuckTime >= NPC_STUCK_SECONDS) {
        car.stuckTime = 0;
        if (car.coastTurn) {
          car.avoid = {
            phase: 'reverse',
            laneHeading: car.coastTurn.heading,
            homeX: car.coastTurn.posX,
            homeZ: car.coastTurn.posZ,
            reverseDist: 0,
            blockedTime: 0,
          };
        } else {
          const bypass = findTrafficBypass(car, car.yaw, car.posX, car.posZ, edge);
          if (bypass) {
            car.avoid = {
              phase: 'bypass',
              laneHeading: car.yaw,
              homeX: car.posX,
              homeZ: car.posZ,
              sideOffset: bypass.sideOffset,
              passAlong: bypass.passAlong,
            };
          } else {
            car.avoid = {
              phase: 'reverse',
              laneHeading: car.yaw,
              homeX: car.posX,
              homeZ: car.posZ,
              reverseDist: 0,
              blockedTime: 0,
            };
          }
        }
      }
    } else {
      car.stuckTime = 0;
    }
  }

  function rollShovedCar(car, deltaSeconds) {
    const fwdX = Math.sin(car.yaw);
    const fwdZ = Math.cos(car.yaw);
    if (moveWithCollision(car, fwdX * car.speed * deltaSeconds, fwdZ * car.speed * deltaSeconds, CAR_COLLISION_RADIUS)) {
      car.speed *= -0.2;
    }
    const decel = BRAKE_DECEL * 0.5 * deltaSeconds;
    car.speed = Math.abs(car.speed) <= decel ? 0 : car.speed - Math.sign(car.speed) * decel;
  }

  function carObbOverlap(carA, carB) {
    const fAx = Math.sin(carA.yaw), fAz = Math.cos(carA.yaw);
    const rAx = fAz, rAz = -fAx;
    const fBx = Math.sin(carB.yaw), fBz = Math.cos(carB.yaw);
    const rBx = fBz, rBz = -fBx;
    const deltaX = carA.posX - carB.posX;
    const deltaZ = carA.posZ - carB.posZ;
    let minOverlap = Infinity;
    let bestNx = 0;
    let bestNz = 0;
    for (const [axisX, axisZ] of [[fAx, fAz], [rAx, rAz], [fBx, fBz], [rBx, rBz]]) {
      const projA = CAR_HALF_LENGTH * Math.abs(fAx * axisX + fAz * axisZ) + CAR_HALF_WIDTH * Math.abs(rAx * axisX + rAz * axisZ);
      const projB = CAR_HALF_LENGTH * Math.abs(fBx * axisX + fBz * axisZ) + CAR_HALF_WIDTH * Math.abs(rBx * axisX + rBz * axisZ);
      const dist = deltaX * axisX + deltaZ * axisZ;
      const overlap = projA + projB - Math.abs(dist);
      if (overlap <= 0) return null;
      if (overlap < minOverlap) {
        minOverlap = overlap;
        const sign = dist < 0 ? -1 : 1;
        bestNx = axisX * sign;
        bestNz = axisZ * sign;
      }
    }
    return { normX: bestNx, normZ: bestNz, depth: minOverlap };
  }

  function collideWithPlayerCar(car) {
    const driven = game.car;
    const hit = dist2D(car, driven) < 5.4 ? carObbOverlap(driven, car) : null;
    if (!hit) return;
    const pushEach = hit.depth * 0.5 + 0.02;
    moveWithCollision(driven, hit.normX * pushEach, hit.normZ * pushEach, CAR_COLLISION_RADIUS);
    if (car.kind !== 'cop' || !game.cops.includes(car)) {
      moveWithCollision(car, -hit.normX * pushEach, -hit.normZ * pushEach, CAR_COLLISION_RADIUS);
    }
    const drivenTravel = driven.yaw + (driven.slip || 0);
    const dvx = Math.sin(drivenTravel) * driven.speed;
    const dvz = Math.cos(drivenTravel) * driven.speed;
    const cvx = Math.sin(car.yaw) * car.speed;
    const cvz = Math.cos(car.yaw) * car.speed;
    const closingSpeed = (cvx - dvx) * hit.normX + (cvz - dvz) * hit.normZ;
    const drivenSpeed = Math.abs(driven.speed);
    if (closingSpeed <= 0) return;
    const impulse = closingSpeed * 0.65;
    setCarVelocity(driven, dvx + hit.normX * impulse, dvz + hit.normZ * impulse);
    car.speed += (-hit.normX * Math.sin(car.yaw) - hit.normZ * Math.cos(car.yaw)) * impulse;
    const shove = clamp(closingSpeed * 0.04, 0, 0.9);
    moveWithCollision(car, -hit.normX * shove, -hit.normZ * shove, CAR_COLLISION_RADIUS);
    if (closingSpeed > 6) sound.crash(game.time, closingSpeed, true);
    if (drivenSpeed > 40 * MPH_TO_MPS && car.kind === 'traffic' && game.crashCooldown === 0) {
      game.crashCooldown = 1.7;
      addHeat();
      say('Traffic collision reported.', NOTE_SECONDS);
    }
    if (closingSpeed >= WRECK_IMPACT) {
      markWreck(car);
      if (!cheats.noCrash && !game.demo) wreckPlayerCar(closingSpeed);
    } else if (closingSpeed > 6 && game.time >= game.crashFineUntil) {
      game.crashFineUntil = game.time + CRASH_FINE_COOLDOWN;
      deductCash(CRASH_FINE, 'Crash damage');
    }
  }

  function updateTraffic(deltaSeconds) {
    for (let idx = 0; idx < game.cars.length; idx++) {
      const car = game.cars[idx];
      // A car that the player left in the air or on top of an obstacle falls when nothing holds it up.
      if (car !== game.car && (car.lift > 0 || car.supportTopY > -Infinity)) updateCarHeight(car, carFloorY(car), deltaSeconds);
      if (car.kind === 'traffic') {
        driveTraffic(car, deltaSeconds);
      } else if ((car.kind === 'parked' || car.kind === 'wreck') && Math.abs(car.speed) > 0.05) {
        rollShovedCar(car, deltaSeconds);
      }
      if (game.car && car !== game.car && carHeightAboveGround(game.car) < CAR_ROOF_HEIGHT) collideWithPlayerCar(car);
    }
  }

  function copBlockedByCar(cop, deltaX, deltaZ) {
    const others = queryAround(carGrid, cop.posX + deltaX, cop.posZ + deltaZ, COP_CAR_CLEARANCE + MOVER_QUERY_PAD, nearCarsForCop);
    for (let idx = 0; idx < others.length; idx++) {
      const other = others[idx];
      if (other === cop || other === game.car) continue;
      const relX = cop.posX - other.posX;
      const relZ = cop.posZ - other.posZ;
      const nextSq = (relX + deltaX) ** 2 + (relZ + deltaZ) ** 2;
      if (nextSq < COP_CAR_CLEARANCE ** 2 && nextSq < relX * relX + relZ * relZ) return true;
    }
    return false;
  }

  function copClearDistance(cop, heading, maxDist) {
    const dirX = Math.sin(heading);
    const dirZ = Math.cos(heading);
    for (let dist = 2; dist <= maxDist; dist += 2) {
      const probeX = cop.posX + dirX * dist;
      const probeZ = cop.posZ + dirZ * dist;
      if (isSolid(probeX, probeZ, COP_COLLISION_RADIUS)) return dist - 2;
      const others = queryAround(carGrid, probeX, probeZ, COP_CAR_CLEARANCE + MOVER_QUERY_PAD, nearCarsForCop);
      for (let idx = 0; idx < others.length; idx++) {
        const other = others[idx];
        if (other !== cop && other !== game.car && Math.hypot(other.posX - probeX, other.posZ - probeZ) < COP_CAR_CLEARANCE) {
          return dist - 2;
        }
      }
    }
    return maxDist;
  }

  function chooseCopReverseTurn(cop, desiredHeading) {
    const rightClear = copClearDistance(cop, cop.yaw + NPC_COP_PROBE_ANGLE, 12);
    const leftClear = copClearDistance(cop, cop.yaw - NPC_COP_PROBE_ANGLE, 12);
    if (rightClear !== leftClear) return rightClear > leftClear ? 1 : -1;
    const headingError = angleDiff(cop.yaw, desiredHeading);
    return Math.abs(headingError) > 0.1 ? Math.sign(headingError) : 1;
  }

  function updatePursuit(deltaSeconds) {
    if (game.heat <= 0) return;
    const actor = getActor();
    game.copCooldown -= deltaSeconds;
    if (game.cops.length < game.heat && game.copCooldown <= 0) {
      spawnCopNear(actor);
      game.copCooldown = 2.6;
    }

    let spotted = false;
    let busted = false;
    for (let copIdx = 0; copIdx < game.cops.length; copIdx++) {
      const cop = game.cops[copIdx];
      const distanceToActor = dist2D(cop, actor);
      if (distanceToActor < 48 && hasLineOfSightCoords(cop.posX, cop.posZ, actor.posX, actor.posZ, 0.3)) {
        spotted = true;
      }

      const waypoint = findWaypoint(cop, actor);
      const desired = Math.atan2(waypoint.posX - cop.posX, waypoint.posZ - cop.posZ);
      if (cop.avoid && cop.avoid.phase === 'reverse') {
        const avoid = cop.avoid;
        const forwardClear = copClearDistance(cop, cop.yaw, NPC_COP_CLEAR_LOOKAHEAD) >= NPC_COP_CLEAR_LOOKAHEAD;
        if (avoid.reverseDist >= NPC_COP_MIN_REVERSE_DIST && forwardClear) {
          cop.avoid = { phase: 'bypass', heading: cop.yaw, distRemaining: NPC_COP_CLEAR_LOOKAHEAD };
          cop.stuckTime = 0;
        } else if (avoid.reverseDist >= NPC_MAX_REVERSE_DIST) {
          cop.speed = 0;
          cop.avoid = null;
          cop.stuckTime = 0;
        } else {
          const prevX = cop.posX;
          const prevZ = cop.posZ;
          cop.speed = approachSpeed(cop.speed, -NPC_REVERSE_SPEED, COP_BRAKE, REVERSE_ACCEL, deltaSeconds);
          if (!forwardClear) {
            cop.yaw += avoid.reverseTurn * NPC_COP_REVERSE_TURN_RATE * deltaSeconds;
          }
          const stepX = Math.sin(cop.yaw) * cop.speed * deltaSeconds;
          const stepZ = Math.cos(cop.yaw) * cop.speed * deltaSeconds;
          if (copBlockedByCar(cop, stepX, stepZ) || peopleBlockCar(cop, cop.posX + stepX, cop.posZ + stepZ, cop.yaw)) {
            cop.speed = approachSpeed(cop.speed, 0, COP_BRAKE, COP_BRAKE, deltaSeconds);
          } else if (moveWithCollision(cop, stepX, stepZ, COP_COLLISION_RADIUS)) {
            cop.speed = 0;
            cop.avoid = null;
            cop.stuckTime = 0;
          }
          const backed = Math.hypot(cop.posX - prevX, cop.posZ - prevZ);
          avoid.reverseDist += backed;
          if (cop.avoid && backed < NPC_STUCK_SPEED * deltaSeconds) {
            avoid.blockedTime += deltaSeconds;
            if (avoid.blockedTime >= NPC_STUCK_SECONDS) {
              cop.speed = 0;
              cop.avoid = null;
              cop.stuckTime = 0;
            }
          } else if (cop.avoid) {
            avoid.blockedTime = 0;
          }
        }
      } else {
        const prevX = cop.posX;
        const prevZ = cop.posZ;
        const bypass = cop.avoid && cop.avoid.phase === 'bypass' ? cop.avoid : null;
        const steerTarget = bypass ? bypass.heading : desired;
        const copTurnRate = Math.min(3.9, TIRE_GRIP_G * GRAVITY / Math.max(Math.abs(cop.speed), MIN_GRIP_SPEED));
        cop.yaw += clamp(angleDiff(cop.yaw, steerTarget), -copTurnRate * deltaSeconds, copTurnRate * deltaSeconds);
        const accelRate = cop.speed < 0 ? COP_BRAKE : COP_ACCEL;
        const baseTarget = distanceToActor < 12 ? 13 : 29 + game.heat * 2;
        const targetSpeed = bypass ? Math.min(NPC_BYPASS_SPEED, baseTarget) : baseTarget;
        cop.speed = approachSpeed(cop.speed, targetSpeed, accelRate, COP_BRAKE, deltaSeconds);

        const stepX = Math.sin(cop.yaw) * cop.speed * deltaSeconds;
        const stepZ = Math.cos(cop.yaw) * cop.speed * deltaSeconds;
        if (copBlockedByCar(cop, stepX, stepZ) || peopleBlockCar(cop, cop.posX + stepX, cop.posZ + stepZ, cop.yaw)) {
          cop.speed = approachSpeed(cop.speed, 0, COP_BRAKE, COP_BRAKE, deltaSeconds);
        } else if (moveWithCollision(cop, stepX, stepZ, COP_COLLISION_RADIUS)) {
          cop.speed *= 0.3;
        }
        const moved = Math.hypot(cop.posX - prevX, cop.posZ - prevZ);
        if (bypass) {
          bypass.distRemaining -= moved;
          if (bypass.distRemaining <= 0) cop.avoid = null;
        }
        if (moved < NPC_STUCK_SPEED * deltaSeconds) {
          cop.stuckTime += deltaSeconds;
          if (cop.stuckTime >= NPC_STUCK_SECONDS) {
            cop.stuckTime = 0;
            cop.avoid = {
              phase: 'reverse',
              reverseDist: 0,
              blockedTime: 0,
              reverseTurn: chooseCopReverseTurn(cop, desired),
            };
          }
        } else {
          cop.stuckTime = 0;
        }
      }

      const canBust = game.car ? Math.abs(game.car.speed) < 20 * MPH_TO_MPS : !game.player.air;
      if (distanceToActor < 12 * FOOT_TO_M && canBust) {
        busted = true;
      }
    }

    game.unseenTime = spotted ? 0 : game.unseenTime + deltaSeconds;
    if (busted) {
      beginWasted();
    } else if (game.unseenTime > 10) {
      game.heat = 0;
      endPursuit();
      game.copCooldown = 0;
      say('Patrol lost.', NOTE_SECONDS);
      sound.cue('escaped');
    }
  }

  // Delivery missions, Coca-Cola purchase, vehicle boarding/exiting, and game lifecycle.
  function randomRoadPoint(fromPt, minDist) {
    let bestPt = null;
    let bestDist = -1;
    for (let attempt = 0; attempt < 40; attempt++) {
      const alongZ = rand() < 0.5;
      const road = Math.floor(rand() * ((alongZ ? GRID_COLS : GRID_ROWS) + 1)) * BLOCK_STEP;
      const pos = 16 + rand() * ((alongZ ? WORLD_END_Z : WORLD_END_X) - 32);
      const candidate = alongZ ? { posX: road, posZ: pos } : { posX: pos, posZ: road };
      if (candidate.posX > TRACK_START_X && candidate.posX < WORLD_END_X && candidate.posZ > WORLD_PAD && candidate.posZ < WORLD_END_Z - WORLD_PAD) {
        continue;
      }
      const distance = dist2D(candidate, fromPt);
      if (distance >= minDist) return candidate;
      if (distance > bestDist) {
        bestPt = candidate;
        bestDist = distance;
      }
    }
    return bestPt;
  }

  function generateMission(origin) {
    const area = MISSION_AREAS[Math.floor(rand() * MISSION_AREAS.length)];
    const mType = MISSION_TYPES[Math.floor(rand() * MISSION_TYPES.length)];
    const start = randomRoadPoint(origin, 180);
    const stopCount = 3 + Math.floor(rand() * 2);
    const stops = [];
    let prevPt = start;
    let totalDist = 0;

    for (let stopIdx = 0; stopIdx < stopCount; stopIdx++) {
      const nextPt = randomRoadPoint(prevPt, 240);
      totalDist += Math.abs(nextPt.posX - prevPt.posX) + Math.abs(nextPt.posZ - prevPt.posZ);
      stops.push(nextPt);
      prevPt = nextPt;
    }

    return {
      name: `${area} ${mType}`,
      start,
      stops,
      time: Math.round(totalDist / 18) + 12,
      pay: Math.max(300, Math.round((totalDist * 0.6) / 25) * 25),
    };
  }

  function updateMission(deltaSeconds) {
    const mission = game.mission;
    const target = getMissionTarget();
    if (game.stage < 0) {
      if (game.car && dist2D(game.car, target) < 5) {
        game.stage = 0;
        game.timer = mission.time;
        say(`${mission.name} started.`, NOTE_SECONDS);
        sound.cue('start');
      }
      return;
    }
    game.timer -= deltaSeconds;
    if (game.timer <= 0) {
      game.stage = -1;
      say('Time expired. Return to the pickup.', NOTE_SECONDS);
      sound.cue('fail');
    } else if (game.car && dist2D(game.car, target) < 5.5) {
      game.stage++;
      if (game.stage === mission.stops.length) {
        game.cash += mission.pay;
        game.stage = -1;
        if (!game.cheatUsedInRun) {
          persistSavedCash(game.cash);
        }
        if (game.cash >= WIN_CASH_TARGET) {
          beginCelebration(game.cash);
          return;
        }
        game.mission = generateMission(getActor());
        say(`Delivery complete. +$${mission.pay}`, NOTE_SECONDS);
        sound.cue('complete');
      } else {
        say('Checkpoint reached.', NOTE_SECONDS);
        sound.cue('checkpoint');
      }
    }
  }

  function buyCola() {
    if (game.cash < COLA_PRICE) {
      say(`Not enough cash for a Coca-Cola ($${COLA_PRICE}).`, NOTE_SECONDS);
      return;
    }
    game.cash -= COLA_PRICE;
    if (!game.cheatUsedInRun) persistSavedCash(game.cash);
    sound.cue('checkpoint');
    say(`Bought an ice-cold Coca-Cola! (-$${COLA_PRICE})`, NOTE_SECONDS);
  }

  function canBuyMuffler() {
    return !game.demo && !game.paused && !game.wasted && !game.celebration
      && Boolean(game.car) && game.car.kind !== 'wreck' && !game.car.muffled;
  }

  function buyMuffler() {
    if (!canBuyMuffler()) return;
    if (game.cash < MUFFLER_PRICE) {
      say(`Not enough cash for a muffler ($${MUFFLER_PRICE}).`, NOTE_SECONDS);
      return;
    }
    game.cash -= MUFFLER_PRICE;
    if (!game.cheatUsedInRun) persistSavedCash(game.cash);
    game.car.muffled = true;
    sound.cue('checkpoint');
    say(`Muffler installed. The engine is silent. (-$${MUFFLER_PRICE})`, NOTE_SECONDS);
  }

  function leaveCar() {
    const car = game.car;
    const carSpeed = car.speed;
    const exitSpeed = Math.abs(carSpeed);
    const exitHeight = carHeightAboveGround(car);
    const bailOut = exitSpeed > EXIT_MAX_SPEED || exitHeight > CAR_AIRBORNE_MIN_LIFT;
    let chosenPos = null;
    for (const sideAngle of [Math.PI / 2, -Math.PI / 2, Math.PI]) {
      const worldAngle = car.yaw + sideAngle;
      const offset = sideAngle === Math.PI ? 3.6 : 2.35;
      const exitPos = {
        posX: car.posX + Math.sin(worldAngle) * offset,
        posZ: car.posZ + Math.cos(worldAngle) * offset,
      };
      const blocked = isSolid(exitPos.posX, exitPos.posZ, 0.5) ||
        game.cars.some(otherCar => otherCar !== car && dist2D(otherCar, exitPos) < 2);
      if (!blocked) {
        chosenPos = exitPos;
        break;
      }
    }
    if (!chosenPos) {
      if (!bailOut) {
        say('No room to exit.', NOTE_SECONDS);
        return;
      }
      chosenPos = {
        posX: car.posX + Math.cos(car.yaw) * 2.2,
        posZ: car.posZ - Math.sin(car.yaw) * 2.2,
      };
    }
    game.player.posX = chosenPos.posX;
    game.player.posZ = chosenPos.posZ;
    game.player.yaw = car.yaw;
    game.camYaw = game.player.yaw;
    game.camOrbit = 0;
    game.camEye = null;
    if (car.kind !== 'wreck') car.kind = 'parked';
    car.speed = 0;
    game.car = null;
    sound.door(false);
    if (bailOut) {
      const travel = car.yaw + (car.slip || 0);
      const push = Math.sign(carSpeed || 1) * Math.min(exitSpeed, 45) * 0.65;
      const velX = Math.sin(travel) * push;
      const velZ = Math.cos(travel) * push;
      const floorY = groundHeightAt(game.player.posX, game.player.posZ);
      game.player.air = {
        jump: false,
        relY: exitHeight + CAR_BAILOUT_LAUNCH_Y,
        worldY: floorY + exitHeight + CAR_BAILOUT_LAUNCH_Y,
        velX,
        velZ,
        velY: car.velY + Math.min(7.5, exitSpeed * 0.24),
        spin: 5.5,
        fatal: true,
        impactSpeed: exitSpeed,
      };
      game.camYaw = flightYawOrFallback(velX, velZ, car.yaw);
      game.player.moving = false;
    }
  }

  function createWindsurf() {
    return {
      rideType: 'windsurf',
      posX: WINDSURF_SPAWN_X,
      posZ: WINDSURF_SPAWN_Z,
      yaw: Math.PI,
      speed: 0,
      leeway: 0,
      yawRate: 0,
      roll: 0,
      sailTrim: WINDSURF_INITIAL_SAIL_TRIM,
      mastTilt: 0,
      neutralizing: false,
      riding: false,
      color: PALETTE.vehicles[1],
      sailColor: PALETTE.vehicles[2],
    };
  }

  function dismountWindsurf(board) {
    board.riding = false;
    board.neutralizing = false;
    board.speed = 0;
    board.leeway = 0;
    board.yawRate = 0;
    board.roll = 0;
    game.player.posX = board.posX;
    game.player.posZ = board.posZ;
    game.player.yaw = board.yaw;
    game.camYaw = game.player.yaw;
    game.camOrbit = 0;
    game.camEye = null;
  }

  function canBuyElectricMotor() {
    return !game.demo && !game.paused && !game.wasted && !game.celebration
      && Boolean(game.paramotor && game.paramotor.riding) && !game.paramotor.electric;
  }

  // The upgrade replaces the powered paraglider's loud two-stroke motor with an electric one that only whines.
  function buyElectricMotor() {
    if (!canBuyElectricMotor()) return;
    if (game.cash < ELECTRIC_MOTOR_PRICE) {
      say(`Not enough cash to upgrade to electric ($${ELECTRIC_MOTOR_PRICE}).`, NOTE_SECONDS);
      return;
    }
    game.cash -= ELECTRIC_MOTOR_PRICE;
    if (!game.cheatUsedInRun) persistSavedCash(game.cash);
    game.paramotor.electric = true;
    sound.cue('checkpoint');
    say(`Upgraded to an electric motor. The paraglider hums quietly. (-$${ELECTRIC_MOTOR_PRICE})`, NOTE_SECONDS);
  }

  function dismountParamotor(craft) {
    const surfaceY = Math.max(WATER_Y, groundHeightAt(craft.posX, craft.posZ));
    const clearance = craft.posY - surfaceY;
    const craftSpeed = craft.speed;
    const craftVy = craft.velY;
    craft.riding = false;
    craft.speed = 0;
    craft.velY = 0;
    craft.roll = 0;
    craft.pitch = 0;
    game.player.posX = craft.posX + Math.cos(craft.yaw) * 1.6;
    game.player.posZ = craft.posZ - Math.sin(craft.yaw) * 1.6;
    game.player.yaw = craft.yaw;
    game.camYaw = game.player.yaw;
    game.camOrbit = 0;
    game.camEye = null;
    if (clearance > PARAMOTOR_SAFE_EXIT_HEIGHT) {
      const floorY = groundHeightAt(game.player.posX, game.player.posZ);
      const dropHeight = Math.max(0, craft.posY - Math.max(WATER_Y, floorY));
      const velX = Math.sin(craft.yaw) * craftSpeed * 0.6;
      const velZ = Math.cos(craft.yaw) * craftSpeed * 0.6;
      const startWorldY = Math.max(floorY, craft.posY);
      game.player.air = {
        jump: false,
        relY: startWorldY - floorY,
        worldY: startWorldY,
        velX,
        velZ,
        velY: Math.min(0, craftVy),
        spin: 4.5,
        fatal: true,
        impactSpeed: Math.max(WASTED_IMPACT, Math.sqrt(2 * GRAVITY * dropHeight)),
      };
      game.camYaw = flightYawOrFallback(velX, velZ, craft.yaw);
      game.player.moving = false;
    }
  }

  function toggleVehicle() {
    const activeRide = getActiveRide();
    if (activeRide) {
      if (activeRide.rideType === 'car') leaveCar();
      else if (activeRide.rideType === 'windsurf') dismountWindsurf(activeRide);
      else if (activeRide.rideType === 'paramotor') dismountParamotor(activeRide);
      return;
    }
    if (game.player.air || game.time < game.player.getUpAt) return;

    const available = findAvailableInteraction();
    if (!available) return;

    if (available.kind === 'cola') {
      buyCola();
      return;
    }
    if (available.kind === 'windsurf') {
      game.windsurf.riding = true;
      if (Math.abs(game.windsurf.sailTrim) < WINDSURF_PLAYER_CLEAR_TRIM) {
        game.windsurf.sailTrim = (game.windsurf.sailTrim < 0 ? -1 : 1) * WINDSURF_PLAYER_CLEAR_TRIM;
      }
      game.submergedTime = 0;
      game.camYaw = game.windsurf.yaw;
      game.camOrbit = 0;
      game.camEye = null;
      return;
    }
    if (available.kind === 'paramotor') {
      game.paramotor.riding = true;
      game.submergedTime = 0;
      game.camYaw = game.paramotor.yaw;
      game.camOrbit = 0;
      game.camEye = null;
      return;
    }

    const nearby = available.car;
    if (nearby.kind === 'traffic' || nearby.kind === 'cop') {
      addHeat();
      say('Patrol alerted. Stay out of sight.', NOTE_SECONDS);
    }
    removeFromPursuit(nearby);
    nearby.kind = 'player';
    nearby.coastTurn = null;
    // The player's car carries its rotation rate between steps; a rotation left from a past drive does not apply now.
    nearby.spinRate = 0;
    nearby.keySteer = 0;
    nearby.brakePedal = 0;
    nearby.throttlePedal = 0;
    resetNpcReverse(nearby);
    game.car = nearby;
    sound.door(true);
  }

  function resetGame() {
    game.wasted = null;
    game.celebration = null;
    const deterministic = Boolean(cheats.noCrash);
    game.cheatUsedInRun = deterministic;
    seedRandom(deterministic ? RESET_SEED : randomSeed());
    game.player = {
      posX: PLAYER_START.posX,
      posZ: PLAYER_START.posZ,
      yaw: PLAYER_START.yaw,
      stride: 0,
      moving: false,
      air: null,
      getUpAt: 0,
    };
    game.car = null;
    if (deterministic) {
      game.windFromAngle = TESTMODE_WIND_FROM_SOUTH;
      game.windSpeedMph = TESTMODE_WIND_MPH;
    } else {
      game.windFromAngle = Math.random() * TAU;
      game.windSpeedMph = WIND_MIN_MPH + Math.random() * (WIND_MAX_MPH - WIND_MIN_MPH);
    }
    game.windSpeedTargetMph = game.windSpeedMph;
    game.windsurf = createWindsurf();
    game.paramotor = {
      rideType: 'paramotor',
      posX: PARAMOTOR_SPAWN_X,
      posY: groundHeightAt(PARAMOTOR_SPAWN_X, PARAMOTOR_SPAWN_Z) + 0.15,
      posZ: PARAMOTOR_SPAWN_Z,
      yaw: Math.PI,
      speed: 0,
      velY: 0,
      roll: 0,
      pitch: 0,
      riding: false,
      throttle: 0,
      electric: false,
      color: PALETTE.colaRed,
      accentColor: PALETTE.sunHalo,
    };
    game.cars = [
      makeCar(STARTER_CAR.posX, STARTER_CAR.posZ, STARTER_CAR.yaw, PALETTE.mint, 'parked', false),
      makeCar(BLOCK_STEP + PARKED_CORNER_CLEARANCE, BLOCK_STEP - PARKED_CURB_OFFSET, -Math.PI / 2, PALETTE.vehicles[0], 'parked', false),
    ];

    for (let idx = 0; idx < 28; idx++) {
      const posX = (idx % TRACK_COL_START) * BLOCK_STEP + PARKED_CORNER_CLEARANCE + rand() * (BLOCK_STEP - 2 * PARKED_CORNER_CLEARANCE);
      const posZ = (1 + Math.floor(idx / TRACK_COL_START) % (GRID_ROWS - 1)) * BLOCK_STEP - PARKED_CURB_OFFSET;
      game.cars.push(makeCar(posX, posZ, -Math.PI / 2, pick(PALETTE.vehicles), 'parked', false));
    }

    for (let idx = 0; idx < 54; idx++) {
      const heading = pick([0, Math.PI / 2, Math.PI, -Math.PI / 2]);
      const vertical = Math.abs(Math.cos(heading)) > 0.5;
      let road = Math.floor(rand() * ((vertical ? GRID_COLS : GRID_ROWS) + 1)) * BLOCK_STEP;
      if (vertical && road > TRACK_START_X && road < WORLD_END_X) road = TRACK_START_X;
      const maxPos = !vertical && road > 0 && road < WORLD_END_Z ? TRACK_START_X : (vertical ? WORLD_END_Z : WORLD_END_X);
      const along = rand() * maxPos;
      const posX = vertical ? road - Math.cos(heading) * 3.4 : along;
      const posZ = vertical ? along : road + Math.sin(heading) * 3.4;
      const trafficCar = makeCar(posX, posZ, heading, pick(PALETTE.vehicles), 'traffic', false);
      trafficCar.cruise = 11 + rand() * 8;
      trafficCar.speed = trafficCar.cruise;
      if (!game.cars.some(otherCar => dist2D(otherCar, trafficCar) < 10)) {
        game.cars.push(trafficCar);
      }
    }

    let movedFromStarterSidewalk = false;
    game.peds = Array.from({ length: 42 }, (_unusedSlot, pedIndex) => {
      if (pedIndex === 0) {
        return {
          posX: BLOCK_STEP + 13.7,
          posZ: STARTER_CAR.posZ - 6.0,
          horizontal: false,
          lo: 16,
          hi: BLOCK_STEP - 16,
          speed: -2.0,
          color: pick(PALETTE.vehicles),
          gender: rand() < 0.5 ? 'dame' : 'gent',
          skin: rand() < 0.5 ? 'chocolate' : 'milk',
          stride: rand() * TAU,
          moving: true,
          yaw: Math.PI,
          air: null,
          getUpAt: 0,
        };
      }
      const horizontal = rand() < 0.5;
      const laneCount = horizontal ? GRID_ROWS : TRACK_COL_START;
      const walkCount = horizontal ? TRACK_COL_START : GRID_ROWS;
      let lane = (1 + Math.floor(rand() * (laneCount - 1))) * BLOCK_STEP + pick([-13.7, 13.7]);
      const lo = Math.floor(rand() * walkCount) * BLOCK_STEP + 16;
      const hi = lo + BLOCK_STEP - 32;
      if (!horizontal && Math.abs(lane - (BLOCK_STEP + 13.7)) < 0.1 && lo === 16) {
        if (!movedFromStarterSidewalk) {
          lane = BLOCK_STEP - 13.7;
          movedFromStarterSidewalk = true;
        } else {
          lane = 2 * BLOCK_STEP + 13.7;
        }
      }
      const pos = lerp(lo, hi, rand());
      const speed = pick([-1, 1]) * (1.8 + rand());
      return {
        posX: horizontal ? pos : lane,
        posZ: horizontal ? lane : pos,
        horizontal,
        lo,
        hi,
        speed,
        color: pick(PALETTE.vehicles),
        gender: rand() < 0.5 ? 'dame' : 'gent',
        skin: rand() < 0.5 ? 'chocolate' : 'milk',
        stride: rand() * TAU,
        moving: true,
        yaw: horizontal ? Math.sign(speed) * Math.PI / 2 : (speed < 0 ? Math.PI : 0),
        air: null,
        getUpAt: 0,
      };
    });

    const pool = game.cars.slice(1);
    for (let slotIdx = pool.length - 1; slotIdx > 0; slotIdx--) {
      const swapIdx = Math.floor(rand() * (slotIdx + 1));
      const held = pool[slotIdx];
      pool[slotIdx] = pool[swapIdx];
      pool[swapIdx] = held;
    }
    const slickCount = Math.max(1, Math.round(pool.length * 0.1));
    for (let idx = 0; idx < slickCount; idx++) {
      pool[idx].slick = true;
    }

    game.cops = [];
    game.dogs = buildDogs(game.peds);
    trackSpectators = buildTrackSpectators();
    game.lamps = lampSpots.map(spot => ({
      posX: spot.posX,
      posZ: spot.posZ,
      sideSign: spot.sideSign,
      tilt: 0,
      tiltVel: 0,
      fallAngle: 0,
      knocked: false,
    }));
    indexLamps();
    game.policeFleet = [[1, 1], [4, 1], [7, 1], [3, 3], [6, 3], [7, 3], [1, 4], [7, 4]].map(([colIdx, rowIdx]) => {
      const copCar = makeCar(colIdx * BLOCK_STEP + 28, rowIdx * BLOCK_STEP - PARKED_CURB_OFFSET, -Math.PI / 2, PALETTE.white, 'cop', false);
      copCar.police = true;
      return copCar;
    });
    game.cars.push(...game.policeFleet);
    game.mission = generateMission(game.player);
    buildClouds(rand);
    game.starSeed = deterministic ? STAR_SEED : randomSeed();
    game.shootingStarSeed = deterministic ? 0 : randomSeed();
    game.stage = -1;
    game.timer = 0;
    syncPlayLimitsFromStorage(Date.now());
    game.cash = game.demo ? 0 : playLimits.savedCash;
    game.heat = 0;
    game.unseenTime = 0;
    game.copCooldown = 0;
    game.crashCooldown = 0;
    game.crashFineUntil = 0;
    game.time = 0;
    game.submergedTime = 0;
    game.playerMoved = false;
    game.paused = false;
    game.interactQueued = false;
    game.camYaw = PLAYER_START.yaw;
    game.camOrbit = 0;
    game.camDragging = false;
    game.camMode = CAMERA_MODE_CHASE;
    game.camEye = null;

    sound.nextStepAt = 0;
    sound.nextCrashAt = 0;
    if (!game.demo) sound.resetRadioQueue();
    clearAllInput();
    if (!cheats.noCrash) {
      const startPrompt = input.touch.enabled
        ? 'Walk to the closest car and tap Enter.'
        : 'Walk to the closest car and press E.';
      say(startPrompt, 6);
    }
  }

  function exitDemo() {
    if (getPlayLockState(Date.now()) !== null) return;
    game.demo = false;
    if (!cheats.noCrash) game.night = isLocalNight(new Date());
    resetGame();
    if (cheats.noCrash) putPlayerInClosestFastCar();
    if (!sound.muted) sound.activate();
  }

  function returnToDemo() {
    if (game.celebration) return;
    flushPlayLimits(Date.now());
    if (document.pointerLockElement) document.exitPointerLock();
    resetGame();
    startDemo();
  }

  function updateClouds(deltaSeconds) {
    const windBlowAngle = game.windFromAngle + Math.PI;
    const cloudWindScale = game.windSpeedMph / 10;
    const windSin = Math.sin(windBlowAngle) * cloudWindScale;
    const windCos = Math.cos(windBlowAngle) * cloudWindScale;
    for (let cloudIdx = 0; cloudIdx < clouds.length; cloudIdx++) {
      const cloud = clouds[cloudIdx];
      cloud.posX += windSin * cloud.speed * deltaSeconds;
      cloud.posZ += windCos * cloud.speed * deltaSeconds;
      if (cloud.posX > WORLD_END_X + CLOUD_WRAP) cloud.posX = -CLOUD_WRAP;
      else if (cloud.posX < -CLOUD_WRAP) cloud.posX = WORLD_END_X + CLOUD_WRAP;
      if (cloud.posZ > WORLD_END_Z + CLOUD_WRAP) cloud.posZ = -CLOUD_WRAP;
      else if (cloud.posZ < -CLOUD_WRAP) cloud.posZ = WORLD_END_Z + CLOUD_WRAP;
    }
  }

  function updateSimulation(deltaSeconds) {
    game.time += deltaSeconds;
    updateWind(deltaSeconds);
    if (game.celebration) {
      updateClouds(deltaSeconds);
      updateCelebration(deltaSeconds);
      return;
    }
    if (!game.demo && !game.paused && !document.hidden && document.hasFocus()) {
      if (recordActivePlayTime(deltaSeconds, Date.now())) return;
    }
    if (game.demo && demoFinished()) {
      resetGame();
      startDemo();
    }
    if (game.wasted) {
      game.wasted.remaining -= deltaSeconds;
      if (game.wasted.remaining <= 0) finishWasted();
      return;
    }
    game.crashCooldown = Math.max(0, game.crashCooldown - deltaSeconds);
    updateClouds(deltaSeconds);

    if (game.interactQueued) {
      toggleVehicle();
      game.interactQueued = false;
    }

    indexMovers();
    updatePlayer(deltaSeconds);
    if (game.windsurf && !game.windsurf.riding) {
      const board = game.windsurf;
      const windBlowAngle = game.windFromAngle + Math.PI;
      const windSpeedMps = currentWindSpeedMps();
      const targetTrim = windsurfNeutralSailTrim(board.yaw, Math.sin(windBlowAngle) * windSpeedMps, Math.cos(windBlowAngle) * windSpeedMps, windSpeedMps);
      const trimStep = WINDSURF_SAIL_NEUTRAL_RATE * deltaSeconds;
      board.sailTrim = angleDiff(0, board.sailTrim + clamp(angleDiff(board.sailTrim, targetTrim), -trimStep, trimStep));
      board.mastTilt = lerp(board.mastTilt, 0, Math.min(1, deltaSeconds * 8));
    }
    if (game.paramotor && !game.paramotor.riding) {
      const craft = game.paramotor;
      const floorY = Math.max(WATER_Y + PARAMOTOR_MIN_WATER_CLEARANCE, groundHeightAt(craft.posX, craft.posZ) + 0.15);
      if (craft.posY > floorY) {
        craft.posY = Math.max(floorY, craft.posY - PARAMOTOR_UNMANNED_DESCENT * deltaSeconds);
      }
    }
    updateLamps(deltaSeconds);

    const carStrikesPeople = Boolean(game.car && Math.abs(game.car.speed) >= 3 && carHeightAboveGround(game.car) < PLAYER_HEIGHT);
    const carSin = carStrikesPeople ? Math.sin(game.car.yaw) : 0;
    const carCos = carStrikesPeople ? Math.cos(game.car.yaw) : 0;
    for (let pedIdx = 0; pedIdx < game.peds.length; pedIdx++) {
      updatePedestrian(game.peds[pedIdx], deltaSeconds, carStrikesPeople, carSin, carCos);
    }
    updateDogs(deltaSeconds);
    updateTrackSpectators(deltaSeconds, carStrikesPeople, carSin, carCos);

    if (game.demo) {
      updateDemoPolice(deltaSeconds);
    } else {
      updateTraffic(deltaSeconds);
      updatePursuit(deltaSeconds);
    }
    if (!game.wasted) updateMission(deltaSeconds);
  }

  Object.assign(STA, {
    DEMO_ROADSIDE_FROM,
    DEMO_CHASE_ORBIT,
    WINDSURF_TOP_SPEED,
    PARAMOTOR_SAFE_EXIT_HEIGHT,
    COLA_VENDOR_POS,
    game,
    cheats,
    playerLook,
    loadPlayerLook,
    savePlayerLook,
    input,
    getActiveRide,
    getActor,
    getMissionTarget,
    say,
    isHeld,
    applyStickDeadzone,
    mouseSteer,
    mouseThrottle,
    clearDriveMouse,
    syncMouseActor,
    clearTouchStick,
    endCameraDrag,
    clearAllInput,
    enableTouchUi,
    findAvailableInteraction,
    endPursuit,
    setCheat,
    turnCheatOff,
    trackCheatKey,
    recordCheatTap,
    demoRoadsideEye,
    startDemo,
    getTrackSpectators,
    resetGame,
    exitDemo,
    returnToDemo,
    toggleVehicle,
    canBuyMuffler,
    buyMuffler,
    canBuyElectricMotor,
    buyElectricMotor,
    updateWindsurf,
    updateSimulation,
  });
}(window));
