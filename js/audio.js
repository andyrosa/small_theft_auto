(function (rootScope) {
  'use strict';

  const STA = rootScope.STA;
  const {
    TAU, clamp, dist2D, carFloorY,
    FAMILY_CAR_ENGINE, SLICK_CAR_ENGINE, WRECK_IMPACT, CAR_AIRBORNE_MIN_LIFT,
  } = STA;

  const RADIO_VOLUME = 0.6;
  const BASE_MASTER_GAIN = 0.45;
  const VOLUME_STEP = 0.1;
  const MIN_AUDIBLE_VOLUME = 0.1;
  const MAX_VOLUME = 1.0;
  const POLICE_RADIO_SONG_ID = 'kingston-crossroads';
  const RADIO_BAG_BOUNDARY_GUARD = 3;
  const DEMO_RADIO_SONG_ID = 'westside-808';
  const RADIO_NOTE_SECONDS = 2.2;
  const RADIO_STEPS_PER_BAR = 16;
  const FULL_PLAY_PERCENT = 100;
  const LONG_RADIO_SONG_MIN_SECONDS = 30;

  const SOUND_MUTED_STORAGE_KEY = 'smallTheftAuto.muted.v1';
  const SOUND_VOLUME_STORAGE_KEY = 'smallTheftAuto.volume.v1';

  // iOS plays Web Audio in its "ambient" audio session, which the Ring/Silent switch mutes, and plays a
  // media element in its "playback" session, which the switch leaves audible. The session keeper is a
  // looping silent <audio> element that moves the page into the "playback" session.
  // Finding (iPhone, iOS 15.8.8, Safari 15.6, Silent mode on, 2026-12-08): Web Audio was inaudible with
  // the context running at a peak of -16 dBFS, and audible while a silent <audio> element looped.
  // Evidence: docs/evidence/ios-silent-audio/results.txt.
  const SESSION_KEEPER_SAMPLE_RATE = 8000;
  const SESSION_KEEPER_SAMPLE_COUNT = 4000;
  const WAV_HEADER_BYTES = 44;
  const WAV_FORMAT_CHUNK_BYTES = 16;
  const WAV_PCM_FORMAT = 1;
  const WAV_SILENT_8_BIT_SAMPLE = 0x80;

  function isIosDevice() {
    // iPadOS 13 and later reports the platform "MacIntel"; its touch points tell it from a Mac.
    return /iPhone|iPad|iPod/.test(navigator.userAgent)
      || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }

  function createSessionKeeper() {
    const wavBytes = new ArrayBuffer(WAV_HEADER_BYTES + SESSION_KEEPER_SAMPLE_COUNT);
    const view = new DataView(wavBytes);
    const writeTag = (byteOffset, tag) => {
      for (let charIdx = 0; charIdx < tag.length; charIdx++) {
        view.setUint8(byteOffset + charIdx, tag.charCodeAt(charIdx));
      }
    };
    // 8-bit mono PCM: one byte per sample, so the byte rate equals the sample rate and the block size is 1.
    writeTag(0, 'RIFF');
    view.setUint32(4, WAV_HEADER_BYTES - 8 + SESSION_KEEPER_SAMPLE_COUNT, true);
    writeTag(8, 'WAVE');
    writeTag(12, 'fmt ');
    view.setUint32(16, WAV_FORMAT_CHUNK_BYTES, true);
    view.setUint16(20, WAV_PCM_FORMAT, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, SESSION_KEEPER_SAMPLE_RATE, true);
    view.setUint32(28, SESSION_KEEPER_SAMPLE_RATE, true);
    view.setUint16(32, 1, true);
    view.setUint16(34, 8, true);
    writeTag(36, 'data');
    view.setUint32(40, SESSION_KEEPER_SAMPLE_COUNT, true);
    new Uint8Array(wavBytes, WAV_HEADER_BYTES).fill(WAV_SILENT_8_BIT_SAMPLE);

    const keeper = document.createElement('audio');
    keeper.loop = true;
    keeper.setAttribute('playsinline', '');
    keeper.src = URL.createObjectURL(new Blob([wavBytes], { type: 'audio/wav' }));
    return keeper;
  }

  const FAMILY_GEARBOX = {
    upshift: [0.34, 0.68],
    downshift: [0.27, 0.58],
    ratios: [1 / 0.34, 1 / 0.68, 1.0],
  };
  const SLICK_GEARBOX = {
    upshift: [0.18, 0.34, 0.50, 0.67, 0.84],
    downshift: [0.13, 0.28, 0.43, 0.60, 0.77],
    ratios: [1 / 0.18, 1 / 0.34, 1 / 0.50, 1 / 0.67, 1 / 0.84, 1.0],
  };

  const ENGINE_SHIFT_DIP_SECONDS = 0.11;
  const PARAM_RAMP_SECONDS = 0.045;
  const ENGINE_SOURCE_HEIGHT = 1.15;
  const ENGINE_REF_DISTANCE = Math.hypot(10.4, 4.1);
  const ENGINE_ROLLOFF = 0.35;
  const ENGINE_MAX_CLOSE_GAIN = 1.35;
  const ENGINE_MIN_FILTER_SCALE = 0.35;
  const ENGINE_MAX_FILTER_SCALE = 1.15;
  const SPEED_OF_SOUND = 343;
  const ENGINE_DOPPLER_MIN = 0.75;
  const ENGINE_DOPPLER_MAX = 1.35;
  const ENGINE_DOPPLER_MAX_DT = 0.1;
  const ENGINE_OVERDRIVE_MAX_RPM = 1.6;

  // A drift angle below SQUEAL_MIN_SLIP_SIN is a tire working within grip, so it stays silent.
  const SQUEAL_MIN_SLIP_SIN = 0.05;
  const SQUEAL_FULL_SLIP_SIN = 0.3;
  // Braking that uses this share of the tires' grip starts to squeal, and braking at the grip limit squeals fully,
  // so the family car (1.0 g brakes on 0.9 g tires) squeals fully and the slick car (1.2 g tires) squeals partly.
  const SQUEAL_MIN_BRAKE_GRIP_SHARE = 0.7;
  // Overdriven front tires start to squeal at this combined (cornering and driving) load and squeal fully at
  // SQUEAL_FULL_LOAD_G, so the family car turning at full lock (0.72 g) only murmurs, while the slick car at full
  // lock (0.96 g) squeals fully. Without this, full steering at any speed above about 7 m/s squealed at full volume.
  const SQUEAL_MIN_LOAD_G = 0.7;
  const SQUEAL_FULL_LOAD_G = 0.9;
  // Below this speed a sliding tire rubs rather than squeals.
  const SQUEAL_MIN_SPEED = 3;
  const SQUEAL_FULL_SPEED = 10;
  // The narrow band passes a small share of the noise power, so the gain is high: at 0.16, a full squeal
  // measured 0.0065 RMS against the engine's 0.0895 at 25 m/s (headless Chrome, 2026-12-11).
  const SQUEAL_MAX_GAIN = 1.05;
  const SQUEAL_BASE_HZ = 950;
  const SQUEAL_RISE_HZ = 350;
  const SQUEAL_FILTER_Q = 14;
  const SQUEAL_WOBBLE_HZ = 60;
  const SQUEAL_WOBBLE_RATE = 7;

  // The largest of front-tire understeer, whole-car drift, hard or locked braking, locked rear wheels, and launch
  // wheelspin sets the squeal, from 0 (gripping) to 1. Tires off the ground are silent. Spinning drive wheels squeal at
  // any car speed, because their tread slides fast over the road even when the car barely moves.
  function tireSlideAmount(car) {
    if (car.lift > CAR_AIRBORNE_MIN_LIFT) return 0;
    const speedShare = clamp((Math.abs(car.speed) - SQUEAL_MIN_SPEED) / (SQUEAL_FULL_SPEED - SQUEAL_MIN_SPEED), 0, 1);
    const driftShare = clamp((Math.abs(Math.sin(car.slip || 0)) - SQUEAL_MIN_SLIP_SIN) / (SQUEAL_FULL_SLIP_SIN - SQUEAL_MIN_SLIP_SIN), 0, 1);
    const brakeShare = clamp(((car.brakeGripShare || 0) - SQUEAL_MIN_BRAKE_GRIP_SHARE) / (1 - SQUEAL_MIN_BRAKE_GRIP_SHARE), 0, 1);
    const lockedShare = car.rearLocked ? 1 : 0;
    const loadShare = clamp(((car.tireLoadG || 0) - SQUEAL_MIN_LOAD_G) / (SQUEAL_FULL_LOAD_G - SQUEAL_MIN_LOAD_G), 0, 1);
    const understeerShare = (car.frontOverdrive || 0) * loadShare;
    return Math.max(speedShare * Math.max(understeerShare, driftShare, brakeShare, lockedShare), car.wheelspin || 0);
  }

  // A narrow band of looping noise gives the pitched hiss of rubber sliding on asphalt.
  function makeSquealLoop(audioCtx, noiseBuffer, destination) {
    const source = audioCtx.createBufferSource();
    const filter = audioCtx.createBiquadFilter();
    const gain = audioCtx.createGain();
    source.buffer = noiseBuffer;
    source.loop = true;
    filter.type = 'bandpass';
    filter.frequency.value = SQUEAL_BASE_HZ;
    filter.Q.value = SQUEAL_FILTER_Q;
    gain.gain.value = 0;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(destination);
    source.start();
    return { source, filter, gain };
  }

  // High above the ground, the powered paraglider pilot hears a soft, gusting wind. It fades in from
  // WIND_MIN_CLEARANCE and reaches full strength at WIND_FULL_CLEARANCE above the ground or water.
  const WIND_MIN_CLEARANCE = 12;
  const WIND_FULL_CLEARANCE = 45;
  const WIND_FULL_AIRSPEED = 21.5;
  const WIND_MAX_GAIN = 0.1;
  const WIND_BASE_HZ = 320;
  const WIND_GUST_HZ = 240;
  const WIND_SPEED_HZ = 160;
  const WIND_BUFFER_SECONDS = 4;
  const WIND_LOOP_FADE_SECONDS = 0.25;
  const WIND_BROWN_LEAK = 0.02;

  // Brown noise has the deep, soft rush of moving air. The buffer's tail is blended into its head so the
  // loop joins without a click.
  function makeWindBuffer(audioCtx) {
    const sampleRate = audioCtx.sampleRate;
    const loopLength = Math.round(sampleRate * WIND_BUFFER_SECONDS);
    const fadeLength = Math.round(sampleRate * WIND_LOOP_FADE_SECONDS);
    const raw = new Float32Array(loopLength + fadeLength);
    let level = 0;
    for (let sampleIdx = 0; sampleIdx < raw.length; sampleIdx++) {
      level = level * (1 - WIND_BROWN_LEAK) + (Math.random() * 2 - 1) * WIND_BROWN_LEAK * 4;
      raw[sampleIdx] = level;
    }
    for (let fadeIdx = 0; fadeIdx < fadeLength; fadeIdx++) {
      const headShare = fadeIdx / fadeLength;
      raw[fadeIdx] = raw[fadeIdx] * headShare + raw[loopLength + fadeIdx] * (1 - headShare);
    }
    let peak = 0;
    for (let sampleIdx = 0; sampleIdx < loopLength; sampleIdx++) peak = Math.max(peak, Math.abs(raw[sampleIdx]));
    const buffer = audioCtx.createBuffer(1, loopLength, sampleRate);
    const outData = buffer.getChannelData(0);
    for (let sampleIdx = 0; sampleIdx < loopLength; sampleIdx++) outData[sampleIdx] = raw[sampleIdx] / (peak || 1);
    return buffer;
  }

  function makeWindLoop(audioCtx, destination) {
    const source = audioCtx.createBufferSource();
    const filter = audioCtx.createBiquadFilter();
    const gain = audioCtx.createGain();
    source.buffer = makeWindBuffer(audioCtx);
    source.loop = true;
    filter.type = 'lowpass';
    filter.frequency.value = WIND_BASE_HZ;
    filter.Q.value = 0.7;
    gain.gain.value = 0;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(destination);
    source.start();
    return { source, filter, gain };
  }

  // The powered paraglider's two-stroke engine is a buzzy pair of slightly detuned sawtooth waves whose
  // pitch follows a motor speed from idle (0) to full power (1). The electric motor that replaces it is a
  // faint sine whine.
  const PARAMOTOR_FULL_AIRSPEED = 21.5;
  const PARAMOTOR_FULL_CLIMB_SPEED = 10.5;
  const PARAMOTOR_IDLE_RPM = 0.2;
  const PARAMOTOR_SOURCE_HEIGHT = 1.0;
  const PARAMOTOR_GAS_BASE_HZ = 62;
  const PARAMOTOR_GAS_RISE_HZ = 118;
  const PARAMOTOR_GAS_DETUNE = 1.012;
  const PARAMOTOR_GAS_BASE_FILTER_HZ = 420;
  const PARAMOTOR_GAS_RISE_FILTER_HZ = 1500;
  const PARAMOTOR_GAS_BASE_GAIN = 0.05;
  const PARAMOTOR_GAS_RISE_GAIN = 0.07;
  const PARAMOTOR_ELECTRIC_BASE_HZ = 380;
  const PARAMOTOR_ELECTRIC_RISE_HZ = 820;
  const PARAMOTOR_ELECTRIC_BASE_GAIN = 0.008;
  const PARAMOTOR_ELECTRIC_RISE_GAIN = 0.014;

  function paramotorRpm(ride) {
    const airShare = clamp(ride.speed / PARAMOTOR_FULL_AIRSPEED, 0, 1);
    const climbShare = clamp(ride.velY / PARAMOTOR_FULL_CLIMB_SPEED, 0, 1);
    const throttleShare = Math.max(0, ride.throttle || 0);
    return clamp(PARAMOTOR_IDLE_RPM + 0.5 * airShare + 0.2 * throttleShare + 0.2 * climbShare, 0, 1);
  }

  // 0 near the ground, rising smoothly to 1 at WIND_FULL_CLEARANCE, only while flying the powered paraglider.
  function paraglidingWindAmount(ride) {
    if (!ride || ride.rideType !== 'paramotor') return 0;
    const surfaceY = Math.max(STA.WATER_Y, STA.groundHeightAt(ride.posX, ride.posZ));
    const heightShare = clamp((ride.posY - surfaceY - WIND_MIN_CLEARANCE) / (WIND_FULL_CLEARANCE - WIND_MIN_CLEARANCE), 0, 1);
    return heightShare * heightShare * (3 - 2 * heightShare);
  }

  function selectEngineGear(speedShare, reversing, currentGear, gearbox) {
    if (reversing) return 0;
    let gear = Math.min(currentGear, gearbox.upshift.length);
    while (gear < gearbox.upshift.length && speedShare >= gearbox.upshift[gear]) {
      gear++;
    }
    while (gear > 0 && speedShare <= gearbox.downshift[gear - 1]) {
      gear--;
    }
    return gear;
  }

  function engineRpmForGear(speedShare, gear, gearbox) {
    const maxRpm = gear === gearbox.ratios.length - 1 ? ENGINE_OVERDRIVE_MAX_RPM : 1;
    return clamp(speedShare * gearbox.ratios[gear], 0, maxRpm);
  }

  function engineDistanceGain(cameraDistance) {
    const denominator = ENGINE_REF_DISTANCE + ENGINE_ROLLOFF * (cameraDistance - ENGINE_REF_DISTANCE);
    return Math.min(ENGINE_MAX_CLOSE_GAIN, ENGINE_REF_DISTANCE / denominator);
  }

  function engineFilterScale(distanceGain) {
    return clamp(
      ENGINE_MIN_FILTER_SCALE + (1 - ENGINE_MIN_FILTER_SCALE) * distanceGain,
      ENGINE_MIN_FILTER_SCALE,
      ENGINE_MAX_FILTER_SCALE,
    );
  }

  function engineDopplerFactor(previousDistance, cameraDistance, elapsedSeconds) {
    if (previousDistance === null || elapsedSeconds <= 0 || elapsedSeconds > ENGINE_DOPPLER_MAX_DT) {
      return 1;
    }
    const radialSpeed = (cameraDistance - previousDistance) / elapsedSeconds;
    if (SPEED_OF_SOUND + radialSpeed <= 0) return ENGINE_DOPPLER_MAX;
    return clamp(SPEED_OF_SOUND / (SPEED_OF_SOUND + radialSpeed), ENGINE_DOPPLER_MIN, ENGINE_DOPPLER_MAX);
  }

  const paramTargetCache = new WeakMap();

  function rampIfChanged(audioParam, nextValue, currentTime, tolerance) {
    const prevValue = paramTargetCache.get(audioParam);
    if (prevValue !== undefined && Math.abs(prevValue - nextValue) <= tolerance) return;
    paramTargetCache.set(audioParam, nextValue);
    audioParam.setTargetAtTime(nextValue, currentTime, PARAM_RAMP_SECONDS);
  }

  function radioSongPlaySeconds(songDescriptor) {
    const playPercent = typeof songDescriptor.playPercent === 'number'
      && songDescriptor.playPercent > 0
      && songDescriptor.playPercent < FULL_PLAY_PERCENT
      ? songDescriptor.playPercent
      : FULL_PLAY_PERCENT;
    if (playPercent >= FULL_PLAY_PERCENT || !(songDescriptor.totalSteps > 0)) {
      return songDescriptor.loopDurationSeconds;
    }
    const playedSteps = Math.max(
      RADIO_STEPS_PER_BAR,
      Math.round(songDescriptor.totalSteps * (playPercent / FULL_PLAY_PERCENT)),
    );
    return songDescriptor.loopDurationSeconds * (playedSteps / songDescriptor.totalSteps);
  }

  function isLongRadioSong(songDescriptor) {
    return radioSongPlaySeconds(songDescriptor) >= LONG_RADIO_SONG_MIN_SECONDS;
  }

  function shuffleRadioGroup(entries, recentIds) {
    const group = entries.slice();
    for (let slotIdx = group.length - 1; slotIdx > 0; slotIdx--) {
      const swapIdx = Math.floor(Math.random() * (slotIdx + 1));
      const heldEntry = group[slotIdx];
      group[slotIdx] = group[swapIdx];
      group[swapIdx] = heldEntry;
    }
    const guardCount = Math.min(RADIO_BAG_BOUNDARY_GUARD, Math.floor(group.length / 2));
    if (guardCount === 0 || recentIds.length === 0) return group;
    const blockedIds = new Set(recentIds.slice(-guardCount));
    for (let leadIdx = 0; leadIdx < guardCount; leadIdx++) {
      if (!blockedIds.has(group[leadIdx].id)) continue;
      for (let tailIdx = group.length - 1; tailIdx >= guardCount; tailIdx--) {
        if (!blockedIds.has(group[tailIdx].id)) {
          const heldEntry = group[leadIdx];
          group[leadIdx] = group[tailIdx];
          group[tailIdx] = heldEntry;
          break;
        }
      }
    }
    return group;
  }

  const sound = {
    ctx: null,
    master: null,
    musicBus: null,
    noise: null,
    engine: null,
    siren: null,
    squeal: null,
    wind: null,
    paramotorGas: null,
    paramotorElectric: null,
    sessionKeeper: null,
    muted: false,
    volume: MAX_VOLUME,
    nextStepAt: 0,
    nextCrashAt: 0,
    radio: null,
    radioCar: null,
    wasDemo: false,
    musicPlayer: null,
    lastRadioId: null,
    radioQueue: [],
    recentRadioIds: [],
    prioritizeLongSongs: true,
    gear: 0,
    shiftDipUntil: 0,
    lastEngineDistance: null,
    lastEngineTime: 0,

    activate() {
      try {
        if (!this.ctx) {
          const AudioCtx = rootScope.AudioContext || rootScope.webkitAudioContext;
          if (!AudioCtx) return;

          const audioCtx = new AudioCtx();
          const master = audioCtx.createGain();
          master.gain.value = 0;
          master.connect(audioCtx.destination);

          const makeLoop = (oscType, freqHz, cutoffHz) => {
            const osc = audioCtx.createOscillator();
            const filter = audioCtx.createBiquadFilter();
            const gain = audioCtx.createGain();
            osc.type = oscType;
            osc.frequency.value = freqHz;
            filter.type = 'lowpass';
            filter.frequency.value = cutoffHz;
            gain.gain.value = 0;
            osc.connect(filter);
            filter.connect(gain);
            gain.connect(master);
            osc.start();
            return { osc, filter, gain };
          };

          const noise = audioCtx.createBuffer(1, Math.round(audioCtx.sampleRate * 0.28), audioCtx.sampleRate);
          const samples = noise.getChannelData(0);
          for (let sampleIdx = 0; sampleIdx < samples.length; sampleIdx++) {
            samples[sampleIdx] = Math.random() * 2 - 1;
          }

          const musicBus = audioCtx.createGain();
          musicBus.gain.value = 0;
          musicBus.connect(master);

          const musicPlayer = rootScope.AudioEngine
            ? rootScope.AudioEngine.createPlayer({
                audioCtx,
                destination: musicBus,
                volume: 1.0,
                onStateChange: null,
                onError: null,
                onSongEnd: () => { this.advanceRadioSong(); },
              })
            : null;

          this.ctx = audioCtx;
          this.master = master;
          this.musicBus = musicBus;
          this.musicPlayer = musicPlayer;
          this.noise = noise;
          this.engine = makeLoop('sawtooth', 48, 210);
          this.siren = makeLoop('triangle', 700, 1900);
          this.squeal = makeSquealLoop(audioCtx, noise, master);
          this.wind = makeWindLoop(audioCtx, master);
          this.paramotorGas = makeLoop('sawtooth', PARAMOTOR_GAS_BASE_HZ, PARAMOTOR_GAS_BASE_FILTER_HZ);
          const gasDetuned = audioCtx.createOscillator();
          gasDetuned.type = 'sawtooth';
          gasDetuned.frequency.value = PARAMOTOR_GAS_BASE_HZ * PARAMOTOR_GAS_DETUNE;
          gasDetuned.connect(this.paramotorGas.filter);
          gasDetuned.start();
          this.paramotorGas.detunedOsc = gasDetuned;
          this.paramotorElectric = makeLoop('sine', PARAMOTOR_ELECTRIC_BASE_HZ, 4000);
        }
        // iOS reports "interrupted" instead of "suspended" after a phone call or after the page was hidden.
        if (this.ctx.state === 'suspended' || this.ctx.state === 'interrupted') {
          this.ctx.resume().catch(() => {});
        }
        this.claimPlaybackSession();
      } catch {
        // Keep the game playable if browser audio initialization is unavailable.
      }
    },

    claimPlaybackSession() {
      if (!isIosDevice()) return;
      if (navigator.audioSession) navigator.audioSession.type = 'playback';
      if (!this.sessionKeeper) this.sessionKeeper = createSessionKeeper();
      if (this.sessionKeeper.paused) {
        // iOS rejects play() outside a user gesture; needsUserGesture() makes the next tap try again.
        this.sessionKeeper.play().catch(() => {});
      }
    },

    // iOS starts the audio context and the session keeper only inside a user gesture, so a tap must
    // call activate() for as long as either one is stopped.
    needsUserGesture() {
      return !this.isRunning() || Boolean(this.sessionKeeper && this.sessionKeeper.paused);
    },

    // iOS interrupts the audio context and pauses the session keeper while the page is hidden, and
    // restarts neither of them when the page shows again.
    restoreAfterHidden() {
      if (this.ctx && !this.muted) this.activate();
    },

    toggleMute() {
      this.muted = !this.muted;
      if (!this.muted) this.activate();
      this.update();
    },

    recordRadioHistory(songId) {
      this.lastRadioId = songId;
      this.recentRadioIds = this.recentRadioIds.filter(existingId => existingId !== songId);
      this.recentRadioIds.push(songId);
      if (this.recentRadioIds.length > RADIO_BAG_BOUNDARY_GUARD) {
        this.recentRadioIds.shift();
      }
    },

    resetRadioQueue() {
      this.radioQueue = [];
      this.prioritizeLongSongs = true;
    },

    refillRadioQueue() {
      const songs = rootScope.AudioEngine ? rootScope.AudioEngine.SONGS : [];
      if (!this.prioritizeLongSongs) {
        this.radioQueue = shuffleRadioGroup(songs, this.recentRadioIds);
        return;
      }
      this.prioritizeLongSongs = false;
      const longSongs = [];
      const shortSongs = [];
      for (let songIdx = 0; songIdx < songs.length; songIdx++) {
        const entry = songs[songIdx];
        if (isLongRadioSong(entry)) longSongs.push(entry);
        else shortSongs.push(entry);
      }
      if (longSongs.length === 0 || shortSongs.length === 0) {
        this.radioQueue = shuffleRadioGroup(songs, this.recentRadioIds);
        return;
      }
      const leadLongSongs = shuffleRadioGroup(longSongs, this.recentRadioIds);
      const trailingShortSongs = shuffleRadioGroup(shortSongs, []);
      this.radioQueue = leadLongSongs.concat(trailingShortSongs);
    },

    drawNextRadioSong(excludeId) {
      if (!rootScope.AudioEngine || !rootScope.AudioEngine.SONGS.length) return null;
      if (this.radioQueue.length === 0 || (this.radioQueue.length === 1 && this.radioQueue[0].id === excludeId)) {
        this.refillRadioQueue();
      }
      const pickIdx = excludeId && this.radioQueue[0].id === excludeId && this.radioQueue.length > 1 ? 1 : 0;
      const [nextEntry] = this.radioQueue.splice(pickIdx, 1);
      this.recordRadioHistory(nextEntry.id);
      return nextEntry;
    },

    nextSong() {
      const game = STA.game;
      const runningCar = game.car && game.car.kind !== 'wreck' ? game.car : null;
      if (!runningCar || !rootScope.AudioEngine) return;
      if (!this.muted) this.activate();
      const excludeId = this.radio ? this.radio.id : this.lastRadioId;
      const nextEntry = this.drawNextRadioSong(excludeId);
      if (!nextEntry) return;
      this.radioCar = runningCar;
      this.wasDemo = game.demo;
      this.radio = nextEntry;
      if (this.musicPlayer && !this.muted && !game.paused && !game.wasted) {
        this.musicPlayer.play(nextEntry.id, null);
      }
      if (!game.demo) {
        STA.say('Radio: ' + nextEntry.title, RADIO_NOTE_SECONDS);
      }
    },

    advanceRadioSong() {
      const game = STA.game;
      const runningCar = game.car && game.car.kind !== 'wreck' ? game.car : null;
      if (!runningCar || !rootScope.AudioEngine || !this.musicPlayer) return;
      const excludeId = this.radio ? this.radio.id : this.lastRadioId;
      const nextEntry = this.drawNextRadioSong(excludeId);
      if (!nextEntry) return;
      this.radio = nextEntry;
      const active = !this.muted && !game.paused && !document.hidden && document.hasFocus();
      if (active) {
        this.musicPlayer.play(nextEntry.id, null);
      } else {
        this.musicPlayer.stop();
      }
      if (!game.demo) {
        STA.say('Radio: ' + nextEntry.title, RADIO_NOTE_SECONDS);
      }
    },

    isRunning() {
      return Boolean(this.ctx && this.ctx.state === 'running');
    },

    isReady() {
      return !this.muted && this.isRunning();
    },

    tone(startHz, endHz, duration, volume, delaySeconds, oscType) {
      if (!this.isReady()) return;
      const startAt = this.ctx.currentTime + delaySeconds;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = oscType;
      osc.frequency.setValueAtTime(startHz, startAt);
      osc.frequency.exponentialRampToValueAtTime(endHz, startAt + duration);
      gain.gain.setValueAtTime(0.0001, startAt);
      gain.gain.exponentialRampToValueAtTime(volume, startAt + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
      osc.connect(gain);
      gain.connect(this.master);
      osc.onended = () => { osc.disconnect(); gain.disconnect(); };
      osc.start(startAt);
      osc.stop(startAt + duration + 0.01);
    },

    noiseBurst(cutoffHz, duration, volume, delaySeconds) {
      if (!this.isReady()) return;
      this.filteredNoise(this.master, 'lowpass', cutoffHz, this.ctx.currentTime + delaySeconds, duration, volume);
    },

    filteredNoise(destination, filterType, cutoffHz, startAt, duration, volume) {
      const source = this.ctx.createBufferSource();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      source.buffer = this.noise;
      filter.type = filterType;
      filter.frequency.value = cutoffHz;
      gain.gain.setValueAtTime(volume, startAt);
      gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
      source.connect(filter);
      filter.connect(gain);
      gain.connect(destination);
      source.onended = () => { source.disconnect(); filter.disconnect(); gain.disconnect(); };
      source.start(startAt, Math.random() * 0.035);
      source.stop(startAt + duration);
    },

    crash(nowSeconds, speed, metallic) {
      if (nowSeconds < this.nextCrashAt || !this.isReady()) return;
      const hardImpact = metallic && speed >= WRECK_IMPACT;
      this.nextCrashAt = nowSeconds + (hardImpact ? 0.55 : 0.23);
      const strength = clamp(speed / 30, 0.18, 1);
      if (!hardImpact) {
        this.noiseBurst(metallic ? 1500 : 440, 0.14, 0.14 + 0.24 * strength, 0);
        return;
      }

      const audioCtx = this.ctx;
      const sampleRate = audioCtx.sampleRate;
      const duration = 0.48 + 0.20 * strength;
      const buffer = audioCtx.createBuffer(1, Math.ceil(sampleRate * duration), sampleRate);
      const outData = buffer.getChannelData(0);
      const bassRate = 1 - Math.exp(-TAU * 110 / sampleRate);
      const midRate = 1 - Math.exp(-TAU * 1800 / sampleRate);
      let bass = 0;
      let mid = 0;
      for (let sampleIdx = 0; sampleIdx < outData.length; sampleIdx++) {
        const elapsed = sampleIdx / sampleRate;
        const white = Math.random() * 2 - 1;
        bass += (white - bass) * bassRate;
        mid += (white - mid) * midRate;
        const crack = (white - mid) * 0.65 * Math.exp(-elapsed * 72);
        const crunch = bass * 2.8 * Math.exp(-elapsed * 16) + (mid - bass) * 0.85 * Math.exp(-elapsed * 11);
        const scrape = (mid - bass) * 0.50 * Math.min(1, elapsed * 26) * Math.exp(-elapsed * 6);
        const edge = Math.min(1, elapsed * 1600, (duration - elapsed) * 50);
        outData[sampleIdx] = clamp((crack + crunch + scrape) * edge * (0.55 + 0.45 * strength), -1, 1);
      }
      const source = audioCtx.createBufferSource();
      source.buffer = buffer;
      source.connect(this.master);
      source.onended = () => source.disconnect();
      source.start();
    },

    postHit(speed) {
      if (!this.isReady()) return;
      const gainScale = clamp(0.65 + speed / 35, 0.7, 1.3);
      this.tone(420, 250, 0.18, 0.24 * gainScale, 0, 'triangle');
      this.tone(980, 610, 0.13, 0.16 * gainScale, 0, 'square');
      this.noiseBurst(2600, 0.11, 0.26 * gainScale, 0);
    },

    postFall() {
      if (!this.isReady()) return;
      this.tone(185, 92, 0.13, 0.16, 0, 'triangle');
      this.noiseBurst(950, 0.09, 0.18, 0);
    },

    door(entering) {
      if (entering) {
        this.noiseBurst(560, 0.10, 0.16, 0);
        this.tone(58, 83, 0.22, 0.14, 0.04, 'triangle');
      } else {
        this.noiseBurst(480, 0.09, 0.16, 0);
      }
    },

    fireworkPop() {
      if (!this.isReady()) return;
      this.noiseBurst(2400 + Math.random() * 1400, 0.14, 0.22, 0);
      this.tone(1100 + Math.random() * 500, 420, 0.18, 0.08, 0.02, 'triangle');
    },

    cue(kind) {
      if (kind === 'checkpoint') {
        this.tone(590, 640, 0.11, 0.15, 0, 'sine');
        this.tone(790, 850, 0.16, 0.15, 0.10, 'sine');
      } else if (kind === 'complete') {
        [523, 659, 784, 1047].forEach((noteHz, noteIdx) => {
          this.tone(noteHz, noteHz, 0.24, 0.15, noteIdx * 0.10, 'triangle');
        });
      } else if (kind === 'win') {
        const fanfareNotes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.51, 1567.98];
        fanfareNotes.forEach((noteHz, noteIdx) => {
          this.tone(noteHz, noteHz, 0.34, 0.16, noteIdx * 0.11, 'triangle');
        });
        const triumphChord = [523.25, 659.25, 783.99, 1046.5];
        triumphChord.forEach(chordHz => {
          this.tone(chordHz, chordHz, 1.1, 0.11, fanfareNotes.length * 0.11, 'triangle');
        });
      } else if (kind === 'start') {
        this.tone(440, 480, 0.13, 0.16, 0, 'sine');
        this.tone(659, 700, 0.19, 0.17, 0.12, 'sine');
      } else if (kind === 'fail') {
        this.tone(315, 235, 0.17, 0.18, 0, 'triangle');
        this.tone(215, 120, 0.29, 0.17, 0.16, 'triangle');
      } else if (kind === 'wasted') {
        this.tone(105, 32, 0.65, 0.22, 0, 'sine');
        this.tone(196, 82, 0.9, 0.14, 0.12, 'triangle');
      } else if (kind === 'escaped') {
        this.tone(650, 490, 0.18, 0.13, 0, 'sine');
      } else {
        throw new Error(`sound.cue: unknown cue ${kind}`);
      }
    },

    update() {
      // A playing session keeper holds the iOS playback session, which keeps a player on the lock screen
      // and stops music from other apps, so it plays only while the game is visible and unmuted.
      if (this.sessionKeeper && (this.muted || document.hidden)) this.sessionKeeper.pause();
      if (!this.isRunning()) return;
      const game = STA.game;
      const input = STA.input;
      const currentTime = this.ctx.currentTime;
      const active = !this.muted && !game.paused && !document.hidden && document.hasFocus();

      rampIfChanged(this.master.gain, active ? BASE_MASTER_GAIN * this.volume : 0, currentTime, 0.0005);

      const runningCar = !game.celebration && game.car && game.car.kind !== 'wreck' ? game.car : null;
      if (runningCar !== this.radioCar) {
        const keepDemoRadio = game.demo && this.wasDemo && Boolean(this.radio);
        this.radioCar = runningCar;
        this.wasDemo = game.demo;
        this.radio = !runningCar || !rootScope.AudioEngine ? null
          : keepDemoRadio ? this.radio
          : game.demo ? rootScope.AudioEngine.getSongById(DEMO_RADIO_SONG_ID)
          : runningCar.police ? rootScope.AudioEngine.getSongById(POLICE_RADIO_SONG_ID)
          : this.drawNextRadioSong(this.lastRadioId);
        if (this.radio) {
          this.recordRadioHistory(this.radio.id);
        }
        this.gear = 0;
        this.shiftDipUntil = 0;
        this.lastEngineDistance = null;
        if (this.musicPlayer) {
          const playerState = this.musicPlayer.getState();
          if (active && this.radio) {
            if (!keepDemoRadio || !playerState.playing || playerState.songId !== this.radio.id) {
              this.musicPlayer.play(this.radio.id, null);
            }
          } else {
            this.musicPlayer.stop();
          }
        }
      }

      rampIfChanged(this.musicBus.gain, active && this.radio ? RADIO_VOLUME : 0, currentTime, 0.0005);
      if (this.musicPlayer) {
        const playerState = this.musicPlayer.getState();
        if (active && this.radio && !playerState.playing) {
          this.musicPlayer.play(this.radio.id, null);
        } else if ((!active || !this.radio) && playerState.playing) {
          this.musicPlayer.stop();
        }
      }

      const mode = runningCar ? (runningCar.driveMode || 'N') : 'N';
      const throttle = input.keys.has('w') || input.keys.has('arrowup') || STA.mouseThrottle() > 0 || input.touch.gas;
      const gearbox = runningCar && runningCar.slick ? SLICK_GEARBOX : FAMILY_GEARBOX;
      const topSpeed = runningCar && runningCar.slick ? SLICK_CAR_ENGINE.topSpeed : FAMILY_CAR_ENGINE.topSpeed;
      const drivenSpeed = !runningCar || mode === 'N' ? 0
        : mode === 'R' ? Math.max(0, -runningCar.speed) : Math.max(0, runningCar.speed);
      const rawSpeedShare = Math.max(0, drivenSpeed / topSpeed);
      const speedShare = clamp(rawSpeedShare, 0, 1);
      const reversing = Boolean(runningCar && mode === 'R');
      const nextGear = !runningCar || mode === 'N' ? 0 : selectEngineGear(speedShare, reversing, this.gear, gearbox);
      if (mode === 'N') {
        this.shiftDipUntil = 0;
      } else if (nextGear > this.gear) {
        this.shiftDipUntil = currentTime + ENGINE_SHIFT_DIP_SECONDS;
      }
      this.gear = nextGear;

      const rpm = runningCar && mode !== 'N' ? engineRpmForGear(rawSpeedShare, this.gear, gearbox) : 0;
      const shifting = currentTime < this.shiftDipUntil;
      const camCut = game.camCut;
      game.camCut = false;

      let distanceGain = 1;
      let filterScale = 1;
      let dopplerFactor = 1;
      if (runningCar && game.camEye) {
        const carY = carFloorY(runningCar) + runningCar.lift + ENGINE_SOURCE_HEIGHT;
        const cameraDistance = Math.hypot(
          game.camEye[0] - runningCar.posX,
          game.camEye[1] - carY,
          game.camEye[2] - runningCar.posZ,
        );
        distanceGain = engineDistanceGain(cameraDistance);
        filterScale = engineFilterScale(distanceGain);
        const previousDistance = camCut ? null : this.lastEngineDistance;
        dopplerFactor = engineDopplerFactor(previousDistance, cameraDistance, currentTime - this.lastEngineTime);
        this.lastEngineDistance = cameraDistance;
        this.lastEngineTime = currentTime;
      } else {
        this.lastEngineDistance = null;
      }

      const baseFreq = 43 + rpm * 135 + (throttle && !shifting ? 12 : 0);
      const baseFilter = 180 + rpm * 950 + (throttle && !shifting ? 140 : 0);
      const baseGain = active && runningCar && !runningCar.muffled ? (0.11 + rpm * 0.10) * (shifting ? 0.62 : 1) : 0;
      rampIfChanged(this.engine.osc.frequency, baseFreq * dopplerFactor, currentTime, 0.05);
      rampIfChanged(this.engine.filter.frequency, baseFilter * filterScale, currentTime, 0.5);
      rampIfChanged(this.engine.gain.gain, baseGain * distanceGain, currentTime, 0.0005);

      const slide = runningCar ? tireSlideAmount(runningCar) : 0;
      const squealGain = active ? SQUEAL_MAX_GAIN * slide * distanceGain : 0;
      rampIfChanged(this.squeal.gain.gain, squealGain, currentTime, 0.0005);
      if (squealGain > 0.0005) {
        const wobble = SQUEAL_WOBBLE_HZ * Math.sin(currentTime * SQUEAL_WOBBLE_RATE * TAU);
        rampIfChanged(this.squeal.filter.frequency, (SQUEAL_BASE_HZ + SQUEAL_RISE_HZ * slide + wobble) * dopplerFactor, currentTime, 5);
      }

      const activeRide = game.celebration ? null : STA.getActiveRide();
      const wind = paraglidingWindAmount(activeRide);
      const airShare = wind > 0 ? clamp(activeRide.speed / WIND_FULL_AIRSPEED, 0, 1) : 0;
      const gust = 0.6 * Math.sin(currentTime * 0.23 * TAU) + 0.4 * Math.sin(currentTime * 0.61 * TAU + 1.3);
      const windGain = active ? WIND_MAX_GAIN * wind * (0.7 + 0.3 * airShare) * (0.75 + 0.25 * gust) : 0;
      rampIfChanged(this.wind.gain.gain, windGain, currentTime, 0.0005);
      if (windGain > 0.0005) {
        rampIfChanged(this.wind.filter.frequency, WIND_BASE_HZ + WIND_GUST_HZ * (0.5 + 0.5 * gust) + WIND_SPEED_HZ * airShare, currentTime, 4);
      }

      const flyingParamotor = activeRide && activeRide.rideType === 'paramotor' ? activeRide : null;
      const motorRpm = flyingParamotor ? paramotorRpm(flyingParamotor) : 0;
      let motorDistanceGain = 1;
      if (flyingParamotor && game.camEye) {
        motorDistanceGain = engineDistanceGain(Math.hypot(
          game.camEye[0] - flyingParamotor.posX,
          game.camEye[1] - (flyingParamotor.posY + PARAMOTOR_SOURCE_HEIGHT),
          game.camEye[2] - flyingParamotor.posZ,
        ));
      }
      const gasRunning = active && flyingParamotor && !flyingParamotor.electric;
      const electricRunning = active && flyingParamotor && flyingParamotor.electric;
      const gasGain = gasRunning ? (PARAMOTOR_GAS_BASE_GAIN + PARAMOTOR_GAS_RISE_GAIN * motorRpm) * motorDistanceGain : 0;
      const electricGain = electricRunning ? (PARAMOTOR_ELECTRIC_BASE_GAIN + PARAMOTOR_ELECTRIC_RISE_GAIN * motorRpm) * motorDistanceGain : 0;
      rampIfChanged(this.paramotorGas.gain.gain, gasGain, currentTime, 0.0005);
      rampIfChanged(this.paramotorElectric.gain.gain, electricGain, currentTime, 0.0002);
      if (gasRunning) {
        const gasHz = PARAMOTOR_GAS_BASE_HZ + PARAMOTOR_GAS_RISE_HZ * motorRpm;
        rampIfChanged(this.paramotorGas.osc.frequency, gasHz, currentTime, 0.1);
        rampIfChanged(this.paramotorGas.detunedOsc.frequency, gasHz * PARAMOTOR_GAS_DETUNE, currentTime, 0.1);
        rampIfChanged(this.paramotorGas.filter.frequency, PARAMOTOR_GAS_BASE_FILTER_HZ + PARAMOTOR_GAS_RISE_FILTER_HZ * motorRpm, currentTime, 5);
      }
      if (electricRunning) {
        rampIfChanged(this.paramotorElectric.osc.frequency, PARAMOTOR_ELECTRIC_BASE_HZ + PARAMOTOR_ELECTRIC_RISE_HZ * motorRpm, currentTime, 1);
      }

      const actor = STA.getActor();
      let nearestCop = !game.celebration && game.car && game.car.police ? 0 : Infinity;
      if (!game.celebration) {
        for (let copIdx = 0; copIdx < game.cops.length; copIdx++) {
          nearestCop = Math.min(nearestCop, dist2D(game.cops[copIdx], actor));
        }
      }
      const sirenGain = active && !game.celebration ? 0.15 * clamp(1 - nearestCop / 105, 0, 1) ** 1.5 : 0;
      rampIfChanged(this.siren.gain.gain, sirenGain, currentTime, 0.0005);
      if (sirenGain > 0.0005) {
        rampIfChanged(this.siren.osc.frequency, 737 + 262 * Math.sin(currentTime * 5.5), currentTime, 0.2);
      }

      if (active && !game.celebration && !STA.getActiveRide() && game.player.moving && game.time >= this.nextStepAt) {
        this.nextStepAt = game.time + (input.keys.has('shift') || STA.isHeld('sprint') ? 0.24 : 0.38);
        this.noiseBurst(390 + Math.random() * 270, 0.073, 0.13, 0);
      }
    },
  };

  function loadMutedState() {
    try {
      sound.muted = rootScope.localStorage.getItem(SOUND_MUTED_STORAGE_KEY) === '1';
      const rawVol = rootScope.localStorage.getItem(SOUND_VOLUME_STORAGE_KEY);
      if (rawVol !== null) {
        const parsedVol = Number(rawVol);
        if (Number.isFinite(parsedVol) && parsedVol >= 0 && parsedVol <= MAX_VOLUME) {
          sound.volume = Math.round(parsedVol * 10) / 10;
        }
      }
    } catch {
      // Keep default unmuted state if browser storage is unavailable.
    }
  }

  function saveMutedState() {
    try {
      rootScope.localStorage.setItem(SOUND_MUTED_STORAGE_KEY, sound.muted ? '1' : '0');
      rootScope.localStorage.setItem(SOUND_VOLUME_STORAGE_KEY, String(sound.volume));
    } catch {
      // Ignore storage write failures when browser storage is unavailable.
    }
  }

  function toggleMute() {
    if (sound.muted && sound.volume <= 0) sound.volume = MAX_VOLUME;
    sound.toggleMute();
    saveMutedState();
  }

  function roundToVolumeStep(volume) {
    const stepsPerFullVolume = Math.round(MAX_VOLUME / VOLUME_STEP);
    return Math.round(volume * stepsPerFullVolume) / stepsPerFullVolume;
  }

  // Shift+M always adds one VOLUME_STEP, and muted counts as zero, so a player who muted because the
  // sound was too loud gets it back at the quietest level and raises it one consistent step at a time.
  function raiseVolume() {
    const startVolume = sound.muted ? 0 : sound.volume;
    sound.volume = clamp(roundToVolumeStep(startVolume + VOLUME_STEP), MIN_AUDIBLE_VOLUME, MAX_VOLUME);
    sound.muted = false;
    sound.activate();
    sound.update();
    saveMutedState();
    const maxNote = sound.volume >= MAX_VOLUME ? ' (max)' : '';
    if (!STA.game.demo) STA.say(`Volume: ${Math.round(sound.volume * 100)}%${maxNote}`, STA.NOTE_SECONDS);
  }

  function handleSoundAction(raise) {
    if (raise) {
      raiseVolume();
      return;
    }
    if (STA.game.demo && !sound.isRunning() && !sound.muted) {
      sound.activate();
      sound.update();
      return;
    }
    toggleMute();
  }

  Object.assign(STA, {
    sound,
    loadMutedState,
    saveMutedState,
    toggleMute,
    handleSoundAction,
  });
}(window));
