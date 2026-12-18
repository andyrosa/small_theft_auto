(function (rootScope) {
  'use strict';

  rootScope.AudioEngine.registerSong({
    id: 'pixel-hero',
    title: 'Pixel Hero',
    style: '16-Bit Chiptune',
    keyLabel: 'C major',
    synthesisSummary: 'String-score DSP kernel (Compact arrangement): square lead and 16th arpeggios, octave-bouncing triangle bass, crisp chiptune drums',
    metrics: { engineHash: 'b8962171', songHash: '96cc7f8d', integratedLufs: -10.0, maxMomentaryLufs: -8.4, bandPower: [[96, 97, 70], [98, 96, 70], [99, 95, 70], [100, 94, 71], [97, 92, 68], [98, 91, 68], [100, 90, 68], [99, 88, 69], [97, 92, 69], [98, 91, 69], [99, 90, 69], [99, 88, 70], [97, 97, 70], [98, 96, 70], [99, 95, 70], [100, 95, 72], [98, 97, 71], [98, 96, 70], [99, 95, 70], [100, 93, 70], [97, 97, 70], [98, 96, 70], [99, 95, 70], [100, 94, 71], [97, 95, 61], [99, 95, 60], [98, 95, 60], [98, 95, 64], [99, 95, 71], [99, 94, 70], [99, 94, 70], [99, 95, 73], [97, 97, 70], [98, 97, 70], [99, 96, 70], [100, 95, 70], [98, 97, 70], [98, 96, 70], [99, 96, 70], [99, 95, 72]] },
    reverbSend: 0.10,
    delaySend: 0.14,
    instruments: {
      bass: { preset: 'triangle-wave', bus: 'wet' },
      arp: { preset: 'square-wave', bus: 'wet', pan: -0.25 },
      lead: { preset: 'square-wave', pan: 0.3 },
      leadSub: { preset: 'triangle-wave', pan: 0.3 },
      kick: { preset: 'synth-kick' },
      snare: { preset: 'synth-snare' },
      tom: { preset: 'modal-tom', pan: 0.25, busGain: 1.35 },
      hat: { preset: 'closed-hat', pan: 0.15, busGain: 1.11 },
    },
    score: {
      bpm: 144,
      swing: 0,
      jitterSeconds: 0,
      patterns: {
        bassMain: { inst: 'bass', vel: 0.22, notes: 'C3:0.88+1 C4:0.88+1 C3:0.88+1 C4:0.88+1 C3:0.88+1 C4:0.88+1 C3:0.88+1 C4:0.88+1 C3:0.88+1 C4:0.88+1 C3:0.88+1 C4:0.88+1 C3:0.88+1 C4:0.88+1 C3:0.88+1 C4:0.88+1 | B2:0.88+1 B3:0.88+1 B2:0.88+1 B3:0.88+1 B2:0.88+1 B3:0.88+1 B2:0.88+1 B3:0.88+1 B2:0.88+1 B3:0.88+1 B2:0.88+1 B3:0.88+1 B2:0.88+1 B3:0.88+1 B2:0.88+1 B3:0.88+1 | A2:0.88+1 A3:0.88+1 A2:0.88+1 A3:0.88+1 A2:0.88+1 A3:0.88+1 A2:0.88+1 A3:0.88+1 A2:0.88+1 A3:0.88+1 A2:0.88+1 A3:0.88+1 A2:0.88+1 A3:0.88+1 A2:0.88+1 A3:0.88+1 | F2:0.88+1 F3:0.88+1 F2:0.88+1 F3:0.88+1 F2:0.88+1 F3:0.88+1 F2:0.88+1 F3:0.88+1 F2:0.88+1 F3:0.88+1 F2:0.88+1 F3:0.88+1 F2:0.88+1 F3:0.88+1 F2:0.88+1 F3:0.88+1' },
        bassBridge: { inst: 'bass', vel: 0.22, notes: 'A2:0.88+1 A3:0.88+1 A2:0.88+1 A3:0.88+1 A2:0.88+1 A3:0.88+1 A2:0.88+1 A3:0.88+1 A2:0.88+1 A3:0.88+1 A2:0.88+1 A3:0.88+1 A2:0.88+1 A3:0.88+1 A2:0.88+1 A3:0.88+1 | F2:0.88+1 F3:0.88+1 F2:0.88+1 F3:0.88+1 F2:0.88+1 F3:0.88+1 F2:0.88+1 F3:0.88+1 F2:0.88+1 F3:0.88+1 F2:0.88+1 F3:0.88+1 F2:0.88+1 F3:0.88+1 F2:0.88+1 F3:0.88+1 | G2:0.88+1 G3:0.88+1 G2:0.88+1 G3:0.88+1 G2:0.88+1 G3:0.88+1 G2:0.88+1 G3:0.88+1 G2:0.88+1 G3:0.88+1 G2:0.88+1 G3:0.88+1 G2:0.88+1 G3:0.88+1 G2:0.88+1 G3:0.88+1 | G2:0.88+1 G3:0.88+1 G2:0.88+1 G3:0.88+1 G2:0.88+1 G3:0.88+1 G2:0.88+1 G3:0.88+1 G2:0.88+1 G3:0.88+1 G2:0.88+1 G3:0.88+1 G2:0.88+1 G3:0.88+1 G2:0.88+1 G3:0.88+1' },
        arpMain: { inst: 'arp', vel: 0.08, notes: 'C4:0.85+1 E4:0.85+1 G4:0.85+1 C4:0.85+1 E4:0.85+1 G4:0.85+1 C4:0.85+1 E4:0.85+1 G4:0.85+1 C4:0.85+1 E4:0.85+1 G4:0.85+1 C4:0.85+1 E4:0.85+1 G4:0.85+1 C4:0.85+1 | D4:0.85+1 G4:0.85+1 B3:0.85+1 D4:0.85+1 G4:0.85+1 B3:0.85+1 D4:0.85+1 G4:0.85+1 B3:0.85+1 D4:0.85+1 G4:0.85+1 B3:0.85+1 D4:0.85+1 G4:0.85+1 B3:0.85+1 D4:0.85+1 | A3:0.85+1 C4:0.85+1 E4:0.85+1 G4:0.85+1 A3:0.85+1 C4:0.85+1 E4:0.85+1 G4:0.85+1 A3:0.85+1 C4:0.85+1 E4:0.85+1 G4:0.85+1 A3:0.85+1 C4:0.85+1 E4:0.85+1 G4:0.85+1 | F3:0.85+1 A3:0.85+1 C4:0.85+1 F3:0.85+1 A3:0.85+1 C4:0.85+1 F3:0.85+1 A3:0.85+1 C4:0.85+1 F3:0.85+1 A3:0.85+1 C4:0.85+1 F3:0.85+1 A3:0.85+1 C4:0.85+1 F3:0.85+1' },
        arpVerseA: { inst: 'arp', vel: 0.08, notes: 'C4:0.85+2 G4:0.85+2 E4:0.85+2 C4:0.85+2 G4:0.85+2 E4:0.85+2 C4:0.85+2 G4:0.85+2 | D4:0.85+2 B3:0.85+2 G4:0.85+2 D4:0.85+2 B3:0.85+2 G4:0.85+2 D4:0.85+2 B3:0.85+2 | A3:0.85+2 E4:0.85+2 A3:0.85+2 E4:0.85+2 A3:0.85+2 E4:0.85+2 A3:0.85+2 E4:0.85+2 | F3:0.85+2 C4:0.85+2 A3:0.85+2 F3:0.85+2 C4:0.85+2 A3:0.85+2 F3:0.85+2 C4:0.85+2' },
        arpBridge: { inst: 'arp', vel: 0.08, notes: 'A3:0.85+1 C4:0.85+1 E4:0.85+1 A3:0.85+1 C4:0.85+1 E4:0.85+1 A3:0.85+1 C4:0.85+1 E4:0.85+1 A3:0.85+1 C4:0.85+1 E4:0.85+1 A3:0.85+1 C4:0.85+1 E4:0.85+1 A3:0.85+1 | A3:0.85+1 C4:0.85+1 F3:0.85+1 A3:0.85+1 C4:0.85+1 F3:0.85+1 A3:0.85+1 C4:0.85+1 F3:0.85+1 A3:0.85+1 C4:0.85+1 F3:0.85+1 A3:0.85+1 C4:0.85+1 F3:0.85+1 A3:0.85+1 | D4:0.85+1 G3:0.85+1 B3:0.85+1 D4:0.85+1 G3:0.85+1 B3:0.85+1 D4:0.85+1 G3:0.85+1 B3:0.85+1 D4:0.85+1 G3:0.85+1 B3:0.85+1 D4:0.85+1 G3:0.85+1 B3:0.85+1 D4:0.85+1 | G3:0.85+1 B3:0.85+1 D4:0.85+1 G3:0.85+1 B3:0.85+1 D4:0.85+1 G3:0.85+1 B3:0.85+1 D4:0.85+1 G3:0.85+1 B3:0.85+1 D4:0.85+1 G3:0.85+1 B3:0.85+1 D4:0.85+1 G3:0.85+1' },
        leadMain: { inst: 'lead', vel: 0.15, gate: 0.92, notes: 'C5:2 E5:2 G5:3 E5 C6:4 B5:4 | G5:2 D5:2 G5:4 B5:4 G5:4 | E5:2 G5:2 A5:4 C6:4 B5:4 | A5:4 G5:4 F5:4 G5:4' },
        leadFinalSub: { inst: 'leadSub', vel: 0.07, gate: 0.92, notes: 'C4:2 E4:2 G4:3 E4 C5:4 B4:4 | G4:2 D4:2 G4:4 B4:4 G4:4 | E4:2 G4:2 A4:4 C5:4 B4:4 | A4:4 G4:4 F4:4 G4:4' },
        leadVerseA: { inst: 'lead', vel: 0.15, gate: 0.92, notes: 'E5:4+8 G5:4+8 | D5:4+8 G5:4+8 | C5:4+8 E5:4+8 | F5:4+8 G5:4+8' },
        leadBridge: { inst: 'lead', vel: 0.15, gate: 0.92, notes: 'A5:4 C6:4 E6:4 C6:4 | A5:4 F5:4 A5:4 C6:4 | B5:4 G5:4 D6:4 B5:4 | D6:4 E6:4 G6:8' },
        drumsMain: {
          tracks: [
            { inst: 'kick', vel: 0.48, grid: 'x.....x.x.......' },
            { inst: 'snare', vel: 0.31, grid: '....x.......x...' },
          ],
        },
        hatsOff: { inst: 'hat', vel: 0.065, grid: '.x.x.x.x.x.x.x.x' },
        fillEnd: {
          tracks: [
            { inst: 'snare', vel: 0.24, durSec: 0.14, grid: '............x.x.' },
            { inst: 'tom', vel: 0.26, grid: '...............x' },
          ],
        },
      },
      sections: [
        { name: 'hookIntro', bars: 4, tracks: ['bassMain', 'arpMain', 'leadMain', 'drumsMain', 'hatsOff', { pattern: 'fillEnd', fromBar: 3, toBar: 4 }] },
        { name: 'verseA', bars: 8, tracks: ['bassMain', 'arpVerseA', 'leadVerseA', 'drumsMain', 'hatsOff', { pattern: 'fillEnd', fromBar: 7, toBar: 8 }] },
        { name: 'verseB', bars: 4, tracks: ['bassMain', 'arpMain', 'leadMain', 'drumsMain', 'hatsOff', { pattern: 'fillEnd', fromBar: 3, toBar: 4 }] },
        { name: 'chorusA', bars: 8, tracks: ['bassMain', 'arpMain', 'leadMain', 'drumsMain', 'hatsOff', { pattern: 'fillEnd', fromBar: 7, toBar: 8 }] },
        { name: 'bridge', bars: 8, tracks: ['bassBridge', 'arpBridge', 'leadBridge', { pattern: 'drumsMain', fromBar: 4, toBar: 8 }, 'hatsOff', { pattern: 'fillEnd', fromBar: 7, toBar: 8 }] },
        { name: 'chorusFinal', bars: 8, tracks: ['bassMain', 'arpMain', 'leadMain', 'leadFinalSub', 'drumsMain', 'hatsOff', { pattern: 'fillEnd', fromBar: 7, toBar: 8 }] },
      ],
    },
  });
}(typeof window !== 'undefined' ? window : globalThis));
