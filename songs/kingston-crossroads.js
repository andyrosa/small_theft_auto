(function (rootScope) {
  'use strict';

  const BASS_MAIN =
    'B1:3+4 D2:2 F#2:2 B2:3+4 A2:2 F#2:2 | ' +
    'E2:3+4 G#2:2 B2:2 G#2:3+4 E2:2 D2:2 | ' +
    'G1:3+4 B1:2 D2:2 G2:3+4 F#2:2 D2:2 | ' +
    'F#1:3+4 A1:2 C#2:2 F#2:3+4 C#2:2 A1:2';
  const BASS_BRIDGE =
    'E2:4+6 G2:2 B2:4+6 G2:2 | ' +
    'F#2:4+6 A2:2 C#3:4+6 A2:2 | ' +
    'G2:4+6 B2:2 D3:4+6 B2:2 | ' +
    'F#2:4+6 Bb2:2 C#3:4+6 F#2:2';
  const HOOK =
    '.2 D5:2 F#5:3+4 E5:2 D5:3+4 B4:2 | ' +
    '.2 E5:3+4 D5:2 B4:4+6 D5:2 | ' +
    '.2 D5:2 F#5:3+4 A5:3+4 F#5:3+4 | ' +
    'E5:3+4 D5:2 C#5:3+4 B4:5+6';

  rootScope.AudioEngine.registerSong({
    id: 'kingston-crossroads',
    title: 'Kingston Crossroads',
    style: 'Roots-Rock Reggae',
    keyLabel: 'B minor',
    synthesisSummary: 'Roots-rock reggae with modal acoustic kick, snare, hardwood rimshot, and resonant dub toms alongside organ, skank guitar, warm bass, and clean lead',
    metrics: { engineHash: 'faf9387f', songHash: '4c0762c3', integratedLufs: -8.6, maxMomentaryLufs: -5.9, bandPower: [[97, 78, 37], [96, 79, 35], [98, 78, 32], [99, 77, 36], [97, 65, 29], [97, 63, 28], [99, 62, 25], [100, 63, 32], [97, 77, 33], [96, 78, 33], [99, 77, 32], [99, 76, 35], [97, 78, 37], [97, 79, 33], [98, 78, 32], [100, 77, 37], [92, 79, 32], [90, 80, 32], [90, 79, 34], [91, 79, 39], [97, 79, 40], [97, 79, 34], [98, 79, 33], [99, 78, 37]] },
    reverbSend: 0.25,
    delaySend: 0.24,
    instruments: {
      bass: { preset: 'electric-bass', busGain: 2.61 },
      skank: { preset: 'electric-rhythm', pan: 0.34, busGain: 0.286 },
      organ: { preset: 'tonewheel-organ', pan: -0.34, busGain: 0.381 },
      piano: { preset: 'bank-concert-piano', pan: -0.24, busGain: 0.885 },
      leadGuitar: { preset: 'electric-lead-direct', bus: 'wet', pan: 0.1, busGain: 0.525 },
      bluesFill: { preset: 'electric-lead', pan: 0.28, busGain: 0.144 },
      horn: { preset: 'fm-horn', pan: -0.26 },
      kick: { preset: 'dub-kick' },
      snare: { preset: 'dub-snare' },
      rim: { preset: 'rim-click', pan: -0.16 },
      hat: { preset: 'modal-hat', bus: 'dry', pan: 0.24, busGain: 0.214 },
      shaker: { preset: 'shaker', pan: -0.3 },
      tom: { preset: 'dub-tom', pan: 0.25 },
      crash: { preset: 'metal-crash', pan: -0.26, busGain: 2.7 },
    },
    score: {
      bpm: 92,
      swing: 0.10,
      jitterSeconds: 0.006,
      patterns: {
        bassMain: { inst: 'bass', vel: 0.44, gate: 0.9, play: BASS_MAIN },
        bassBridge: { inst: 'bass', vel: 0.44, gate: 0.9, play: BASS_BRIDGE },
        skankMain: {
          inst: 'skank',
          strum: 0.006,
          vel: 0.27,
          play:
            '.4 [B4,D5,F#5,A5]:0.88+8 [B4,D5,F#5,A5]:0.88+4 | ' +
            '.4 [G#4,B4,D5,E5]:0.88+8 [G#4,B4,D5,E5]:0.88+4 | ' +
            '.4 [G4,B4,D5,F#5]:0.88+8 [G4,B4,D5,F#5]:0.88+4 | ' +
            '.4 [F#4,A4,C#5,E5]:0.88+8 [F#4,A4,C#5,E5]:0.88+4',
        },
        skankChorus: {
          inst: 'skank',
          strum: 0.006,
          vel: 0.27,
          play:
            '.4 [B4,D5,F#5,A5]:0.88+8 [B4,D5,F#5,A5]:0.88+1 [B4,D5,F#5,A5]:0.45+3@0.15 | ' +
            '.4 [G#4,B4,D5,E5]:0.88+8 [G#4,B4,D5,E5]:0.88+1 [G#4,B4,D5,E5]:0.45+3@0.15 | ' +
            '.4 [G4,B4,D5,F#5]:0.88+8 [G4,B4,D5,F#5]:0.88+1 [G4,B4,D5,F#5]:0.45+3@0.15 | ' +
            '.4 [F#4,A4,C#5,E5]:0.88+8 [F#4,A4,C#5,E5]:0.88+1 [F#4,A4,C#5,E5]:0.45+3@0.15',
        },
        skankBridge: {
          inst: 'skank',
          strum: 0.006,
          vel: 0.27,
          play:
            '.4 [G4,B4,D5,E5]:0.88+8 [G4,B4,D5,E5]:0.88+4 | ' +
            '.4 [F#4,A4,C#5,E5]:0.88+8 [F#4,A4,C#5,E5]:0.88+4 | ' +
            '.4 [G4,B4,D5,F#5]:0.88+8 [G4,B4,D5,F#5]:0.88+4 | ' +
            '.4 [F#4,Bb4,C#5,E5]:0.88+8 [F#4,Bb4,C#5,E5]:0.88+4',
        },
        bubbleMain: {
          inst: 'organ',
          vel: 0.028,
          play:
            '.3 [B3,D4,F#4,A4]:0.65+1 [B3,D4,F#4,A4]:0.65+2@0.044 [B3,D4,F#4,A4]:0.65+1 [B3,D4,F#4,A4]:0.65+4 [B3,D4,F#4,A4]:0.65+1 [B3,D4,F#4,A4]:0.65+2@0.044 [B3,D4,F#4,A4]:0.65+1 [B3,D4,F#4,A4]:0.65+1 | ' +
            '.3 [G#3,B3,D4,E4]:0.65+1 [G#3,B3,D4,E4]:0.65+2@0.044 [G#3,B3,D4,E4]:0.65+1 [G#3,B3,D4,E4]:0.65+4 [G#3,B3,D4,E4]:0.65+1 [G#3,B3,D4,E4]:0.65+2@0.044 [G#3,B3,D4,E4]:0.65+1 [G#3,B3,D4,E4]:0.65+1 | ' +
            '.3 [G3,B3,D4,F#4]:0.65+1 [G3,B3,D4,F#4]:0.65+2@0.044 [G3,B3,D4,F#4]:0.65+1 [G3,B3,D4,F#4]:0.65+4 [G3,B3,D4,F#4]:0.65+1 [G3,B3,D4,F#4]:0.65+2@0.044 [G3,B3,D4,F#4]:0.65+1 [G3,B3,D4,F#4]:0.65+1 | ' +
            '.3 [F#3,A3,C#4,E4]:0.65+1 [F#3,A3,C#4,E4]:0.65+2@0.044 [F#3,A3,C#4,E4]:0.65+1 [F#3,A3,C#4,E4]:0.65+4 [F#3,A3,C#4,E4]:0.65+1 [F#3,A3,C#4,E4]:0.65+2@0.044 [F#3,A3,C#4,E4]:0.65+1 [F#3,A3,C#4,E4]:0.65+1',
        },
        bubbleBridge: {
          inst: 'organ',
          vel: 0.028,
          play:
            '.3 [G3,B3,D4,E4]:0.65+1 [G3,B3,D4,E4]:0.65+2@0.044 [G3,B3,D4,E4]:0.65+1 [G3,B3,D4,E4]:0.65+4 [G3,B3,D4,E4]:0.65+1 [G3,B3,D4,E4]:0.65+2@0.044 [G3,B3,D4,E4]:0.65+1 [G3,B3,D4,E4]:0.65+1 | ' +
            '.3 [F#3,A3,C#4,E4]:0.65+1 [F#3,A3,C#4,E4]:0.65+2@0.044 [F#3,A3,C#4,E4]:0.65+1 [F#3,A3,C#4,E4]:0.65+4 [F#3,A3,C#4,E4]:0.65+1 [F#3,A3,C#4,E4]:0.65+2@0.044 [F#3,A3,C#4,E4]:0.65+1 [F#3,A3,C#4,E4]:0.65+1 | ' +
            '.3 [G3,B3,D4,F#4]:0.65+1 [G3,B3,D4,F#4]:0.65+2@0.044 [G3,B3,D4,F#4]:0.65+1 [G3,B3,D4,F#4]:0.65+4 [G3,B3,D4,F#4]:0.65+1 [G3,B3,D4,F#4]:0.65+2@0.044 [G3,B3,D4,F#4]:0.65+1 [G3,B3,D4,F#4]:0.65+1 | ' +
            '.3 [F#3,Bb3,C#4,E4]:0.65+1 [F#3,Bb3,C#4,E4]:0.65+2@0.044 [F#3,Bb3,C#4,E4]:0.65+1 [F#3,Bb3,C#4,E4]:0.65+4 [F#3,Bb3,C#4,E4]:0.65+1 [F#3,Bb3,C#4,E4]:0.65+2@0.044 [F#3,Bb3,C#4,E4]:0.65+1 [F#3,Bb3,C#4,E4]:0.65+1',
        },
        pianoMain: { inst: 'piano', vel: 0.18, play: '[B3,D4,F#4,A4]:5+16 | [G#3,B3,D4,E4]:5+16 | [G3,B3,D4,F#4]:5+16 | [F#3,A3,C#4,E4]:5+16' },
        pianoBridge: { inst: 'piano', vel: 0.18, play: '[G3,B3,D4,E4]:5+16 | [F#3,A3,C#4,E4]:5+16 | [G3,B3,D4,F#4]:5+16 | [F#3,Bb3,C#4,E4]:5+16' },
        drumsOneDrop: {
          tracks: [
            { inst: 'kick', vel: 0.56, play: '........x.......' },
            { inst: 'rim', vel: 0.34, play: '........x.......' },
            { inst: 'snare', vel: 0.24, play: '........x.......' },
            { inst: 'hat', vel: 0.084, accentVel: 0.14, softVel: 0.12, softDurSec: 0.17, play: 'x.X.x.X.x.X.x.o.' },
            { inst: 'shaker', vel: 0.038, play: 'x.x.x.x.x.x.x.x.' },
          ],
        },
        chorusKickAdd: {
          tracks: [
            { inst: 'kick', vel: 0.42, play: 'x...............' },
            { inst: 'rim', vel: 0.16, play: '..............x.' },
          ],
        },
        dubFill: {
          tracks: [
            { inst: 'rim', vel: 0.30, play: '............x...' },
            { inst: 'snare', vel: 0.26, play: '..............x.' },
            { inst: 'tom', vel: 0.36, play: '...............x' },
          ],
        },
        crashHit: { inst: 'crash', vel: 0.11, play: 'x...............' },
        leadHook: { inst: 'leadGuitar', vel: 0.18, gate: 0.92, play: HOOK },
        leadVerse: { inst: 'leadGuitar', vel: 0.18, gate: 0.92, play: '.4 B4:2 D5:2 E5:3+4 D5:3+4 | .4 E5:2 D5:2 B4:4+8 | .4 D5:2 F#5:3+4 E5:2 D5:3+4 | .4 C#5:2 B4:4+6 A4:3+4' },
        leadBridge: { inst: 'leadGuitar', vel: 0.18, gate: 0.92, play: 'E5:5+6 D5:2 B4:6+8 | F#5:5+6 E5:2 C#5:6+8 | G5:5+6 F#5:2 D5:6+8 | F#5:4 E5:4 C#5:6+8' },
        leadFinalSub: { inst: 'organ', vel: 0.048, gate: 0.9, play: '.2 D4:2 F#4:3+4 E4:2 D4:3+4 B3:2 | .2 E4:3+4 D4:2 B3:4+6 D4:2 | .2 D4:2 F#4:3+4 A4:3+4 F#4:3+4 | E4:3+4 D4:2 C#4:3+4 B3:5+6' },
        guitarFills: { inst: 'bluesFill', vel: 0.17, gate: 0.94, play: '.12 F#4:2 A4:2 | .12 B4:2 G#4:2 | .12 F#4:2 A4:2 | .12 F#4:2 A4:2' },
        horns: { inst: 'horn', vel: 0.095, play: '[B4,F#4]:3+16 | [E5,B4]:3+16 | [D5,A4]:3+16 | [C#5,G#4]:3+16' },
      },
      sections: [
        { name: 'hookIntro', bars: 4, tracks: ['bassMain', 'skankChorus', 'bubbleMain', 'pianoMain', 'drumsOneDrop', 'chorusKickAdd', 'leadHook', 'guitarFills', 'horns', { pattern: 'crashHit', fromBar: 0, toBar: 1 }, { pattern: 'dubFill', fromBar: 3, toBar: 4 }] },
        { name: 'verseA', bars: 4, tracks: ['bassMain', 'skankMain', 'drumsOneDrop', 'leadVerse', { pattern: 'dubFill', fromBar: 3, toBar: 4 }] },
        { name: 'verseB', bars: 4, tracks: ['bassMain', 'skankMain', 'bubbleMain', 'drumsOneDrop', 'leadVerse', 'guitarFills', { pattern: 'dubFill', fromBar: 3, toBar: 4 }] },
        { name: 'chorusA', bars: 4, tracks: ['bassMain', 'skankChorus', 'bubbleMain', 'pianoMain', 'drumsOneDrop', 'chorusKickAdd', 'leadHook', 'guitarFills', 'horns', { pattern: 'crashHit', fromBar: 0, toBar: 1 }, { pattern: 'dubFill', fromBar: 3, toBar: 4 }] },
        { name: 'bridge', bars: 4, tracks: ['bassBridge', 'skankBridge', 'bubbleBridge', 'pianoBridge', { pattern: 'drumsOneDrop', fromBar: 2, toBar: 4 }, 'leadBridge', 'guitarFills', { pattern: 'dubFill', fromBar: 3, toBar: 4 }] },
        { name: 'chorusFinal', bars: 4, tracks: ['bassMain', 'skankChorus', 'bubbleMain', 'pianoMain', 'drumsOneDrop', 'chorusKickAdd', 'leadHook', 'leadFinalSub', 'guitarFills', 'horns', { pattern: 'crashHit', fromBar: 0, toBar: 1 }, { pattern: 'dubFill', fromBar: 3, toBar: 4 }] },
      ],
    },
  });
}(typeof window !== 'undefined' ? window : globalThis));
