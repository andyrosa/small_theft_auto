(function (rootScope) {
  'use strict';

  const D5 = '[D3,A3,D4]';
  const A5 = '[A2,E3,A3]';
  const B5 = '[B2,F#3,B3]';
  const G5 = '[G2,D3,G3]';

  rootScope.AudioEngine.registerSong({
    id: 'suburban-static',
    title: 'Suburban Static',
    style: 'Alt-Rock / Pop-Punk',
    keyLabel: 'D major',
    synthesisSummary: 'String-score DSP kernel: palm-muted verse eighths, open power-chord chorus over skate beat, half-time bridge, octave hook',
    metrics: { engineHash: 'b8962171', songHash: '9e681ad5', integratedLufs: -7.1, maxMomentaryLufs: -4.7, bandPower: [[96, 98, 64], [96, 99, 62], [96, 99, 64], [97, 98, 66], [96, 84, 54], [97, 90, 54], [96, 84, 54], [98, 86, 56], [96, 84, 52], [96, 90, 55], [96, 84, 52], [98, 86, 58], [96, 84, 52], [97, 90, 54], [95, 84, 52], [98, 86, 55], [96, 84, 52], [96, 90, 57], [95, 84, 54], [97, 86, 59], [97, 98, 63], [96, 99, 60], [96, 99, 64], [97, 99, 63], [97, 98, 64], [96, 99, 62], [96, 99, 63], [97, 98, 65], [96, 98, 55], [95, 97, 55], [96, 94, 54], [97, 97, 52], [95, 98, 52], [96, 97, 54], [94, 98, 63], [96, 98, 65], [95, 99, 64], [96, 100, 62], [95, 100, 64], [97, 99, 64], [96, 99, 64], [96, 100, 62], [95, 100, 64], [97, 99, 66]] },
    reverbSend: 0.16,
    delaySend: 0.08,
    instruments: {
      bass: { preset: 'dark-synth-bass' },
      rhythmMuted: { preset: 'palm-muted-rhythm', pan: -0.32 },
      rhythmOpen: { preset: 'overdriven-rhythm', pan: -0.24 },
      lead: { preset: 'overdriven-lead', pan: 0.3, busGain: 0.319 },
      kick: { preset: 'synth-kick', busGain: 0.807 },
      snare: { preset: 'modal-snare', busGain: 1.27 },
      hat: { preset: 'closed-hat', bus: 'wet', pan: 0.25, busGain: 1.26 },
      tom: { preset: 'modal-tom', busGain: 1.23 },
      crash: { preset: 'noise-crash', pan: 0.3 },
    },
    score: {
      bpm: 158,
      swing: 0,
      jitterSeconds: 0.003,
      patterns: {
        bassMain: {
          inst: 'bass',
          vel: 0.24,
          notes:
            'D2:1.65+2 D2:1.65+2 D2:1.65+2 D2:1.65+2 D2:1.65+2 D2:1.65+2 D2:1.65+2 D2:1.65+2 | ' +
            'A1:1.65+2 A1:1.65+2 A1:1.65+2 A1:1.65+2 A1:1.65+2 A1:1.65+2 A1:1.65+2 A1:1.65+2 | ' +
            'B1:1.65+2 B1:1.65+2 B1:1.65+2 B1:1.65+2 B1:1.65+2 B1:1.65+2 B1:1.65+2 B1:1.65+2 | ' +
            'G1:1.65+2 G1:1.65+2 G1:1.65+2 G1:1.65+2 G1:1.65+2 G1:1.65+2 G1:1.65+2 G1:1.65+2',
        },
        bassBridgeHalf: { inst: 'bass', vel: 0.24, notes: 'B1:7+8 B1:7+8 | G1:7+8 G1:7+8 | D2:7+8 D2:7+8 | A1:7+8 A1:7+8' },
        bassBridge8: {
          inst: 'bass',
          vel: 0.24,
          notes:
            'B1:1.65+2 B1:1.65+2 B1:1.65+2 B1:1.65+2 B1:1.65+2 B1:1.65+2 B1:1.65+2 B1:1.65+2 | ' +
            'G1:1.65+2 G1:1.65+2 G1:1.65+2 G1:1.65+2 G1:1.65+2 G1:1.65+2 G1:1.65+2 G1:1.65+2 | ' +
            'D2:1.65+2 D2:1.65+2 D2:1.65+2 D2:1.65+2 D2:1.65+2 D2:1.65+2 D2:1.65+2 D2:1.65+2 | ' +
            'A1:1.65+2 A1:1.65+2 A1:1.65+2 A1:1.65+2 A1:1.65+2 A1:1.65+2 A1:1.65+2 A1:1.65+2',
        },
        gtrMuted: {
          inst: 'rhythmMuted',
          vel: 0.14,
          notes:
            (D5 + ':0.55+2 ').repeat(8).trim() + ' | ' + (A5 + ':0.55+2 ').repeat(8).trim() + ' | ' +
            (B5 + ':0.55+2 ').repeat(8).trim() + ' | ' + (G5 + ':0.55+2 ').repeat(8).trim(),
        },
        gtrOpen: {
          inst: 'rhythmOpen',
          vel: 0.16,
          notes:
            (D5 + ':1.8+2 ').repeat(8).trim() + ' | ' + (A5 + ':1.8+2 ').repeat(8).trim() + ' | ' +
            (B5 + ':1.8+2 ').repeat(8).trim() + ' | ' + (G5 + ':1.8+2 ').repeat(8).trim(),
        },
        gtrBridgeWhole: { inst: 'rhythmOpen', strum: 0.01, vel: 0.14, notes: B5 + ':15+16 | ' + G5 + ':15+16 | ' + D5 + ':15+16 | ' + A5 + ':15+16' },
        gtrBridgeOpen: {
          inst: 'rhythmOpen',
          vel: 0.16,
          notes:
            (B5 + ':1.8+2 ').repeat(8).trim() + ' | ' + (G5 + ':1.8+2 ').repeat(8).trim() + ' | ' +
            (D5 + ':1.8+2 ').repeat(8).trim() + ' | ' + (A5 + ':1.8+2 ').repeat(8).trim(),
        },
        leadMain: { inst: 'lead', vel: 0.18, gate: 0.94, notes: 'F#5:4 A5:4 F#5:4 E5:4 | D5:4 E5:4 F#5:8 | G5:4 F#5:4 E5:4 D5:4 | D5:6 E5:2 F#5:8' },
        leadFinalSub: { inst: 'lead', vel: 0.12, gate: 0.94, notes: 'F#4:4 A4:4 F#4:4 E4:4 | D4:4 E4:4 F#4:8 | G4:4 F#4:4 E4:4 D4:4 | D4:6 E4:2 F#4:8' },
        leadVerse: { inst: 'lead', vel: 0.18, gate: 0.94, notes: '.16 | D5:4+8 E5:6+8 | .16 | F#5:4+8 E5:6+8' },
        leadBridge: { inst: 'lead', vel: 0.18, gate: 0.94, notes: 'B5:6+8 A5:6+8 | G5:6+8 B5:6+8 | D6:6+8 B5:6+8 | A5:8 C#6:8' },
        drumsSkate: {
          tracks: [
            { inst: 'kick', vel: 0.44, grid: 'x...x...x...x...' },
            { inst: 'snare', vel: 0.26, durSec: 0.12, grid: '..x...x...x...x.' },
            { inst: 'hat', vel: 0.06, grid: 'x.x.x.x.x.x.x.x.' },
          ],
        },
        drumsPunk: {
          tracks: [
            { inst: 'kick', vel: 0.44, grid: 'x.....x.x.....x.' },
            { inst: 'snare', vel: 0.29, grid: '....x.......x...' },
            { inst: 'hat', vel: 0.07, grid: 'x.x.x.x.x.x.x.x.' },
          ],
        },
        drumsHalf: {
          tracks: [
            { inst: 'kick', vel: 0.44, grid: 'x.........x.....' },
            { inst: 'snare', vel: 0.30, durSec: 0.20, grid: '........x.......' },
            { inst: 'hat', vel: 0.06, grid: 'x...x...x...x...' },
          ],
        },
        buildRoll: {
          tracks: [
            { inst: 'kick', vel: 0.44, grid: 'x...x...x...x... | x...x...x...x...' },
            { inst: 'snare', vel: 0.20, durSec: 0.09, softVel: 0.15, accentVel: 0.26, grid: 'o.o.o.o.x.x.x.x. | xxxxxxxxXXXXXXXX' },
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
        crashHit: { inst: 'crash', vel: 0.10, grid: 'x...............' },
      },
      sections: [
        { name: 'hookIntro', bars: 4, tracks: ['bassMain', 'gtrOpen', 'drumsSkate', 'leadMain', { pattern: 'crashHit', fromBar: 0, toBar: 1 }, { pattern: 'rockFill', fromBar: 3, toBar: 4 }] },
        { name: 'verseA', bars: 8, tracks: ['bassMain', 'gtrMuted', 'drumsPunk', 'leadVerse', { pattern: 'rockFill', fromBar: 7, toBar: 8 }] },
        { name: 'verseB', bars: 8, tracks: ['bassMain', 'gtrMuted', 'drumsPunk', 'leadVerse', { pattern: 'rockFill', fromBar: 7, toBar: 8 }] },
        { name: 'chorusA', bars: 8, tracks: ['bassMain', 'gtrOpen', 'drumsPunk', 'leadMain', { pattern: 'crashHit', fromBar: 0, toBar: 1 }, { pattern: 'rockFill', fromBar: 7, toBar: 8 }] },
        { name: 'bridge', bars: 8, tracks: [{ pattern: 'bassBridgeHalf', fromBar: 0, toBar: 6 }, { pattern: 'bassBridge8', fromBar: 6, toBar: 8 }, { pattern: 'gtrBridgeWhole', fromBar: 0, toBar: 6 }, { pattern: 'gtrBridgeOpen', fromBar: 6, toBar: 8 }, { pattern: 'drumsHalf', fromBar: 0, toBar: 6 }, { pattern: 'buildRoll', fromBar: 6, toBar: 8 }, 'leadBridge'] },
        { name: 'chorusFinal', bars: 8, tracks: ['bassMain', 'gtrOpen', 'drumsSkate', 'leadMain', 'leadFinalSub', { pattern: 'crashHit', fromBar: 0, toBar: 1 }, { pattern: 'rockFill', fromBar: 7, toBar: 8 }] },
      ],
    },
  });
}(typeof window !== 'undefined' ? window : globalThis));
