(function (rootScope) {
  'use strict';

  const BM_TRIAD = '[D4,F#4,B4]';
  const GM_TRIAD = '[D4,G4,B4]';
  const EM_TRIAD = '[E4,G4,B4]';
  const FSM_TRIAD = '[C#4,F#4,A4]';
  const D_TRIAD = '[D4,F#4,A4]';
  const A_TRIAD = '[C#4,E4,A4]';
  const FS7_TRIAD = '[C#4,F#4,Bb4]';

  function makeFunkBar(triadText) {
    return [
      triadText + ':1.2+2@0.12',
      triadText + ':0.7+1@0.07',
      triadText + ':1.4+3@0.13',
      triadText + ':0.8+2@0.08',
      triadText + ':1.2+2@0.12',
      triadText + ':0.7+1@0.07',
      triadText + ':1.4+3@0.13',
      triadText + ':0.9+2@0.09',
    ].join(' ');
  }

  function makeFunkSoftBar(triadText) {
    return '.4 ' + triadText + ':1.4+4@0.09 .4 ' + triadText + ':1.4+4@0.09';
  }

  function makePianoBar(chordText) {
    return [
      chordText + ':1.8+3@0.12',
      chordText + ':1.5+3@0.09',
      chordText + ':1.8+4@0.11',
      chordText + ':1.4+2@0.08',
      chordText + ':1.7+4@0.11',
    ].join(' ');
  }

  const FUNK_MAIN = [makeFunkBar(BM_TRIAD), makeFunkBar(GM_TRIAD), makeFunkBar(EM_TRIAD), makeFunkBar(FSM_TRIAD)].join(' | ');
  const FUNK_SOFT = [makeFunkSoftBar(BM_TRIAD), makeFunkSoftBar(GM_TRIAD), makeFunkSoftBar(EM_TRIAD), makeFunkSoftBar(FSM_TRIAD)].join(' | ');
  const FUNK_BRIDGE = [makeFunkBar(D_TRIAD), makeFunkBar(A_TRIAD), makeFunkBar(EM_TRIAD), makeFunkBar(FS7_TRIAD)].join(' | ');

  const PIANO_MAIN = [
    makePianoBar('[B3,D4,F#4,A4]'),
    makePianoBar('[G3,B3,D4,F#4]'),
    makePianoBar('[E3,B3,D4,F#4]'),
    makePianoBar('[F#3,A3,C#4,E4]'),
  ].join(' | ');
  const PIANO_BRIDGE = [
    makePianoBar('[D3,A3,D4,F#4]'),
    makePianoBar('[A3,C#4,E4,A4]'),
    makePianoBar('[E3,B3,E4,G4]'),
    makePianoBar('[F#3,Bb3,C#4,F#4]'),
  ].join(' | ');

  rootScope.AudioEngine.registerSong({
    id: 'mirrorball-pulse',
    title: 'Mirrorball Pulse',
    style: 'Dance-Pop / Disco-Pop',
    keyLabel: 'B minor',
    synthesisSummary: 'String-score DSP kernel: four-on-the-floor kick, octave disco bass, Chic-style funk rhythm guitar, acoustic Karplus piano stabs, clean Stratocaster lead',
    metrics: { engineHash: 'faf9387f', songHash: '3ce74591', integratedLufs: -10.9, maxMomentaryLufs: -8.8, bandPower: [[97, 87, 57], [100, 86, 56], [99, 88, 53], [99, 86, 61], [98, 83, 51], [99, 80, 53], [100, 82, 53], [100, 79, 59], [98, 86, 54], [99, 83, 56], [100, 84, 53], [99, 82, 61], [98, 88, 56], [100, 86, 54], [99, 87, 56], [99, 86, 56], [98, 89, 55], [100, 86, 54], [99, 87, 53], [98, 86, 62], [88, 81, 52], [87, 82, 52], [100, 81, 56], [99, 80, 62], [98, 89, 58], [100, 86, 55], [99, 88, 54], [99, 86, 55], [98, 88, 54], [99, 86, 56], [99, 87, 54], [99, 86, 62]] },
    reverbSend: 0.26,
    delaySend: 0.18,
    instruments: {
      funkGuitar: { preset: 'bright-pluck', bus: 'pump', pan: 0.22 },
      bass: { preset: 'synth-bass' },
      piano: { preset: 'electric-piano', pan: -0.18, busGain: 0.848 },
      lead: { preset: 'mellow-guitar', bus: 'delay', pan: -0.12, busGain: 1.9 },
      bell: { preset: 'fm-chime', bus: 'wet', pan: 0.2, busGain: 1.34 },
      kick: { preset: 'synth-kick' },
      snare: { preset: 'synth-snare' },
      clap: { preset: 'clap', pan: 0.1 },
      openHat: { preset: 'open-hat', pan: 0.22 },
      shaker: { preset: 'shaker', bus: 'dry', pan: -0.25, busGain: 0.881 },
      crash: { preset: 'noise-crash', pan: -0.3 },
    },
    score: {
      bpm: 120,
      swing: 0,
      jitterSeconds: 0.003,
      patterns: {
        funkMain: { inst: 'funkGuitar', strum: 0.009, vel: 0.11, play: FUNK_MAIN },
        funkSoft: { inst: 'funkGuitar', strum: 0.009, vel: 0.09, play: FUNK_SOFT },
        funkBridge: { inst: 'funkGuitar', strum: 0.009, vel: 0.11, play: FUNK_BRIDGE },
        bassFull: {
          inst: 'bass',
          vel: 0.24,
          play:
            'B1:1.4+2 B2:1.4+2 B1:1.4+2 B2:1.4+2 B1:1.4+2 B2:1.4+2 B1:1.4+2 B2:1.4+1 F#2:0.8+1@0.15 | ' +
            'G1:1.4+2 G2:1.4+2 G1:1.4+2 G2:1.4+2 G1:1.4+2 G2:1.4+2 G1:1.4+2 G2:1.4+1 D2:0.8+1@0.15 | ' +
            'E1:1.4+2 E2:1.4+2 E1:1.4+2 E2:1.4+2 E1:1.4+2 E2:1.4+2 E1:1.4+2 E2:1.4+1 B1:0.8+1@0.15 | ' +
            'F#1:1.4+2 F#2:1.4+2 F#1:1.4+2 F#2:1.4+2 F#1:1.4+2 F#2:1.4+2 F#1:1.4+2 F#2:1.4+1 C#2:0.8+1@0.15',
        },
        bassBridgeSparse: { inst: 'bass', vel: 0.24, play: 'D2:1.4+8 D2:1.4+8 | A1:1.4+8 A1:1.4+8 | E1:1.4+8 E1:1.4+8 | F#1:1.4+8 F#1:1.4+8' },
        bassBridgeFull: {
          inst: 'bass',
          vel: 0.24,
          play:
            'D2:1.4+2 D3:1.4+2 D2:1.4+2 D3:1.4+2 D2:1.4+2 D3:1.4+2 D2:1.4+2 D3:1.4+1 A2:0.8+1@0.15 | ' +
            'A1:1.4+2 A2:1.4+2 A1:1.4+2 A2:1.4+2 A1:1.4+2 A2:1.4+2 A1:1.4+2 A2:1.4+1 E2:0.8+1@0.15 | ' +
            'E1:1.4+2 E2:1.4+2 E1:1.4+2 E2:1.4+2 E1:1.4+2 E2:1.4+2 E1:1.4+2 E2:1.4+1 B1:0.8+1@0.15 | ' +
            'F#1:1.4+2 F#2:1.4+2 F#1:1.4+2 F#2:1.4+2 F#1:1.4+2 F#2:1.4+2 F#1:1.4+2 F#2:1.4+1 C#2:0.8+1@0.15',
        },
        pianoFull: { inst: 'piano', strum: 0.008, vel: 0.10, play: PIANO_MAIN },
        pianoVerse: {
          inst: 'piano',
          strum: 0.008,
          vel: 0.10,
          play:
            '[B3,D4,F#4,A4]:1.8+10@0.11 [B3,D4,F#4,A4]:1.6+6@0.09 | [G3,B3,D4,F#4]:1.8+10@0.11 [G3,B3,D4,F#4]:1.6+6@0.09 | ' +
            '[E3,B3,D4,F#4]:1.8+10@0.11 [E3,B3,D4,F#4]:1.6+6@0.09 | [F#3,A3,C#4,E4]:1.8+10@0.11 [F#3,A3,C#4,E4]:1.6+6@0.09',
        },
        pianoBridge: { inst: 'piano', strum: 0.008, vel: 0.10, play: PIANO_BRIDGE },
        leadMain: {
          inst: 'lead',
          vel: 0.22,
          gate: 0.92,
          play:
            'F#4:3@0.24 A4:3@0.21 B4:4@0.25 A4:2@0.19 F#4:4@0.22 | ' +
            'G4:3@0.24 F#4:3@0.21 D4:4@0.20 F#4:4+6@0.24 | ' +
            'E4:3@0.23 G4:3@0.21 B4:4@0.25 A4:2@0.20 G4:4@0.22 | ' +
            'F#4:4@0.23 E4:4@0.21 D4:4@0.20 E4:4@0.22',
        },
        leadVerse: {
          inst: 'lead',
          vel: 0.20,
          gate: 0.92,
          play: 'D4:3+6@0.20 F#4:4+10@0.22 | E4:3+6@0.20 G4:4+10@0.22 | D4:3+6@0.20 F#4:4+10@0.22 | C#4:4+8@0.20 E4:4+8@0.22',
        },
        leadBridge: {
          inst: 'lead',
          vel: 0.22,
          gate: 0.92,
          play: 'A4:6+8@0.23 B4:6+8@0.24 | C#5:6+8@0.24 B4:6+8@0.22 | B4:6+8@0.23 D5:6+8@0.25 | C#5:6+8@0.24 E5:6+8@0.25',
        },
        bellFinal: { inst: 'bell', vel: 0.04, gate: 0.94, play: 'F#6:3 A6:3 B6:4 A6:2 F#6:4 | G6:3 F#6:3 D6:4 F#6:4+6 | E6:3 G6:3 B6:4 A6:2 G6:4 | F#6:4 E6:4 D6:4 E6:4' },
        drumsDisco: {
          tracks: [
            { inst: 'kick', vel: 0.46, duck: { bus: 'pump', depth: 0.65, release: 0.375 }, play: 'x...x...x...x...' },
            { inst: 'snare', vel: 0.22, play: '....x.......x...' },
            { inst: 'clap', vel: 0.14, play: '....x.......x...' },
            { inst: 'openHat', vel: 0.10, play: '..x...x...x...x.' },
            { inst: 'shaker', vel: 0.035, play: '.x.x.x.x.x.x.x.x' },
          ],
        },
        hatsShakerOnly: {
          tracks: [
            { inst: 'openHat', vel: 0.10, play: '..x...x...x...x.' },
            { inst: 'shaker', vel: 0.035, play: '.x.x.x.x.x.x.x.x' },
          ],
        },
        funkFill: { inst: 'snare', vel: 0.23, softVel: 0.15, accentVel: 0.28, play: '............ooxX' },
        crashHit: { inst: 'crash', vel: 0.08, play: 'x...............' },
      },
      sections: [
        { name: 'hookIntro', bars: 4, tracks: ['funkMain', 'bassFull', 'pianoFull', 'drumsDisco', 'leadMain', { pattern: 'crashHit', fromBar: 0, toBar: 1 }, { pattern: 'funkFill', fromBar: 3, toBar: 4 }] },
        { name: 'verseA', bars: 4, tracks: ['funkSoft', 'bassFull', 'pianoVerse', 'drumsDisco', 'leadVerse', { pattern: 'funkFill', fromBar: 3, toBar: 4 }] },
        { name: 'verseB', bars: 4, tracks: ['funkMain', 'bassFull', 'pianoFull', 'drumsDisco', 'leadVerse', { pattern: 'funkFill', fromBar: 3, toBar: 4 }] },
        { name: 'chorusA', bars: 8, tracks: ['funkMain', 'bassFull', 'pianoFull', 'drumsDisco', 'leadMain', { pattern: 'crashHit', fromBar: 0, toBar: 1 }, { pattern: 'funkFill', fromBar: 7, toBar: 8 }] },
        { name: 'bridge', bars: 4, tracks: ['funkBridge', { pattern: 'bassBridgeSparse', fromBar: 0, toBar: 2 }, { pattern: 'bassBridgeFull', fromBar: 2, toBar: 4 }, 'pianoBridge', { pattern: 'hatsShakerOnly', fromBar: 0, toBar: 2 }, { pattern: 'drumsDisco', fromBar: 2, toBar: 4 }, 'leadBridge', { pattern: 'funkFill', fromBar: 3, toBar: 4 }] },
        { name: 'chorusFinal', bars: 8, tracks: ['funkMain', 'bassFull', 'pianoFull', 'drumsDisco', 'leadMain', 'bellFinal', { pattern: 'crashHit', fromBar: 0, toBar: 1 }, { pattern: 'funkFill', fromBar: 7, toBar: 8 }] },
      ],
    },
  });
}(typeof window !== 'undefined' ? window : globalThis));
