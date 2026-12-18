(function (rootScope) {
  'use strict';

  rootScope.AudioEngine.registerSong({
    id: 'velvet-groove',
    title: 'Velvet Groove',
    style: '70s Funk',
    keyLabel: 'E Dorian',
    synthesisSummary: 'String-score DSP kernel (Compact arrangement): analog sawtooth/sub bass, square funk stabs, sawtooth brass hits, tight 16th hats',
    metrics: { engineHash: 'b8962171', songHash: 'ab4bf160', integratedLufs: -11.0, maxMomentaryLufs: -8.8, bandPower: [[99, 80, 60], [99, 82, 60], [100, 81, 59], [99, 82, 63], [100, 77, 59], [99, 77, 59], [100, 77, 60], [99, 77, 63], [100, 81, 60], [98, 81, 60], [99, 81, 60], [99, 82, 63], [100, 81, 60], [99, 82, 60], [100, 81, 60], [99, 82, 60], [100, 81, 60], [99, 82, 60], [100, 81, 60], [98, 81, 62], [86, 78, 37], [87, 78, 38], [98, 79, 58], [98, 79, 62], [100, 81, 60], [99, 82, 61], [100, 81, 59], [99, 81, 60], [100, 81, 60], [98, 81, 59], [100, 81, 60], [99, 82, 63]] },
    reverbSend: 0.16,
    delaySend: 0.12,
    instruments: {
      bass: { preset: 'synth-bass' },
      pad: { preset: 'square-wave', bus: 'wet', pan: -0.25 },
      brass: { preset: 'fm-horn', pan: 0.3, busGain: 0.771 },
      kick: { preset: 'modal-kick', busGain: 1.13 },
      snare: { preset: 'modal-snare', busGain: 1.38 },
      tom: { preset: 'modal-tom', pan: 0.25, busGain: 1.35 },
      hat: { preset: 'closed-hat', pan: 0.15 },
    },
    score: {
      bpm: 108,
      swing: 0.06,
      jitterSeconds: 0,
      patterns: {
        bassMain: { inst: 'bass', vel: 0.26, notes: 'E1:2+3 E1:1+3 B1 E2:2+3 D2:2+3 B1 A1:2 | A1:2+3 A1:1+3 E2 A2:2+3 G2:2+3 E2 D2:2' },
        bassBridgeSparse: { inst: 'bass', vel: 0.26, notes: 'C2:2+16 | B1:2+16' },
        bassBridgeFull: { inst: 'bass', vel: 0.26, notes: 'C2:2+4 C2:2+4 E2:2+4 D#2:2+4 | B1:2+4 B1:2+4 D#2:2+4 F#2:2+4' },
        padMain: { inst: 'pad', vel: 0.075, notes: '.2 [E3,B3,D4,F#4,G4]:1.8+4 [E3,B3,D4,F#4,G4]:1.8+5 [E3,B3,D4,F#4,G4]:1.8+3 [E3,B3,D4,F#4,G4]:1.8+2 | .2 [A3,C#4,E4,G4,B4]:1.8+4 [A3,C#4,E4,G4,B4]:1.8+5 [A3,C#4,E4,G4,B4]:1.8+3 [A3,C#4,E4,G4,B4]:1.8+2' },
        padVerseA: { inst: 'pad', vel: 0.075, notes: '.2 [E3,B3,D4,F#4,G4]:1.8+9 [E3,B3,D4,F#4,G4]:1.8+5 | .2 [A3,C#4,E4,G4,B4]:1.8+9 [A3,C#4,E4,G4,B4]:1.8+5' },
        padBridge: { inst: 'pad', vel: 0.075, notes: '.2 [C3,G3,B3,D4,E4]:1.8+4 [C3,G3,B3,D4,E4]:1.8+5 [C3,G3,B3,D4,E4]:1.8+3 [C3,G3,B3,D4,E4]:1.8+2 | .2 [B2,F#3,A3,D#4,F#4]:1.8+4 [B2,F#3,A3,D#4,F#4]:1.8+5 [B2,F#3,A3,D#4,F#4]:1.8+3 [B2,F#3,A3,D#4,F#4]:1.8+2' },
        leadMain: { inst: 'brass', vel: 0.09, gate: 0.92, notes: '[E4,G4,B4]:3+11 [G4,B4,D5]:2+5 | [A4,C#5,E5]:3+10 [G4,B4,D5]:2+6' },
        leadFinal: { inst: 'brass', vel: 0.09, gate: 0.92, notes: '[E4,G4,B5]:3+11 [G4,B4,D6]:2+5 | [A4,C#5,E6]:3+10 [G4,B4,D6]:2+6' },
        leadVerseA: { inst: 'brass', vel: 0.09, gate: 0.92, notes: '.11 [G4,B4,D5]:2+5 | .10 [E4,G4,B4]:2+6' },
        leadBridge: { inst: 'brass', vel: 0.09, gate: 0.92, notes: '[E4,G4,B4]:4+16 | [F#4,B4,D#5]:4+16' },
        drumsMain: {
          tracks: [
            { inst: 'kick', vel: 0.48, grid: 'x.....x...x.....' },
            { inst: 'snare', vel: 0.31, ghostVel: 0.11, ghostDurSec: 0.12, grid: '....x..g....x..g' },
          ],
        },
        hats16: { inst: 'hat', vel: 0.065, accentVel: 0.095, softVel: 0.11, softDurSec: 0.16, grid: 'XxxxXxxxXxxxXxox' },
        fillEnd: {
          tracks: [
            { inst: 'snare', vel: 0.24, durSec: 0.14, grid: '............x.x.' },
            { inst: 'tom', vel: 0.26, grid: '...............x' },
          ],
        },
      },
      sections: [
        { name: 'hookIntro', bars: 4, tracks: ['bassMain', 'padMain', 'leadMain', 'drumsMain', 'hats16', { pattern: 'fillEnd', fromBar: 3, toBar: 4 }] },
        { name: 'verseA', bars: 4, tracks: ['bassMain', 'padVerseA', 'leadVerseA', 'drumsMain', 'hats16', { pattern: 'fillEnd', fromBar: 3, toBar: 4 }] },
        { name: 'verseB', bars: 4, tracks: ['bassMain', 'padMain', 'leadMain', 'drumsMain', 'hats16', { pattern: 'fillEnd', fromBar: 3, toBar: 4 }] },
        { name: 'chorusA', bars: 8, tracks: ['bassMain', 'padMain', 'leadMain', 'drumsMain', 'hats16', { pattern: 'fillEnd', fromBar: 7, toBar: 8 }] },
        { name: 'bridge', bars: 4, tracks: [{ pattern: 'bassBridgeSparse', fromBar: 0, toBar: 2 }, { pattern: 'bassBridgeFull', fromBar: 2, toBar: 4 }, 'padBridge', 'leadBridge', { pattern: 'drumsMain', fromBar: 2, toBar: 4 }, 'hats16', { pattern: 'fillEnd', fromBar: 3, toBar: 4 }] },
        { name: 'chorusFinal', bars: 8, tracks: ['bassMain', 'padMain', 'leadFinal', 'drumsMain', 'hats16', { pattern: 'fillEnd', fromBar: 7, toBar: 8 }] },
      ],
    },
  });
}(typeof window !== 'undefined' ? window : globalThis));
