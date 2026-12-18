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
    metrics: { engineHash: 'faf9387f', songHash: 'cbee9990', integratedLufs: -7.0, maxMomentaryLufs: -5.3, bandPower: [[98, 99, 60], [97, 99, 58], [97, 99, 58], [98, 99, 60], [99, 91, 54], [97, 94, 54], [98, 89, 55], [98, 94, 56], [99, 90, 52], [97, 94, 56], [98, 90, 52], [98, 94, 57], [99, 90, 52], [98, 95, 54], [97, 90, 53], [98, 94, 55], [100, 90, 52], [98, 94, 56], [98, 90, 55], [98, 93, 59], [99, 99, 59], [97, 99, 56], [96, 100, 59], [98, 99, 55], [98, 99, 60], [97, 99, 59], [96, 99, 59], [98, 99, 59], [94, 95, 53], [94, 96, 52], [89, 97, 53], [92, 97, 52], [91, 96, 51], [93, 96, 51], [97, 99, 57], [97, 98, 61], [99, 98, 59], [97, 100, 58], [97, 99, 58], [98, 99, 57], [98, 99, 60], [97, 99, 58], [97, 100, 58], [99, 99, 60]] },
    reverbSend: 0.16,
    delaySend: 0.08,
    instruments: {
      bass: { preset: 'electric-bass-pick', busGain: 1.53 },
      rhythm: { preset: 'electric-lead', bus: 'wet', pan: -0.24, busGain: 0.182 },
      lead: { preset: 'electric-lead', pan: 0.3, busGain: 0.118 },
      kick: { preset: 'modal-kick', busGain: 1.03 },
      snare: { preset: 'modal-snare', busGain: 1.27 },
      hat: { preset: 'modal-hat', pan: 0.25, busGain: 0.252 },
      tom: { preset: 'modal-tom', busGain: 1.23 },
      crash: { preset: 'metal-crash', pan: 0.3, busGain: 2.41 },
    },
    score: {
      bpm: 158,
      swing: 0,
      jitterSeconds: 0.003,
      patterns: {
        bassMain: {
          inst: 'bass',
          vel: 0.48,
          play:
            'D2:1.65+2 D2:1.65+2 D2:1.65+2 D2:1.65+2 D2:1.65+2 D2:1.65+2 D2:1.65+2 D2:1.65+2 | ' +
            'A1:1.65+2 A1:1.65+2 A1:1.65+2 A1:1.65+2 A1:1.65+2 A1:1.65+2 A1:1.65+2 A1:1.65+2 | ' +
            'B1:1.65+2 B1:1.65+2 B1:1.65+2 B1:1.65+2 B1:1.65+2 B1:1.65+2 B1:1.65+2 B1:1.65+2 | ' +
            'G1:1.65+2 G1:1.65+2 G1:1.65+2 G1:1.65+2 G1:1.65+2 G1:1.65+2 G1:1.65+2 G1:1.65+2',
        },
        bassBridgeHalf: { inst: 'bass', vel: 0.48, play: 'B1:7+8 B1:7+8 | G1:7+8 G1:7+8 | D2:7+8 D2:7+8 | A1:7+8 A1:7+8' },
        bassBridge8: {
          inst: 'bass',
          vel: 0.48,
          play:
            'B1:1.65+2 B1:1.65+2 B1:1.65+2 B1:1.65+2 B1:1.65+2 B1:1.65+2 B1:1.65+2 B1:1.65+2 | ' +
            'G1:1.65+2 G1:1.65+2 G1:1.65+2 G1:1.65+2 G1:1.65+2 G1:1.65+2 G1:1.65+2 G1:1.65+2 | ' +
            'D2:1.65+2 D2:1.65+2 D2:1.65+2 D2:1.65+2 D2:1.65+2 D2:1.65+2 D2:1.65+2 D2:1.65+2 | ' +
            'A1:1.65+2 A1:1.65+2 A1:1.65+2 A1:1.65+2 A1:1.65+2 A1:1.65+2 A1:1.65+2 A1:1.65+2',
        },
        gtrMuted: {
          inst: 'rhythm',
          vel: 0.14,
          play:
            (D5 + ':1+2 ').repeat(8).trim() + ' | ' + (A5 + ':1+2 ').repeat(8).trim() + ' | ' +
            (B5 + ':1+2 ').repeat(8).trim() + ' | ' + (G5 + ':1+2 ').repeat(8).trim(),
        },
        gtrOpen: {
          inst: 'rhythm',
          vel: 0.16,
          play:
            (D5 + ':1.8+2 ').repeat(8).trim() + ' | ' + (A5 + ':1.8+2 ').repeat(8).trim() + ' | ' +
            (B5 + ':1.8+2 ').repeat(8).trim() + ' | ' + (G5 + ':1.8+2 ').repeat(8).trim(),
        },
        gtrBridgeWhole: { inst: 'rhythm', strum: 0.01, vel: 0.14, play: B5 + ':15+16 | ' + G5 + ':15+16 | ' + D5 + ':15+16 | ' + A5 + ':15+16' },
        gtrBridgeOpen: {
          inst: 'rhythm',
          vel: 0.16,
          play:
            (B5 + ':1.8+2 ').repeat(8).trim() + ' | ' + (G5 + ':1.8+2 ').repeat(8).trim() + ' | ' +
            (D5 + ':1.8+2 ').repeat(8).trim() + ' | ' + (A5 + ':1.8+2 ').repeat(8).trim(),
        },
        leadMain: { inst: 'lead', vel: 0.18, gate: 0.94, play: 'F#5:4 A5:4 F#5:4 E5:4 | D5:4 E5:4 F#5:8 | G5:4 F#5:4 E5:4 D5:4 | D5:6 E5:2 F#5:8' },
        leadFinalSub: { inst: 'lead', vel: 0.12, gate: 0.94, play: 'F#4:4 A4:4 F#4:4 E4:4 | D4:4 E4:4 F#4:8 | G4:4 F#4:4 E4:4 D4:4 | D4:6 E4:2 F#4:8' },
        leadVerse: { inst: 'lead', vel: 0.18, gate: 0.94, play: '.16 | D5:4+8 E5:6+8 | .16 | F#5:4+8 E5:6+8' },
        leadBridge: { inst: 'lead', vel: 0.18, gate: 0.94, play: 'B5:6+8 A5:6+8 | G5:6+8 B5:6+8 | D6:6+8 B5:6+8 | A5:8 C#6:8' },
        drumsSkate: {
          tracks: [
            { inst: 'kick', vel: 0.44, play: 'x...x...x...x...' },
            { inst: 'snare', vel: 0.26, durSec: 0.12, play: '..x...x...x...x.' },
            { inst: 'hat', vel: 0.12, play: 'x.x.x.x.x.x.x.x.' },
          ],
        },
        drumsPunk: {
          tracks: [
            { inst: 'kick', vel: 0.44, play: 'x.....x.x.....x.' },
            { inst: 'snare', vel: 0.29, play: '....x.......x...' },
            { inst: 'hat', vel: 0.14, play: 'x.x.x.x.x.x.x.x.' },
          ],
        },
        drumsHalf: {
          tracks: [
            { inst: 'kick', vel: 0.44, play: 'x.........x.....' },
            { inst: 'snare', vel: 0.30, durSec: 0.20, play: '........x.......' },
            { inst: 'hat', vel: 0.12, play: 'x...x...x...x...' },
          ],
        },
        buildRoll: {
          tracks: [
            { inst: 'kick', vel: 0.44, play: 'x...x...x...x... | x...x...x...x...' },
            { inst: 'snare', vel: 0.20, durSec: 0.09, softVel: 0.15, accentVel: 0.26, play: 'o.o.o.o.x.x.x.x. | xxxxxxxxXXXXXXXX' },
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
        crashHit: { inst: 'crash', vel: 0.10, play: 'x...............' },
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
