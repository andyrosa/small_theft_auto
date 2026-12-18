(function (rootScope) {
  'use strict';

  rootScope.AudioEngine.registerSong({
    id: 'westside-808',
    title: 'Westside 808',
    style: 'Rap / Hip-Hop',
    keyLabel: 'C minor',
    synthesisSummary: 'String-score DSP kernel: G-funk whistle glide lead, Moog bass with 808 sub, swung 16th hats, clap-snare backbeat',
    metrics: { engineHash: 'faf9387f', songHash: '0fcf25b5', integratedLufs: -11.1, maxMomentaryLufs: -5.4, bandPower: [[99, 81, 47], [99, 81, 42], [98, 82, 47], [99, 82, 53], [100, 74, 46], [99, 74, 42], [98, 75, 44], [99, 76, 51], [100, 80, 43], [99, 79, 42], [98, 80, 45], [99, 81, 51], [100, 81, 45], [100, 81, 43], [98, 81, 44], [99, 82, 52], [94, 82, 23], [95, 81, 23], [100, 82, 41], [98, 81, 52], [99, 81, 44], [100, 81, 42], [98, 81, 44], [98, 83, 52]] },
    reverbSend: 0.22,
    delaySend: 0.20,
    instruments: {
      sub808: { preset: 'sub-808' },
      moogBass: { preset: 'synth-bass' },
      piano: { preset: 'bank-concert-piano', pan: -0.18, busGain: 1.63 },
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
            { inst: 'sub808', vel: 0.30, play: 'C2:6+16 | G#1:6+16 | F1:6+16 | G1:6+16' },
            {
              inst: 'moogBass',
              vel: 0.20,
              gate: 0.92,
              play:
                'C2:3 C2:1+3 C3:1 Bb2:2+3 G2:2 C2:2 Eb2:2 | ' +
                'G#1:3 G#1:1+3 G#2:1 F#2:2+3 D#2:2 G#1:2 B1:2 | ' +
                'F1:3 F1:1+3 F2:1 Eb2:2+3 C2:2 F1:2 G#1:2 | ' +
                'G1:3 G1:1+3 G2:1 F2:2+3 D2:2 G1:2 Bb1:2',
            },
          ],
        },
        bassBridgeSparse: {
          tracks: [
            { inst: 'sub808', vel: 0.30, play: 'D#2:6+16 | G#1:6+16 | D2:6+16 | G1:6+16' },
            { inst: 'moogBass', vel: 0.20, play: 'D#2:2.7+16 | G#1:2.7+16 | D2:2.7+16 | G1:2.7+16' },
          ],
        },
        bassBridgeFull: {
          tracks: [
            { inst: 'sub808', vel: 0.30, play: 'D#2:6+16 | G#1:6+16 | D2:6+16 | G1:6+16' },
            {
              inst: 'moogBass',
              vel: 0.20,
              gate: 0.92,
              play:
                'D#2:3 D#2:1+3 D#3:1 C#3:2+3 Bb2:2 D#2:2 F#2:2 | ' +
                'G#1:3 G#1:1+3 G#2:1 F#2:2+3 D#2:2 G#1:2 B1:2 | ' +
                'D2:3 D2:1+3 D3:1 C3:2+3 A2:2 D2:2 F2:2 | ' +
                'G1:3 G1:1+3 G2:1 F2:2+3 D2:2 G1:2 Bb1:2',
            },
          ],
        },
        pianoFull: {
          inst: 'piano',
          strum: 0.01,
          vel: 0.27,
          play:
            '[D#3,G3,Bb3,D4]:6+10 [D#3,G3,Bb3,D4]:4+6 | [D#3,G3,G#3,C4]:6+10 [D#3,G3,G#3,C4]:4+6 | ' +
            '[D#3,G3,G#3,C4]:6+10 [D#3,G3,G#3,C4]:4+6 | [F3,B3,D4,Bb4]:6+10 [F3,B3,D4,Bb4]:4+6',
        },
        pianoVerse: {
          inst: 'piano',
          strum: 0.01,
          vel: 0.27,
          play: '[D#3,G3,Bb3,D4]:6+16 | [D#3,G3,G#3,C4]:6+16 | [D#3,G3,G#3,C4]:6+16 | [F3,B3,D4,Bb4]:6+16',
        },
        pianoBridge: {
          inst: 'piano',
          strum: 0.01,
          vel: 0.27,
          play:
            '[D3,G3,Bb3,D4]:6+10 [D3,G3,Bb3,D4]:4+6 | [D#3,G3,G#3,C4]:6+10 [D#3,G3,G#3,C4]:4+6 | ' +
            '[D3,F3,G#3,C4]:6+10 [D3,F3,G#3,C4]:4+6 | [F3,B3,D4,Bb4]:6+10 [F3,B3,D4,Bb4]:4+6',
        },
        glideMain: {
          inst: 'whistle',
          vel: 0.055,
          play:
            'G5>C6~0.12:6+8 D6>C6~0.08:4 Bb5>G5~0.1:4 | ' +
            'G#5>C6~0.14:8 Bb5>G#5~0.08:8 | ' +
            'F5>G#5~0.12:6+8 C6>Bb5~0.1:4 G#5>F5~0.1:4 | ' +
            'G5>B5~0.14:8 D6>B5~0.1:8',
        },
        glideVerse: { inst: 'whistle', vel: 0.055, play: '.16 | G#5>C6~0.14:8+16 | .16 | G5>B5~0.14:8+16' },
        glideBridge: { inst: 'whistle', vel: 0.055, play: 'Bb5>D6~0.14:12+16 | G#5>C6~0.14:12+16 | G#5>F5~0.12:12+16 | B5>D6~0.14:12+16' },
        hats16: { inst: 'hat', vel: 0.07, softVel: 0.05, ghostVel: 0.03, play: 'xgogxgogxgogxgog' },
        drumsVerse: {
          tracks: [
            { inst: 'kick', vel: 0.42, play: 'x......x..x.....' },
            { inst: 'snare', vel: 0.22, play: '....x.......x...' },
            { inst: 'clap', vel: 0.16, play: '....x.......x...' },
          ],
        },
        chorusKickAdd: { inst: 'kick', vel: 0.42, play: '.............x..' },
        rapFill: {
          tracks: [
            { inst: 'snare', vel: 0.24, play: '............xx..' },
            { inst: 'rim', vel: 0.15, play: '..............xx' },
          ],
        },
      },
      sections: [
        { name: 'hookIntro', bars: 4, tracks: ['bassMain', 'pianoFull', 'drumsVerse', 'chorusKickAdd', 'hats16', 'glideMain', { pattern: 'rapFill', fromBar: 3, toBar: 4 }] },
        { name: 'verseA', bars: 4, tracks: ['bassMain', 'pianoVerse', 'drumsVerse', 'hats16', 'glideVerse', { pattern: 'rapFill', fromBar: 3, toBar: 4 }] },
        { name: 'verseB', bars: 4, tracks: ['bassMain', 'pianoFull', 'drumsVerse', 'hats16', 'glideVerse', { pattern: 'rapFill', fromBar: 3, toBar: 4 }] },
        { name: 'chorusA', bars: 4, tracks: ['bassMain', 'pianoFull', 'drumsVerse', 'chorusKickAdd', 'hats16', 'glideMain', { pattern: 'rapFill', fromBar: 3, toBar: 4 }] },
        { name: 'bridge', bars: 4, tracks: [{ pattern: 'bassBridgeSparse', fromBar: 0, toBar: 2 }, { pattern: 'bassBridgeFull', fromBar: 2, toBar: 4 }, 'pianoBridge', { pattern: 'drumsVerse', fromBar: 2, toBar: 4 }, 'hats16', 'glideBridge', { pattern: 'rapFill', fromBar: 3, toBar: 4 }] },
        { name: 'chorusFinal', bars: 4, tracks: ['bassMain', 'pianoFull', 'drumsVerse', 'chorusKickAdd', 'hats16', 'glideMain', { pattern: 'rapFill', fromBar: 3, toBar: 4 }] },
      ],
    },
  });
}(typeof window !== 'undefined' ? window : globalThis));
