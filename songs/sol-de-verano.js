(function (rootScope) {
  'use strict';

  rootScope.AudioEngine.registerSong({
    id: 'sol-de-verano',
    title: 'Sol de Verano',
    style: 'Latin Pop / Reggaeton',
    keyLabel: 'A minor',
    synthesisSummary: 'String-score DSP kernel (Compact arrangement): sine dembow bass, syncopated acoustic guitar chords, piano melody, reggaeton snare-rim groove',
    metrics: { engineHash: 'faf9387f', songHash: 'c8c1043a', integratedLufs: -10.6, maxMomentaryLufs: -7.1, bandPower: [[99, 79, 54], [99, 77, 54], [98, 79, 55], [100, 78, 55], [99, 68, 54], [99, 74, 54], [99, 70, 54], [99, 77, 54], [99, 80, 53], [98, 78, 54], [99, 79, 55], [100, 76, 54], [99, 79, 54], [99, 78, 54], [98, 80, 54], [100, 77, 55], [87, 74, 47], [86, 74, 47], [88, 74, 55], [87, 75, 56], [99, 81, 53], [99, 81, 55], [98, 81, 54], [99, 80, 53], [99, 81, 54], [98, 80, 54], [98, 80, 55], [99, 80, 54]] },
    reverbSend: 0.24,
    delaySend: 0.22,
    instruments: {
      bass: { preset: 'sub-808', bus: 'wet', busGain: 1.23 },
      guitar: { preset: 'acoustic-guitar', pan: -0.25, busGain: 3.42 },
      piano: { preset: 'bank-concert-piano', bus: 'delay', pan: 0.3, busGain: 1.59 },
      kick: { preset: 'modal-kick', busGain: 1.13 },
      snare: { preset: 'modal-snare', busGain: 1.31 },
      rim: { preset: 'rim-click', bus: 'delay', pan: -0.2, busGain: 1.26 },
      tom: { preset: 'modal-tom', pan: 0.25, busGain: 1.35 },
      hat: { preset: 'modal-hat', bus: 'dry', pan: 0.15, busGain: 0.209 },
    },
    score: {
      bpm: 96,
      swing: 0,
      jitterSeconds: 0,
      patterns: {
        bassMain: { inst: 'bass', vel: 0.28, play: 'A1:3.2+6 A1:3.2+2 A1:3.2+6 A1:3.2+2 | F1:3.2+6 F1:3.2+2 F1:3.2+6 F1:3.2+2 | C2:3.2+6 C2:3.2+2 C2:3.2+6 C2:3.2+2 | G1:3.2+6 G1:3.2+2 G1:3.2+6 G1:3.2+2' },
        bassBridge: { inst: 'bass', vel: 0.28, play: 'D2:3.2+16 | F1:3.2+16 | E1:3.2+16 | E1:3.2+16' },
        guitarMain: { inst: 'guitar', vel: 0.3, play: '[A3,C4,E4,A4]:1.8+3 [A3,C4,E4,A4]:1.8+3 [A3,C4,E4,A4]:1.8+2 [A3,C4,E4,A4]:1.8+3 [A3,C4,E4,A4]:1.8+3 [A3,C4,E4,A4]:1.8+2 | [F3,A3,C4,F4]:1.8+3 [F3,A3,C4,F4]:1.8+3 [F3,A3,C4,F4]:1.8+2 [F3,A3,C4,F4]:1.8+3 [F3,A3,C4,F4]:1.8+3 [F3,A3,C4,F4]:1.8+2 | [C3,G3,C4,E4]:1.8+3 [C3,G3,C4,E4]:1.8+3 [C3,G3,C4,E4]:1.8+2 [C3,G3,C4,E4]:1.8+3 [C3,G3,C4,E4]:1.8+3 [C3,G3,C4,E4]:1.8+2 | [G3,B3,D4,G4]:1.8+3 [G3,B3,D4,G4]:1.8+3 [G3,B3,D4,G4]:1.8+2 [G3,B3,D4,G4]:1.8+3 [G3,B3,D4,G4]:1.8+3 [G3,B3,D4,G4]:1.8+2' },
        guitarBridge: { inst: 'guitar', vel: 0.3, play: '[D3,A3,C4,F4]:1.8+3 [D3,A3,C4,F4]:1.8+3 [D3,A3,C4,F4]:1.8+2 [D3,A3,C4,F4]:1.8+3 [D3,A3,C4,F4]:1.8+3 [D3,A3,C4,F4]:1.8+2 | [F3,A3,C4,F4]:1.8+3 [F3,A3,C4,F4]:1.8+3 [F3,A3,C4,F4]:1.8+2 [F3,A3,C4,F4]:1.8+3 [F3,A3,C4,F4]:1.8+3 [F3,A3,C4,F4]:1.8+2 | [E3,G#3,B3,E4]:1.8+3 [E3,G#3,B3,E4]:1.8+3 [E3,G#3,B3,E4]:1.8+2 [E3,G#3,B3,E4]:1.8+3 [E3,G#3,B3,E4]:1.8+3 [E3,G#3,B3,E4]:1.8+2 | [E3,G#3,B3,E4]:1.8+3 [E3,G#3,B3,E4]:1.8+3 [E3,G#3,B3,E4]:1.8+2 [E3,G#3,B3,E4]:1.8+3 [E3,G#3,B3,E4]:1.8+3 [E3,G#3,B3,E4]:1.8+2' },
        leadMain: { inst: 'piano', vel: 0.3, gate: 0.92, play: 'E5:3 G5:3 A5:4 G5:3 E5:3 | F5:3 E5:3 C5:4 E5:6 | E5:3 G5:3 C6:4 B5:3 A5:3 | G5:6 E5:4 D5:6' },
        leadFinalOct: { inst: 'piano', vel: 0.14, gate: 0.92, play: 'E6:3 G6:3 A6:4 G6:3 E6:3 | F6:3 E6:3 C6:4 E6:6 | E6:3 G6:3 C7:4 B6:3 A6:3 | G6:6 E6:4 D6:6' },
        leadVerseA: { inst: 'piano', vel: 0.3, gate: 0.92, play: '.16 | F5:3+6 C5:4+10 | .16 | G5:4+8 D5:6+8' },
        leadBridge: { inst: 'piano', vel: 0.3, gate: 0.92, play: 'A5:6+8 F5:6+8 | A5:6+8 G5:6+8 | E5:6+8 G#5:6+8 | B5:6+8 E6:6+8' },
        drumsMain: {
          tracks: [
            { inst: 'kick', vel: 0.48, play: 'x...x...x...x...' },
            { inst: 'snare', vel: 0.31, play: '...x..x....x..x.' },
            { inst: 'rim', note: 'G#5', vel: 0.2, play: '...x..x....x..x.' },
          ],
        },
        hats8: { inst: 'hat', vel: 0.13, accentVel: 0.19, play: 'X.x.X.x.X.x.X.x.' },
        fillEnd: {
          tracks: [
            { inst: 'snare', vel: 0.24, durSec: 0.14, play: '............x.x.' },
            { inst: 'tom', vel: 0.26, play: '...............x' },
          ],
        },
      },
      sections: [
        { name: 'hookIntro', bars: 4, tracks: ['bassMain', 'guitarMain', 'leadMain', 'drumsMain', 'hats8', { pattern: 'fillEnd', fromBar: 3, toBar: 4 }] },
        { name: 'verseA', bars: 4, tracks: ['bassMain', 'guitarMain', 'leadVerseA', 'drumsMain', 'hats8', { pattern: 'fillEnd', fromBar: 3, toBar: 4 }] },
        { name: 'verseB', bars: 4, tracks: ['bassMain', 'guitarMain', 'leadMain', 'drumsMain', 'hats8', { pattern: 'fillEnd', fromBar: 3, toBar: 4 }] },
        { name: 'chorusA', bars: 4, tracks: ['bassMain', 'guitarMain', 'leadMain', 'drumsMain', 'hats8', { pattern: 'fillEnd', fromBar: 3, toBar: 4 }] },
        { name: 'bridge', bars: 4, tracks: ['bassBridge', 'guitarBridge', 'leadBridge', { pattern: 'drumsMain', fromBar: 2, toBar: 4 }, 'hats8', { pattern: 'fillEnd', fromBar: 3, toBar: 4 }] },
        { name: 'chorusFinal', bars: 8, tracks: ['bassMain', 'guitarMain', 'leadMain', 'leadFinalOct', 'drumsMain', 'hats8', { pattern: 'fillEnd', fromBar: 7, toBar: 8 }] },
      ],
    },
  });
}(typeof window !== 'undefined' ? window : globalThis));
