(function (rootScope) {
  'use strict';

  rootScope.AudioEngine.registerSong({
    id: 'westside-808',
    title: 'Westside 808',
    style: 'Rap / Hip-Hop',
    keyLabel: 'C minor',
    synthesisSummary: 'String-score DSP kernel: G-funk whistle glide lead, Moog bass with 808 sub, swung 16th hats, clap-snare backbeat',
    metrics: { engineHash: 'b8962171', songHash: '3641a07c', integratedLufs: -11.1, maxMomentaryLufs: -5.2, bandPower: [[99, 73, 45], [99, 72, 40], [97, 71, 45], [98, 76, 51], [99, 66, 43], [98, 67, 39], [97, 64, 42], [98, 71, 49], [100, 70, 40], [98, 69, 41], [97, 67, 43], [98, 74, 49], [100, 72, 44], [99, 71, 41], [98, 70, 41], [98, 76, 50], [94, 72, 20], [95, 70, 20], [100, 71, 39], [98, 74, 50], [99, 72, 42], [100, 72, 40], [98, 71, 42], [98, 76, 51]] },
    reverbSend: 0.22,
    delaySend: 0.20,
    instruments: {
      sub808: { preset: 'sub-808' },
      moogBass: { preset: 'synth-bass' },
      rhodes: { preset: 'electric-piano', pan: -0.18 },
      whistle: { preset: 'whistle', pan: 0.2 },
      kick: { preset: 'synth-kick' },
      snare: { preset: 'synth-snare' },
      clap: { preset: 'clap', pan: -0.1 },
      rim: { preset: 'rim-click', pan: -0.2, busGain: 0.361 },
      hat: { preset: 'closed-hat', pan: 0.18, busGain: 0.928 },
    },
    score: {
      bpm: 94,
      swing: 0.14,
      jitterSeconds: 0.006,
      patterns: {
        bassMain: {
          tracks: [
            { inst: 'sub808', vel: 0.30, notes: 'C2:6+16 | G#1:6+16 | F1:6+16 | G1:6+16' },
            {
              inst: 'moogBass',
              vel: 0.20,
              gate: 0.92,
              notes:
                'C2:3 C2:1+3 C3:1 Bb2:2+3 G2:2 C2:2 Eb2:2 | ' +
                'G#1:3 G#1:1+3 G#2:1 F#2:2+3 D#2:2 G#1:2 B1:2 | ' +
                'F1:3 F1:1+3 F2:1 Eb2:2+3 C2:2 F1:2 G#1:2 | ' +
                'G1:3 G1:1+3 G2:1 F2:2+3 D2:2 G1:2 Bb1:2',
            },
          ],
        },
        bassBridgeSparse: {
          tracks: [
            { inst: 'sub808', vel: 0.30, notes: 'D#2:6+16 | G#1:6+16 | D2:6+16 | G1:6+16' },
            { inst: 'moogBass', vel: 0.20, notes: 'D#2:2.7+16 | G#1:2.7+16 | D2:2.7+16 | G1:2.7+16' },
          ],
        },
        bassBridgeFull: {
          tracks: [
            { inst: 'sub808', vel: 0.30, notes: 'D#2:6+16 | G#1:6+16 | D2:6+16 | G1:6+16' },
            {
              inst: 'moogBass',
              vel: 0.20,
              gate: 0.92,
              notes:
                'D#2:3 D#2:1+3 D#3:1 C#3:2+3 Bb2:2 D#2:2 F#2:2 | ' +
                'G#1:3 G#1:1+3 G#2:1 F#2:2+3 D#2:2 G#1:2 B1:2 | ' +
                'D2:3 D2:1+3 D3:1 C3:2+3 A2:2 D2:2 F2:2 | ' +
                'G1:3 G1:1+3 G2:1 F2:2+3 D2:2 G1:2 Bb1:2',
            },
          ],
        },
        rhodesFull: {
          inst: 'rhodes',
          strum: 0.01,
          vel: 0.09,
          notes:
            '[D#3,G3,Bb3,D4]:6+10 [D#3,G3,Bb3,D4]:4+6 | [D#3,G3,G#3,C4]:6+10 [D#3,G3,G#3,C4]:4+6 | ' +
            '[D#3,G3,G#3,C4]:6+10 [D#3,G3,G#3,C4]:4+6 | [F3,B3,D4,Bb4]:6+10 [F3,B3,D4,Bb4]:4+6',
        },
        rhodesVerse: {
          inst: 'rhodes',
          strum: 0.01,
          vel: 0.09,
          notes: '[D#3,G3,Bb3,D4]:6+16 | [D#3,G3,G#3,C4]:6+16 | [D#3,G3,G#3,C4]:6+16 | [F3,B3,D4,Bb4]:6+16',
        },
        rhodesBridge: {
          inst: 'rhodes',
          strum: 0.01,
          vel: 0.09,
          notes:
            '[D3,G3,Bb3,D4]:6+10 [D3,G3,Bb3,D4]:4+6 | [D#3,G3,G#3,C4]:6+10 [D#3,G3,G#3,C4]:4+6 | ' +
            '[D3,F3,G#3,C4]:6+10 [D3,F3,G#3,C4]:4+6 | [F3,B3,D4,Bb4]:6+10 [F3,B3,D4,Bb4]:4+6',
        },
        glideMain: {
          inst: 'whistle',
          vel: 0.055,
          notes:
            'G5>C6~0.12:6+8 D6>C6~0.08:4 Bb5>G5~0.1:4 | ' +
            'G#5>C6~0.14:8 Bb5>G#5~0.08:8 | ' +
            'F5>G#5~0.12:6+8 C6>Bb5~0.1:4 G#5>F5~0.1:4 | ' +
            'G5>B5~0.14:8 D6>B5~0.1:8',
        },
        glideVerse: { inst: 'whistle', vel: 0.055, notes: '.16 | G#5>C6~0.14:8+16 | .16 | G5>B5~0.14:8+16' },
        glideBridge: { inst: 'whistle', vel: 0.055, notes: 'Bb5>D6~0.14:12+16 | G#5>C6~0.14:12+16 | G#5>F5~0.12:12+16 | B5>D6~0.14:12+16' },
        hats16: { inst: 'hat', vel: 0.07, softVel: 0.05, ghostVel: 0.03, grid: 'xgogxgogxgogxgog' },
        drumsVerse: {
          tracks: [
            { inst: 'kick', vel: 0.42, grid: 'x......x..x.....' },
            { inst: 'snare', vel: 0.22, grid: '....x.......x...' },
            { inst: 'clap', vel: 0.16, grid: '....x.......x...' },
          ],
        },
        chorusKickAdd: { inst: 'kick', vel: 0.42, grid: '.............x..' },
        rapFill: {
          tracks: [
            { inst: 'snare', vel: 0.24, grid: '............xx..' },
            { inst: 'rim', vel: 0.15, grid: '..............xx' },
          ],
        },
      },
      sections: [
        { name: 'hookIntro', bars: 4, tracks: ['bassMain', 'rhodesFull', 'drumsVerse', 'chorusKickAdd', 'hats16', 'glideMain', { pattern: 'rapFill', fromBar: 3, toBar: 4 }] },
        { name: 'verseA', bars: 4, tracks: ['bassMain', 'rhodesVerse', 'drumsVerse', 'hats16', 'glideVerse', { pattern: 'rapFill', fromBar: 3, toBar: 4 }] },
        { name: 'verseB', bars: 4, tracks: ['bassMain', 'rhodesFull', 'drumsVerse', 'hats16', 'glideVerse', { pattern: 'rapFill', fromBar: 3, toBar: 4 }] },
        { name: 'chorusA', bars: 4, tracks: ['bassMain', 'rhodesFull', 'drumsVerse', 'chorusKickAdd', 'hats16', 'glideMain', { pattern: 'rapFill', fromBar: 3, toBar: 4 }] },
        { name: 'bridge', bars: 4, tracks: [{ pattern: 'bassBridgeSparse', fromBar: 0, toBar: 2 }, { pattern: 'bassBridgeFull', fromBar: 2, toBar: 4 }, 'rhodesBridge', { pattern: 'drumsVerse', fromBar: 2, toBar: 4 }, 'hats16', 'glideBridge', { pattern: 'rapFill', fromBar: 3, toBar: 4 }] },
        { name: 'chorusFinal', bars: 4, tracks: ['bassMain', 'rhodesFull', 'drumsVerse', 'chorusKickAdd', 'hats16', 'glideMain', { pattern: 'rapFill', fromBar: 3, toBar: 4 }] },
      ],
    },
  });
}(typeof window !== 'undefined' ? window : globalThis));
