(function (rootScope) {
  'use strict';

  rootScope.AudioEngine.registerSong({
    id: 'velvet-groove',
    title: 'Velvet Groove',
    style: '70s Funk',
    keyLabel: 'E Dorian',
    synthesisSummary: 'String-score DSP kernel (Compact arrangement): analog sawtooth/sub bass, square funk stabs, sawtooth brass hits, tight 16th hats',
    metrics: { engineHash: 'faf9387f', songHash: '11b3e805', integratedLufs: -11.1, maxMomentaryLufs: -8.6, bandPower: [[99, 80, 57], [99, 82, 57], [99, 80, 57], [99, 81, 60], [99, 76, 57], [99, 77, 57], [100, 75, 57], [99, 77, 59], [100, 80, 57], [99, 81, 58], [99, 80, 58], [98, 81, 60], [99, 81, 58], [99, 82, 58], [100, 80, 58], [99, 81, 57], [100, 80, 58], [99, 81, 58], [99, 80, 57], [98, 81, 59], [86, 77, 42], [86, 78, 43], [97, 78, 57], [97, 79, 59], [100, 80, 58], [99, 82, 58], [100, 80, 57], [98, 81, 58], [99, 81, 58], [98, 81, 57], [100, 79, 56], [99, 82, 59]] },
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
        bassMain: { inst: 'bass', vel: 0.26, play: 'E1:2+3 E1:1+3 B1 E2:2+3 D2:2+3 B1 A1:2 | A1:2+3 A1:1+3 E2 A2:2+3 G2:2+3 E2 D2:2' },
        bassBridgeSparse: { inst: 'bass', vel: 0.26, play: 'C2:2+16 | B1:2+16' },
        bassBridgeFull: { inst: 'bass', vel: 0.26, play: 'C2:2+4 C2:2+4 E2:2+4 D#2:2+4 | B1:2+4 B1:2+4 D#2:2+4 F#2:2+4' },
        padMain: { inst: 'pad', vel: 0.075, play: '.2 [E3,B3,D4,F#4,G4]:1.8+4 [E3,B3,D4,F#4,G4]:1.8+5 [E3,B3,D4,F#4,G4]:1.8+3 [E3,B3,D4,F#4,G4]:1.8+2 | .2 [A3,C#4,E4,G4,B4]:1.8+4 [A3,C#4,E4,G4,B4]:1.8+5 [A3,C#4,E4,G4,B4]:1.8+3 [A3,C#4,E4,G4,B4]:1.8+2' },
        padVerseA: { inst: 'pad', vel: 0.075, play: '.2 [E3,B3,D4,F#4,G4]:1.8+9 [E3,B3,D4,F#4,G4]:1.8+5 | .2 [A3,C#4,E4,G4,B4]:1.8+9 [A3,C#4,E4,G4,B4]:1.8+5' },
        padBridge: { inst: 'pad', vel: 0.075, play: '.2 [C3,G3,B3,D4,E4]:1.8+4 [C3,G3,B3,D4,E4]:1.8+5 [C3,G3,B3,D4,E4]:1.8+3 [C3,G3,B3,D4,E4]:1.8+2 | .2 [B2,F#3,A3,D#4,F#4]:1.8+4 [B2,F#3,A3,D#4,F#4]:1.8+5 [B2,F#3,A3,D#4,F#4]:1.8+3 [B2,F#3,A3,D#4,F#4]:1.8+2' },
        leadMain: { inst: 'brass', vel: 0.09, gate: 0.92, play: '[E4,G4,B4]:3+11 [G4,B4,D5]:2+5 | [A4,C#5,E5]:3+10 [G4,B4,D5]:2+6' },
        leadFinal: { inst: 'brass', vel: 0.09, gate: 0.92, play: '[E4,G4,B5]:3+11 [G4,B4,D6]:2+5 | [A4,C#5,E6]:3+10 [G4,B4,D6]:2+6' },
        leadVerseA: { inst: 'brass', vel: 0.09, gate: 0.92, play: '.11 [G4,B4,D5]:2+5 | .10 [E4,G4,B4]:2+6' },
        leadBridge: { inst: 'brass', vel: 0.09, gate: 0.92, play: '[E4,G4,B4]:4+16 | [F#4,B4,D#5]:4+16' },
        drumsMain: {
          tracks: [
            { inst: 'kick', vel: 0.48, play: 'x.....x...x.....' },
            { inst: 'snare', vel: 0.31, ghostVel: 0.11, ghostDurSec: 0.12, play: '....x..g....x..g' },
          ],
        },
        hats16: { inst: 'hat', vel: 0.065, accentVel: 0.095, softVel: 0.11, softDurSec: 0.16, play: 'XxxxXxxxXxxxXxox' },
        fillEnd: {
          tracks: [
            { inst: 'snare', vel: 0.24, durSec: 0.14, play: '............x.x.' },
            { inst: 'tom', vel: 0.26, play: '...............x' },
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
