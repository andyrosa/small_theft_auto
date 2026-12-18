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
    metrics: { engineHash: 'b8962171', songHash: 'b78e04e4', integratedLufs: -7.3, maxMomentaryLufs: -4.9, bandPower: [[96, 97, 61], [97, 98, 61], [99, 96, 61], [98, 99, 63], [98, 87, 58], [98, 90, 58], [98, 87, 56], [98, 90, 61], [97, 97, 61], [97, 98, 61], [99, 96, 60], [97, 99, 64], [97, 97, 61], [98, 98, 61], [99, 96, 60], [97, 99, 61], [97, 97, 60], [97, 98, 61], [99, 96, 60], [97, 99, 64], [89, 97, 53], [94, 94, 52], [98, 97, 56], [100, 94, 61], [99, 96, 60], [97, 97, 61], [98, 96, 60], [97, 97, 61], [99, 96, 60], [96, 97, 61], [98, 96, 59], [97, 97, 63]] },
    reverbSend: 0.14,
    delaySend: 0.04,
    instruments: {
      bass: { preset: 'dark-synth-bass' },
      rhythm: { preset: 'overdriven-rhythm', pan: -0.35 },
      lead: { preset: 'overdriven-lead', bus: 'wet', pan: 0.35 },
      kick: { preset: 'synth-kick' },
      snare: { preset: 'modal-snare', busGain: 1.36 },
      hat: { preset: 'closed-hat', pan: 0.15, busGain: 1.11 },
      tom: { preset: 'modal-tom', busGain: 1.28 },
      crash: { preset: 'noise-crash', pan: -0.3 },
    },
    score: {
      bpm: 116,
      swing: 0,
      jitterSeconds: 0.003,
      patterns: {
        bassMain: {
          inst: 'bass',
          vel: 0.25,
          notes:
            'A1:1.5+2 A1:1.5+2 A1:1.5+2 A1:1.5+2 D2:1.5+2 D2:1.5+2 D2:1.5+2 D2:1.5+2 | ' +
            'A1:1.5+2 A1:1.5+2 A1:1.5+2 A1:1.5+2 D2:1.5+2 D2:1.5+2 D2:1.5+2 D2:1.5+2 | ' +
            'A1:1.5+2 A1:1.5+2 A1:1.5+2 A1:1.5+2 C2:1.5+2 C2:1.5+2 C2:1.5+2 C2:1.5+2 | ' +
            'D2:1.5+2 D2:1.5+2 D2:1.5+2 D2:1.5+2 E2:1.5+2 E2:1.5+2 E2:1.5+2 E2:1.5+2',
        },
        bassBridgeSparse: { inst: 'bass', vel: 0.25, notes: 'D2:1.5+8 C2:1.5+8 | G1:1.5+8 E2:1.5+8' },
        bassBridgeFull: {
          inst: 'bass',
          vel: 0.25,
          notes:
            'D2:1.5+2 D2:1.5+2 D2:1.5+2 D2:1.5+2 C2:1.5+2 C2:1.5+2 C2:1.5+2 C2:1.5+2 | ' +
            'G1:1.5+2 G1:1.5+2 G1:1.5+2 G1:1.5+2 E2:1.5+2 E2:1.5+2 E2:1.5+2 E2:1.5+2',
        },
        riffMain: {
          inst: 'rhythm',
          vel: 0.16,
          gate: 0.9,
          notes:
            A5 + ':3+4 ' + A5 + ':2 ' + D5 + ':2 ' + G5 + ':2 ' + D5 + ':3+6 | ' +
            A5 + ':3+4 ' + G5 + ':2 ' + D5 + ':2 ' + A5 + ':4 ' + E5 + ':3+4 | ' +
            A5 + ':3+4 ' + C5 + ':2 ' + D5 + ':2 ' + G5 + ':3+4 ' + D5 + ':3+4 | ' +
            A5 + ':3+4 ' + D5 + ':2 ' + G5 + ':2 ' + E5 + ':4 ' + E5 + ':3+4',
        },
        riffVerse: {
          inst: 'rhythm',
          vel: 0.16,
          gate: 0.9,
          notes:
            A5 + ':3+8 ' + G5 + ':2+8 | ' + A5 + ':3+8 ' + D5 + ':3+8 | ' +
            A5 + ':3+8 ' + C5 + ':2+8 | ' + D5 + ':3+8 ' + E5 + ':3+8',
        },
        riffBridge: {
          inst: 'rhythm',
          vel: 0.16,
          gate: 0.9,
          notes: D5 + ':6+8 ' + C5 + ':6+8 | ' + G5 + ':6+8 ' + E5 + ':6+8',
        },
        licksMain: {
          inst: 'lead',
          vel: 0.18,
          gate: 0.92,
          notes:
            'A4:3+6 C5:2 D5:2 E5:3+6 | A5:3+4 G5:2 E5:2 D5:3+4 C5:3+4 | ' +
            'A5:3+4 C6:2 D6:2 E6:3+4 D6:3+4 | C6:2 A5:2 G5:2 A5:2 G5:4 E5:3+4',
        },
        licksFinal: {
          inst: 'lead',
          vel: 0.18,
          gate: 0.92,
          notes:
            'A5:3+6 C6:2 D6:2 E6:3+6 | A6:3+4 G6:2 E6:2 D6:3+4 C6:3+4 | ' +
            'A6:3+4 C7:2 D7:2 E7:3+4 D7:3+4 | C7:2 A6:2 G6:2 A6:2 G6:4 E6:3+4',
        },
        licksBridge: { inst: 'lead', vel: 0.18, gate: 0.92, notes: 'D5:4+8 C5:4+8 | G5:4+8 B5:6+8' },
        hats8: { inst: 'hat', vel: 0.095, softVel: 0.065, grid: 'x.o.x.o.x.o.x.o.' },
        drumsRock: {
          tracks: [
            { inst: 'kick', vel: 0.48, grid: 'x.......x.......' },
            { inst: 'snare', vel: 0.31, grid: '....x.......x...' },
          ],
        },
        rockFill: {
          tracks: [
            { inst: 'tom', vel: 0.30, pan: -0.35, grid: '............x...' },
            { inst: 'tom', vel: 0.30, pan: 0, grid: '.............x..' },
            { inst: 'tom', vel: 0.26, pan: 0.35, grid: '..............x.' },
            { inst: 'snare', vel: 0.31, softVel: 0.25, grid: '..............ox' },
          ],
        },
        crashHit: { inst: 'crash', vel: 0.11, grid: 'x...............' },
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
