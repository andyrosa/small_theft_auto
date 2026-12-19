(function (rootScope) {
  'use strict';

  const STA = rootScope.STA || (rootScope.STA = {});

  const byId = elementId => document.getElementById(elementId);
  const TAU = Math.PI * 2;

  const clamp = (value, minVal, maxVal) => Math.max(minVal, Math.min(maxVal, value));
  const lerp = (startVal, endVal, blend) => startVal + (endVal - startVal) * blend;
  const dist2D = (pointA, pointB) => Math.hypot(pointA.posX - pointB.posX, pointA.posZ - pointB.posZ);
  const angleDiff = (fromAngle, toAngle) => Math.atan2(Math.sin(toAngle - fromAngle), Math.cos(toAngle - fromAngle));
  const slowBy = (speed, amount) => Math.sign(speed) * Math.max(0, Math.abs(speed) - amount);

  function smooth01(rawProgress) {
    const clamped = clamp(rawProgress, 0, 1);
    return clamped * clamped * (3 - 2 * clamped);
  }

  function approachSpeed(currentSpeed, targetSpeed, accelRate, decelRate, deltaSeconds) {
    return currentSpeed < targetSpeed
      ? Math.min(targetSpeed, currentSpeed + accelRate * deltaSeconds)
      : Math.max(targetSpeed, currentSpeed - decelRate * deltaSeconds);
  }

  const hexToRgb = hexStr => hexStr.match(/../g).map(hexPair => parseInt(hexPair, 16) / 255);
  const shade = (rgb, factor) => rgb.map(channel => clamp(channel * factor, 0, 1));

  function createRng(initialSeed) {
    let state = initialSeed >>> 0;
    return function nextUnit() {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return state / 4294967296;
    };
  }

  function randomSeed() {
    return Math.floor(Math.random() * 4294967296) >>> 0;
  }

  let sharedRng = createRng(0);
  function seedRandom(seedValue) {
    sharedRng = createRng(seedValue);
  }
  function rand() {
    return sharedRng();
  }
  const pick = items => items[Math.floor(rand() * items.length)];

  // Shader material identifiers (carried explicitly per vertex so fragment
  // shading never guesses surface kind from RGB color thresholds).
  const MAT_SURFACE = 0;
  const MAT_WATER = 1;
  const MAT_EMISSIVE = 2;
  const MAT_WINDOW_LIT = 3;
  const MAT_WINDOW_DARK = 4;
  const MAT_VEHICLE_LIGHT = 5;
  const MAT_LAMP_BULB = 6;
  const MAT_CLOUD = 7;

  // Physical and world layout constants.
  const GRAVITY = 9.81;
  const FOOT_TO_M = 0.3048;
  const MILE_TO_M = 1609.344;
  const MPH_PER_MPS = 2.23694;
  const MPH_DISPLAY_PER_MPS = 2.24;
  const MPH_TO_MPS = 1 / MPH_PER_MPS;

  const BLOCK_STEP = 76;
  const GRID_COLS = 10;
  const GRID_ROWS = 5;
  const TRACK_COL_START = 8;
  const TRACK_START_X = TRACK_COL_START * BLOCK_STEP;
  const WORLD_END_X = BLOCK_STEP * GRID_COLS;
  const WORLD_END_Z = BLOCK_STEP * GRID_ROWS;
  const WORLD_PAD = 13;

  const PARKED_CURB_OFFSET = WORLD_PAD - 1.4;
  const PARKED_CORNER_CLEARANCE = WORLD_PAD + 6 + 2.5;
  const STARTER_CAR = {
    posX: BLOCK_STEP + PARKED_CURB_OFFSET,
    posZ: BLOCK_STEP - PARKED_CORNER_CLEARANCE,
    yaw: Math.PI,
  };
  const PLAYER_START_Z_OFFSET = 9;
  const PLAYER_START = {
    posX: BLOCK_STEP - WORLD_PAD - 0.7,
    posZ: STARTER_CAR.posZ - PLAYER_START_Z_OFFSET,
    yaw: Math.PI / 2,
  };

  const WATER_Y = -2.4;
  const COAST_WALL_OUT = 1.2;
  const SAND_TOP_Y = -1.5;
  const SAND_END_OUT = 26;
  const SAND_END_Y = WATER_Y - 0.2;
  const SHALLOW_OCEAN_MARGIN = 57.5;
  const DEEP_OCEAN_HALF_SPAN = 3000;
  const WATER_LINE_OUT = COAST_WALL_OUT + (SAND_TOP_Y - WATER_Y) / (SAND_TOP_Y - SAND_END_Y) * (SAND_END_OUT - COAST_WALL_OUT);
  const SEAWALL_PARAPET_TOP_Y = 0.72;
  const PLAYER_HEIGHT = 1.76;
  const OCEAN_LIMIT_OUT = 1.5 * MILE_TO_M;
  const CAMERA_MIN_WATER_CLEARANCE = 2 * FOOT_TO_M;
  // The C key, left click, and the touch view button cycle the camera modes in this order.
  const CAMERA_MODE_CHASE = 'chase';
  const CAMERA_MODE_AERIAL = 'aerial';
  const CAMERA_MODE_POV = 'pov';
  const CAMERA_MODE_DOWN = 'down';
  const CAMERA_MODE_ORDER = [CAMERA_MODE_CHASE, CAMERA_MODE_AERIAL, CAMERA_MODE_POV, CAMERA_MODE_DOWN];
  const ISLET_SAND_TOP_Y = WATER_Y - 0.2 + 1.35;
  const ISLET_GRASS_TOP_Y = WATER_Y + 1.0 + 1.1;
  const AUTO_JUMP_LOOKAHEAD = 1.2;
  const AUTO_JUMP_MIN_STEP = 0.5;
  const AUTO_JUMP_CLEARANCE = 0.75;
  const AUTO_JUMP_MIN_SPEED = 6.5;

  const ISLETS = [
    [-75, -70, 42, 34],
    [WORLD_END_X + 80, 120, 56, 40],
    [160, WORLD_END_Z + 85, 64, 36],
    [-75, WORLD_END_Z + 60, 48, 44],
    [WORLD_END_X + 80, -70, 38, 52],
  ];

  const TRACK_CENTER_X = (TRACK_START_X + WORLD_END_X) / 2;
  const TRACK_CENTER_Z = WORLD_END_Z / 2;
  const TRACK_OUTER_HALF_X = 60;
  const TRACK_INNER_HALF_X = 28;
  const TRACK_MID_RADIUS = (TRACK_OUTER_HALF_X + TRACK_INNER_HALF_X) / 2;
  const TRACK_STRAIGHT_HALF_Z = 108;
  const TRACK_CURB_WIDTH = 1.6;
  const TRACK_SKIRT_WIDTH = 12;
  const TRACK_NORTH_ELEVATION = 25 * FOOT_TO_M;
  const TRACK_SOUTH_BANK_ANGLE = 18 * Math.PI / 180;
  const FLAT_CITY_MAX_X = TRACK_CENTER_X - TRACK_OUTER_HALF_X - TRACK_CURB_WIDTH - TRACK_SKIRT_WIDTH - 2;

  const SKY_COLOR = [0.56, 0.77, 0.94];
  const NIGHT_SKY_COLOR = [0.03, 0.05, 0.12];
  const SUN_RAW_DIR = [0.52, 0.34, -0.78];
  const SUN_RAW_LEN = Math.hypot(SUN_RAW_DIR[0], SUN_RAW_DIR[1], SUN_RAW_DIR[2]);
  const SUN_DIR = [
    SUN_RAW_DIR[0] / SUN_RAW_LEN,
    SUN_RAW_DIR[1] / SUN_RAW_LEN,
    SUN_RAW_DIR[2] / SUN_RAW_LEN,
  ];
  const MOON_RAW_DIR = [0.52, 0.08, -0.85];
  const MOON_RAW_LEN = Math.hypot(MOON_RAW_DIR[0], MOON_RAW_DIR[1], MOON_RAW_DIR[2]);
  const MOON_DIR = [
    MOON_RAW_DIR[0] / MOON_RAW_LEN,
    MOON_RAW_DIR[1] / MOON_RAW_LEN,
    MOON_RAW_DIR[2] / MOON_RAW_LEN,
  ];

  const PALETTE = {
    asphalt: hexToRgb('414252'),
    sidewalk: hexToRgb('777687'),
    seawall: hexToRgb('8b8b96'),
    sand: hexToRgb('dfc596'),
    oceanDeep: hexToRgb('1e658f'),
    oceanShallow: hexToRgb('3aa3b8'),
    foam: hexToRgb('d8f4f8'),
    grass: hexToRgb('506b66'),
    yellow: hexToRgb('cca776'),
    glass: hexToRgb('353e58'),
    lit: hexToRgb('e8b879'),
    dark: hexToRgb('202637'),
    white: hexToRgb('ebedf6'),
    mint: hexToRgb('72f5c6'),
    trunk: hexToRgb('73564e'),
    leafDark: hexToRgb('547c68'),
    leafLight: hexToRgb('658c74'),
    skinMilk: hexToRgb('f0ccb8'),
    skinChocolate: hexToRgb('6f432c'),
    beacon: hexToRgb('ffd077'),
    sunCore: hexToRgb('fff9d6'),
    sunHalo: hexToRgb('ffd175'),
    moonCore: hexToRgb('f4f7ff'),
    moonMare: hexToRgb('e1e7f5'),
    cloud: hexToRgb('f6f8fc'),
    starWarm: hexToRgb('fff3d6'),
    starCool: hexToRgb('cfe0ff'),
    sirenRedOn: hexToRgb('ff4680'),
    sirenRedOff: hexToRgb('64324f'),
    sirenBlueOn: hexToRgb('55aaff'),
    sirenBlueOff: hexToRgb('29467d'),
    colaRed: hexToRgb('d81f2a'),
    salvoStone: hexToRgb('d6c5a0'),
    salvoTrim: hexToRgb('b5a07a'),
    salvoDome: hexToRgb('9c8a6c'),
    handConcrete: hexToRgb('e2ded4'),
    vehicles: ['ed7187', '69dccc', 'f1ad6b', '9996d8', 'a6bad2', '79a7d1', 'e2ccd7'].map(hexToRgb),
    buildings: ['69768c', '958195', '77758d', '697f89', 'a18884', '8b8199'].map(hexToRgb),
  };

  const SKIN_COLORS = {
    milk: PALETTE.skinMilk,
    chocolate: PALETTE.skinChocolate,
  };

  const WORLD_SEED = 332;
  const RESET_SEED = 12345;
  const SPECTATOR_SEED = 424242;
  const STAR_SEED = 918273;
  const UNDERWATER_AIR_SECONDS = 20;

  // Vehicle & driving constants.
  const CAR_WHEELBASE = 2.7;
  const FAMILY_MAX_FRONT_WHEEL_ANGLE = 29 * Math.PI / 180;
  const SLICK_MAX_FRONT_WHEEL_ANGLE = 27 * Math.PI / 180;
  const TIRE_GRIP_G = 0.9;
  const SLICK_TIRE_GRIP_G = 1.2;
  const MIN_GRIP_SPEED = 1;
  const SLIDE_SCRUB_DECEL = 0.4 * GRAVITY;
  const FRONT_AXLE_GRIP_SHARE = 0.55;
  const MIN_LATERAL_GRIP_SHARE = 0.45;
  const MAX_LONG_G_RATIO = Math.sqrt(1 - MIN_LATERAL_GRIP_SHARE ** 2);
  const RESTORE_YAW_RATE = 2.4;
  // Full steering input asks the front tires for this multiple of the grip limit, so a player
  // can overdrive them: inputs above 1 / STEER_OVERDRIVE_RATIO slide the front tires (understeer).
  const STEER_OVERDRIVE_RATIO = 1.5;
  // A sliding tire grips below its peak; full overdrive leaves the front tires this share of peak grip.
  const FRONT_SLIDE_GRIP_RATIO = 0.8;
  // The handbrake's locked rear tires slide, so they grip at the same share of peak as sliding front tires.
  const LOCKED_TIRE_GRIP_RATIO = FRONT_SLIDE_GRIP_RATIO;
  // A held steering key turns the wheel the way a driver's hands do: quickly to KEY_STEER_GENTLE_INPUT, which corners
  // at 68% of the grip limit (the limit is input 1 / STEER_OVERDRIVE_RATIO), then slowly onward to full lock. A short
  // hold turns within grip and stays silent; a key held through a long corner winds past the limit after about
  // 1.2 s, and the front tires slide and squeal. Before this, a key gave full input at once, which overdrove the
  // front tires in every turn above about 7 m/s, so no keyboard turn was quiet.
  const KEY_STEER_GENTLE_INPUT = 0.45;
  const KEY_STEER_TURN_IN_RATE = 3;
  const KEY_STEER_WIND_RATE = 0.2;
  // A released wheel returns to center at this rate (input per second).
  const KEY_STEER_CENTER_RATE = 4;
  // Speed lost to the scrubbing front tires at full overdrive.
  const UNDERSTEER_SCRUB_DECEL = 0.3 * GRAVITY;
  // A car this far above the ground has no traction. The margin keeps the one-step hops of a fast car over a gentle crest from taking steering away.
  const CAR_AIRBORNE_MIN_LIFT = 0.1;
  const WALL_SCRAPE_FRICTION = 0.35;
  const WALL_BOUNCE = 0.24;
  const CAR_HALF_LENGTH = 2.45;
  const CAR_HALF_WIDTH = 1.04;
  const CAR_COLLISION_RADIUS = 1.34;
  const BRAKE_DECEL = 1.0 * GRAVITY;
  const COAST_DECEL = 0.1 * GRAVITY;
  const REVERSE_ACCEL = 0.3 * GRAVITY;
  const THROTTLE_BRAKE_MIN_SPEED = 0.5;
  // A held brake key or touch Brake button presses the brake pedal (share of BRAKE_DECEL) first to KEY_BRAKE_START_PEDAL,
  // then builds it by KEY_BRAKE_BUILD_RATE per second to full; releasing frees it at once. A short press slows gently and
  // quietly; a long hold reaches the tires' grip, squeals, and on the family car locks the wheels.
  const KEY_BRAKE_START_PEDAL = 0.3;
  const KEY_BRAKE_BUILD_RATE = 0.8;
  // A held throttle key or touch Gas button moves the throttle pedal toward full, and a released one toward 0,
  // at these rates (share of full per second), so tapping gives a partial pedal and a gentle, quiet launch.
  const KEY_THROTTLE_RISE_RATE = 2.5;
  const KEY_THROTTLE_FALL_RATE = 5;
  // Drive wheels that ask for this multiple of what their tires transmit spin fully; spinning tires transmit
  // SPINNING_TIRE_GRIP_RATIO of it, as a sliding tire grips below its peak.
  const FULL_WHEELSPIN_RATIO = 1.6;
  const SPINNING_TIRE_GRIP_RATIO = FRONT_SLIDE_GRIP_RATIO;

  // launchG is the most acceleration the drive wheels' tires transmit. Near a standstill, the automatic transmission's
  // torque converter multiplies the engine's push, so at full throttle the drive wheels ask for launchSpinRatio times
  // that at rest, falling to 1 at spinEndSpeed (m/s): the wheels spin at launch, briefly and faintly on the family car,
  // longer and loudly on the slick car.
  function makeEngine(launchG, wattsPerKg, topSpeed, launchSpinRatio, spinEndSpeed) {
    return {
      launchAccel: launchG * GRAVITY,
      wattsPerKg,
      topSpeed,
      dragPerSpeedSquared: wattsPerKg / topSpeed ** 3,
      launchSpinRatio,
      spinEndSpeed,
    };
  }
  const FAMILY_CAR_ENGINE = makeEngine(0.5, 75, 100 * MPH_TO_MPS, 1.25, 3);
  const SLICK_CAR_ENGINE = makeEngine(1.0, 300, 150 * MPH_TO_MPS, 1.6, 9);

  // The car's forward acceleration (m/s^2) at throttle pedal share pedal (0 to 1), and the share of full wheelspin (0 to 1).
  function driveWheelAccel(engine, speed, pedal, uncapped) {
    const converterRatio = 1 + (engine.launchSpinRatio - 1) * Math.max(0, 1 - Math.abs(speed) / engine.spinEndSpeed);
    const push = pedal * Math.min(engine.launchAccel * converterRatio, engine.wattsPerKg / Math.max(speed, MIN_GRIP_SPEED));
    const wheelspin = clamp((push / engine.launchAccel - 1) / (FULL_WHEELSPIN_RATIO - 1), 0, 1);
    const transmitted = Math.min(push, engine.launchAccel * (1 - (1 - SPINNING_TIRE_GRIP_RATIO) * wheelspin));
    const accel = uncapped ? transmitted : transmitted - engine.dragPerSpeedSquared * speed * speed;
    return { accel, wheelspin };
  }

  function engineAccel(engine, speed, uncapped) {
    return driveWheelAccel(engine, speed, 1, uncapped).accel;
  }

  const WRECK_IMPACT = 35 * MPH_TO_MPS;
  const WASTED_IMPACT = 70 * MPH_TO_MPS;
  const PED_WASTED_IMPACT = 25 * MPH_TO_MPS;
  const ENTER_CAR_DISTANCE = 14 * FOOT_TO_M;
  const ENTER_CAR_MAX_SPEED = 45 * MPH_TO_MPS;
  const EXIT_MAX_SPEED = 18 * MPH_TO_MPS;

  const NOTE_SECONDS = 3.2;
  const DAY_START_HOUR = 6;
  const NIGHT_START_HOUR = 18;

  function isLocalNight(nowDate) {
    const hour = nowDate.getHours();
    return hour < DAY_START_HOUR || hour >= NIGHT_START_HOUR;
  }

  const COLA_SHACK_X = BLOCK_STEP;
  const COLA_SHACK_Z = -WORLD_PAD - 5.2;
  const COLA_PRICE = 1;
  const MUFFLER_PRICE = 50;
  const ELECTRIC_MOTOR_PRICE = 75;

  const CLOUD_WRAP = 1100;
  const CLOUD_FADE_MARGIN = 260;

  Object.assign(STA, {
    byId,
    TAU,
    clamp,
    lerp,
    dist2D,
    angleDiff,
    slowBy,
    smooth01,
    approachSpeed,
    hexToRgb,
    shade,
    createRng,
    randomSeed,
    seedRandom,
    rand,
    pick,
    MAT_SURFACE,
    MAT_WATER,
    MAT_EMISSIVE,
    MAT_WINDOW_LIT,
    MAT_WINDOW_DARK,
    MAT_VEHICLE_LIGHT,
    MAT_LAMP_BULB,
    MAT_CLOUD,
    GRAVITY,
    FOOT_TO_M,
    MILE_TO_M,
    MPH_PER_MPS,
    MPH_DISPLAY_PER_MPS,
    MPH_TO_MPS,
    BLOCK_STEP,
    GRID_COLS,
    GRID_ROWS,
    TRACK_COL_START,
    TRACK_START_X,
    WORLD_END_X,
    WORLD_END_Z,
    WORLD_PAD,
    PARKED_CURB_OFFSET,
    PARKED_CORNER_CLEARANCE,
    STARTER_CAR,
    PLAYER_START,
    WATER_Y,
    COAST_WALL_OUT,
    SAND_TOP_Y,
    SAND_END_OUT,
    SAND_END_Y,
    SHALLOW_OCEAN_MARGIN,
    DEEP_OCEAN_HALF_SPAN,
    WATER_LINE_OUT,
    SEAWALL_PARAPET_TOP_Y,
    PLAYER_HEIGHT,
    OCEAN_LIMIT_OUT,
    CAMERA_MIN_WATER_CLEARANCE,
    CAMERA_MODE_CHASE,
    CAMERA_MODE_AERIAL,
    CAMERA_MODE_POV,
    CAMERA_MODE_DOWN,
    CAMERA_MODE_ORDER,
    ISLET_SAND_TOP_Y,
    ISLET_GRASS_TOP_Y,
    AUTO_JUMP_LOOKAHEAD,
    AUTO_JUMP_MIN_STEP,
    AUTO_JUMP_CLEARANCE,
    AUTO_JUMP_MIN_SPEED,
    ISLETS,
    TRACK_CENTER_X,
    TRACK_CENTER_Z,
    TRACK_OUTER_HALF_X,
    TRACK_INNER_HALF_X,
    TRACK_MID_RADIUS,
    TRACK_STRAIGHT_HALF_Z,
    TRACK_CURB_WIDTH,
    TRACK_SKIRT_WIDTH,
    TRACK_NORTH_ELEVATION,
    TRACK_SOUTH_BANK_ANGLE,
    FLAT_CITY_MAX_X,
    SKY_COLOR,
    NIGHT_SKY_COLOR,
    SUN_DIR,
    MOON_DIR,
    PALETTE,
    SKIN_COLORS,
    WORLD_SEED,
    RESET_SEED,
    SPECTATOR_SEED,
    STAR_SEED,
    UNDERWATER_AIR_SECONDS,
    CAR_WHEELBASE,
    FAMILY_MAX_FRONT_WHEEL_ANGLE,
    SLICK_MAX_FRONT_WHEEL_ANGLE,
    TIRE_GRIP_G,
    SLICK_TIRE_GRIP_G,
    MIN_GRIP_SPEED,
    SLIDE_SCRUB_DECEL,
    FRONT_AXLE_GRIP_SHARE,
    MAX_LONG_G_RATIO,
    RESTORE_YAW_RATE,
    STEER_OVERDRIVE_RATIO,
    KEY_STEER_GENTLE_INPUT,
    KEY_STEER_TURN_IN_RATE,
    KEY_STEER_WIND_RATE,
    KEY_STEER_CENTER_RATE,
    FRONT_SLIDE_GRIP_RATIO,
    LOCKED_TIRE_GRIP_RATIO,
    UNDERSTEER_SCRUB_DECEL,
    CAR_AIRBORNE_MIN_LIFT,
    WALL_SCRAPE_FRICTION,
    WALL_BOUNCE,
    CAR_HALF_LENGTH,
    CAR_HALF_WIDTH,
    CAR_COLLISION_RADIUS,
    BRAKE_DECEL,
    COAST_DECEL,
    REVERSE_ACCEL,
    THROTTLE_BRAKE_MIN_SPEED,
    KEY_BRAKE_START_PEDAL,
    KEY_BRAKE_BUILD_RATE,
    KEY_THROTTLE_RISE_RATE,
    KEY_THROTTLE_FALL_RATE,
    driveWheelAccel,
    FAMILY_CAR_ENGINE,
    SLICK_CAR_ENGINE,
    engineAccel,
    WRECK_IMPACT,
    WASTED_IMPACT,
    PED_WASTED_IMPACT,
    ENTER_CAR_DISTANCE,
    ENTER_CAR_MAX_SPEED,
    EXIT_MAX_SPEED,
    NOTE_SECONDS,
    isLocalNight,
    COLA_SHACK_X,
    COLA_SHACK_Z,
    COLA_PRICE,
    MUFFLER_PRICE,
    ELECTRIC_MOTOR_PRICE,
    CLOUD_WRAP,
    CLOUD_FADE_MARGIN,
  });
}(window));
