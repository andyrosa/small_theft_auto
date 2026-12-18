(function (rootScope) {
  'use strict';

  rootScope.AudioEngine.registerSong({
    id: 'velvet-groove',
    title: 'Velvet Groove',
    style: '70s Funk',
    keyLabel: 'E Dorian',
    synthesisSummary: 'String-score DSP kernel (Compact arrangement): slap electric bass, electric guitar stabs, brass hits, tight 16th hats',
    metrics: { engineHash: 'faf9387f', songHash: '8074325e', integratedLufs: -11.3, maxMomentaryLufs: -9.3, bandPower: [[99, 82, 56], [97, 83, 56], [100, 82, 56], [97, 84, 59], [100, 78, 56], [97, 77, 55], [100, 77, 56], [97, 77, 58], [100, 83, 56], [97, 83, 57], [99, 83, 56], [97, 84, 58], [100, 83, 56], [97, 85, 56], [100, 83, 56], [97, 83, 56], [100, 83, 56], [97, 84, 56], [100, 82, 56], [97, 83, 57], [83, 82, 35], [84, 82, 36], [95, 84, 55], [95, 82, 58], [100, 82, 56], [97, 84, 57], [100, 83, 56], [97, 84, 56], [99, 83, 56], [97, 84, 55], [100, 83, 55], [97, 84, 59]] },
    reverbSend: 0.16,
    delaySend: 0.12,
    instruments: {
      bass: { preset: 'electric-bass-slap', busGain: 1.36 },
      guitar: { preset: 'electric-rhythm', pan: -0.25, busGain: 0.758 },
      brass: { preset: 'fm-horn', pan: 0.3, busGain: 0.771 },
      kick: { preset: 'modal-kick', busGain: 1.13 },
      snare: { preset: 'modal-snare', busGain: 1.38 },
      tom: { preset: 'modal-tom', pan: 0.25, busGain: 1.35 },
      hat: { preset: 'modal-hat', bus: 'dry', pan: 0.15, busGain: 0.2 },
    },
    score: {
      bpm: 108,
      swing: 0.06,
      jitterSeconds: 0,
      patterns: {
        bassMain: { inst: 'bass', vel: 0.52, play: 'E1:2+3 E1:1+3 B1 E2:2+3 D2:2+3 B1 A1:2 | A1:2+3 A1:1+3 E2 A2:2+3 G2:2+3 E2 D2:2' },
        bassBridgeSparse: { inst: 'bass', vel: 0.52, play: 'C2:2+16 | B1:2+16' },
        bassBridgeFull: { inst: 'bass', vel: 0.52, play: 'C2:2+4 C2:2+4 E2:2+4 D#2:2+4 | B1:2+4 B1:2+4 D#2:2+4 F#2:2+4' },
        guitarMain: { inst: 'guitar', vel: 0.15, play: '.2 [E3,B3,D4,F#4,G4]:1.8+4 [E3,B3,D4,F#4,G4]:1.8+5 [E3,B3,D4,F#4,G4]:1.8+3 [E3,B3,D4,F#4,G4]:1.8+2 | .2 [A3,C#4,E4,G4,B4]:1.8+4 [A3,C#4,E4,G4,B4]:1.8+5 [A3,C#4,E4,G4,B4]:1.8+3 [A3,C#4,E4,G4,B4]:1.8+2' },
        guitarVerseA: { inst: 'guitar', vel: 0.15, play: '.2 [E3,B3,D4,F#4,G4]:1.8+9 [E3,B3,D4,F#4,G4]:1.8+5 | .2 [A3,C#4,E4,G4,B4]:1.8+9 [A3,C#4,E4,G4,B4]:1.8+5' },
        guitarBridge: { inst: 'guitar', vel: 0.15, play: '.2 [C3,G3,B3,D4,E4]:1.8+4 [C3,G3,B3,D4,E4]:1.8+5 [C3,G3,B3,D4,E4]:1.8+3 [C3,G3,B3,D4,E4]:1.8+2 | .2 [B2,F#3,A3,D#4,F#4]:1.8+4 [B2,F#3,A3,D#4,F#4]:1.8+5 [B2,F#3,A3,D#4,F#4]:1.8+3 [B2,F#3,A3,D#4,F#4]:1.8+2' },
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
        hats16: { inst: 'hat', vel: 0.13, accentVel: 0.19, softVel: 0.22, softDurSec: 0.16, play: 'XxxxXxxxXxxxXxox' },
        fillEnd: {
          tracks: [
            { inst: 'snare', vel: 0.24, durSec: 0.14, play: '............x.x.' },
            { inst: 'tom', vel: 0.26, play: '...............x' },
          ],
        },
      },
      sections: [
        { name: 'hookIntro', bars: 4, tracks: ['bassMain', 'guitarMain', 'leadMain', 'drumsMain', 'hats16', { pattern: 'fillEnd', fromBar: 3, toBar: 4 }] },
        { name: 'verseA', bars: 4, tracks: ['bassMain', 'guitarVerseA', 'leadVerseA', 'drumsMain', 'hats16', { pattern: 'fillEnd', fromBar: 3, toBar: 4 }] },
        { name: 'verseB', bars: 4, tracks: ['bassMain', 'guitarMain', 'leadMain', 'drumsMain', 'hats16', { pattern: 'fillEnd', fromBar: 3, toBar: 4 }] },
        { name: 'chorusA', bars: 8, tracks: ['bassMain', 'guitarMain', 'leadMain', 'drumsMain', 'hats16', { pattern: 'fillEnd', fromBar: 7, toBar: 8 }] },
        { name: 'bridge', bars: 4, tracks: [{ pattern: 'bassBridgeSparse', fromBar: 0, toBar: 2 }, { pattern: 'bassBridgeFull', fromBar: 2, toBar: 4 }, 'guitarBridge', 'leadBridge', { pattern: 'drumsMain', fromBar: 2, toBar: 4 }, 'hats16', { pattern: 'fillEnd', fromBar: 3, toBar: 4 }] },
        { name: 'chorusFinal', bars: 8, tracks: ['bassMain', 'guitarMain', 'leadFinal', 'drumsMain', 'hats16', { pattern: 'fillEnd', fromBar: 7, toBar: 8 }] },
      ],
    },
  });
}(typeof window !== 'undefined' ? window : globalThis));
