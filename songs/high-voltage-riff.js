(function (rootScope) {
  'use strict';

  const A5 = '[A2,E3,A3]';
  const D5 = '[D3,A3,D4]';
  const G5 = '[G3,B3,D4]';
  const E5 = '[E3,B3,E4]';
  const C5 = '[C3,G3,C4]';

  rootScope.AudioEngine.registerSong({
    id: 'high-voltage-riff',
    title: 'High Voltage Riff',
    style: 'Hard Rock',
    keyLabel: 'A Mixolydian',
    synthesisSummary: 'String-score DSP kernel: crunchy open power-chord riff with tight rests, blues-pentatonic lead, straight 4/4 kit',
    metrics: { engineHash: 'faf9387f', songHash: '078ebec5', integratedLufs: -7.6, maxMomentaryLufs: -5.6, bandPower: [[98, 97, 57], [98, 99, 57], [98, 99, 59], [97, 99, 61], [99, 88, 54], [98, 89, 55], [100, 88, 52], [97, 91, 59], [99, 97, 57], [98, 99, 57], [98, 98, 57], [96, 100, 62], [99, 97, 57], [98, 99, 57], [98, 98, 57], [96, 99, 59], [98, 98, 56], [98, 99, 58], [98, 98, 57], [96, 99, 61], [87, 98, 49], [88, 97, 51], [99, 97, 53], [97, 97, 60], [98, 97, 57], [98, 99, 58], [98, 99, 58], [96, 100, 59], [99, 98, 57], [97, 99, 58], [98, 98, 57], [97, 99, 62]] },
    reverbSend: 0.14,
    delaySend: 0.04,
    instruments: {
      bass: { preset: 'electric-bass-pick', busGain: 1.35 },
      rhythm: { preset: 'electric-lead', bus: 'wet', pan: -0.35, busGain: 0.181 },
      lead: { preset: 'electric-lead', bus: 'wet', pan: 0.35, busGain: 0.084 },
      kick: { preset: 'modal-kick', busGain: 1.22 },
      snare: { preset: 'modal-snare', busGain: 1.36 },
      hat: { preset: 'modal-hat', bus: 'dry', pan: 0.15, busGain: 0.21 },
      tom: { preset: 'modal-tom', busGain: 1.28 },
      crash: { preset: 'metal-crash', pan: -0.3, busGain: 2.31 },
    },
    score: {
      bpm: 116,
      swing: 0,
      jitterSeconds: 0.003,
      patterns: {
        bassMain: {
          inst: 'bass',
          vel: 0.5,
          play:
            'A1:1.5+2 A1:1.5+2 A1:1.5+2 A1:1.5+2 D2:1.5+2 D2:1.5+2 D2:1.5+2 D2:1.5+2 | ' +
            'A1:1.5+2 A1:1.5+2 A1:1.5+2 A1:1.5+2 D2:1.5+2 D2:1.5+2 D2:1.5+2 D2:1.5+2 | ' +
            'A1:1.5+2 A1:1.5+2 A1:1.5+2 A1:1.5+2 C2:1.5+2 C2:1.5+2 C2:1.5+2 C2:1.5+2 | ' +
            'D2:1.5+2 D2:1.5+2 D2:1.5+2 D2:1.5+2 E2:1.5+2 E2:1.5+2 E2:1.5+2 E2:1.5+2',
        },
        bassBridgeSparse: { inst: 'bass', vel: 0.5, play: 'D2:1.5+8 C2:1.5+8 | G1:1.5+8 E2:1.5+8' },
        bassBridgeFull: {
          inst: 'bass',
          vel: 0.5,
          play:
            'D2:1.5+2 D2:1.5+2 D2:1.5+2 D2:1.5+2 C2:1.5+2 C2:1.5+2 C2:1.5+2 C2:1.5+2 | ' +
            'G1:1.5+2 G1:1.5+2 G1:1.5+2 G1:1.5+2 E2:1.5+2 E2:1.5+2 E2:1.5+2 E2:1.5+2',
        },
        riffMain: {
          inst: 'rhythm',
          vel: 0.16,
          gate: 0.9,
          play:
            A5 + ':3+4 ' + A5 + ':2 ' + D5 + ':2 ' + G5 + ':2 ' + D5 + ':3+6 | ' +
            A5 + ':3+4 ' + G5 + ':2 ' + D5 + ':2 ' + A5 + ':4 ' + E5 + ':3+4 | ' +
            A5 + ':3+4 ' + C5 + ':2 ' + D5 + ':2 ' + G5 + ':3+4 ' + D5 + ':3+4 | ' +
            A5 + ':3+4 ' + D5 + ':2 ' + G5 + ':2 ' + E5 + ':4 ' + E5 + ':3+4',
        },
        riffVerse: {
          inst: 'rhythm',
          vel: 0.16,
          gate: 0.9,
          play:
            A5 + ':3+8 ' + G5 + ':2+8 | ' + A5 + ':3+8 ' + D5 + ':3+8 | ' +
            A5 + ':3+8 ' + C5 + ':2+8 | ' + D5 + ':3+8 ' + E5 + ':3+8',
        },
        riffBridge: {
          inst: 'rhythm',
          vel: 0.16,
          gate: 0.9,
          play: D5 + ':6+8 ' + C5 + ':6+8 | ' + G5 + ':6+8 ' + E5 + ':6+8',
        },
        licksMain: {
          inst: 'lead',
          vel: 0.18,
          gate: 0.92,
          play:
            'A4:3+6 C5:2 D5:2 E5:3+6 | A5:3+4 G5:2 E5:2 D5:3+4 C5:3+4 | ' +
            'A5:3+4 C6:2 D6:2 E6:3+4 D6:3+4 | C6:2 A5:2 G5:2 A5:2 G5:4 E5:3+4',
        },
        licksFinal: {
          inst: 'lead',
          vel: 0.18,
          gate: 0.92,
          play:
            '[A3,A4]:3+6 [C4,C5]:2 [D4,D5]:2 [E4,E5]:3+6 | [A4,A5]:3+4 [G4,G5]:2 [E4,E5]:2 [D4,D5]:3+4 [C4,C5]:3+4 | ' +
            '[A4,A5]:3+4 [C5,C6]:2 [D5,D6]:2 [E5,E6]:3+4 [D5,D6]:3+4 | [C5,C6]:2 [A4,A5]:2 [G4,G5]:2 [A4,A5]:2 [G4,G5]:4 [E4,E5]:3+4',
        },
        licksBridge: { inst: 'lead', vel: 0.18, gate: 0.92, play: 'D5:4+8 C5:4+8 | G5:4+8 B5:6+8' },
        hats8: { inst: 'hat', vel: 0.19, softVel: 0.13, play: 'x.o.x.o.x.o.x.o.' },
        drumsRock: {
          tracks: [
            { inst: 'kick', vel: 0.48, play: 'x.......x.......' },
            { inst: 'snare', vel: 0.31, play: '....x.......x...' },
          ],
        },
        rockFill: {
          tracks: [
            { inst: 'tom', vel: 0.30, pan: -0.35, play: '............x...' },
            { inst: 'tom', vel: 0.30, pan: 0, play: '.............x..' },
            { inst: 'tom', vel: 0.26, pan: 0.35, play: '..............x.' },
            { inst: 'snare', vel: 0.31, softVel: 0.25, play: '..............ox' },
          ],
        },
        crashHit: { inst: 'crash', vel: 0.11, play: 'x...............' },
      },
      sections: [
        { name: 'hookIntro', bars: 4, tracks: ['bassMain', 'riffMain', 'licksMain', 'drumsRock', 'hats8', { pattern: 'crashHit', fromBar: 0, toBar: 1 }, { pattern: 'rockFill', fromBar: 3, toBar: 4 }] },
        { name: 'verseA', bars: 4, tracks: ['bassMain', 'riffVerse', 'drumsRock', 'hats8', { pattern: 'rockFill', fromBar: 3, toBar: 4 }] },
        { name: 'verseB', bars: 4, tracks: ['bassMain', 'riffMain', 'licksMain', 'drumsRock', 'hats8', { pattern: 'rockFill', fromBar: 3, toBar: 4 }] },
        { name: 'chorusA', bars: 8, tracks: ['bassMain', 'riffMain', 'licksMain', 'drumsRock', 'hats8', { pattern: 'crashHit', fromBar: 0, toBar: 1 }, { pattern: 'rockFill', fromBar: 7, toBar: 8 }] },
        { name: 'bridge', bars: 4, tracks: [{ pattern: 'bassBridgeSparse', fromBar: 0, toBar: 2 }, { pattern: 'bassBridgeFull', fromBar: 2, toBar: 4 }, 'riffBridge', 'licksBridge', { pattern: 'drumsRock', fromBar: 2, toBar: 4 }, 'hats8', { pattern: 'rockFill', fromBar: 3, toBar: 4 }] },
        { name: 'chorusFinal', bars: 8, tracks: ['bassMain', 'riffMain', 'licksFinal', 'drumsRock', 'hats8', { pattern: 'crashHit', fromBar: 0, toBar: 1 }, { pattern: 'rockFill', fromBar: 7, toBar: 8 }] },
      ],
    },
  });
}(typeof window !== 'undefined' ? window : globalThis));
