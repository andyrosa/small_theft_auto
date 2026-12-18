(function (rootScope) {
  'use strict';

  rootScope.AudioEngine.registerSong({
    id: 'gravel-road-two-step',
    title: 'Gravel Road Two-Step',
    style: 'Classic Country / Honky-Tonk',
    keyLabel: 'G major',
    synthesisSummary: 'Warm acoustic body-filtered Karplus-Strong country mix: upright bass, dreadnought guitar, mellowed banjo roll, pedal steel, warm twang lead, brushed snare',
    metrics: { engineHash: 'b8962171', songHash: '106dbbb3', integratedLufs: -11.9, maxMomentaryLufs: -9.1, bandPower: [[94, 95, 69], [93, 97, 69], [98, 98, 68], [97, 96, 71], [97, 95, 68], [93, 97, 68], [96, 98, 68], [97, 95, 70], [96, 97, 69], [92, 97, 69], [98, 99, 69], [96, 97, 71], [95, 97, 69], [93, 98, 69], [97, 99, 69], [97, 98, 69], [96, 97, 69], [93, 97, 70], [97, 99, 68], [96, 97, 71], [94, 99, 48], [84, 99, 51], [96, 100, 68], [96, 99, 70], [95, 98, 70], [92, 98, 70], [98, 99, 69], [96, 98, 70], [95, 98, 69], [92, 98, 69], [97, 99, 69], [97, 98, 71]] },
    reverbSend: 0.22,
    delaySend: 0.16,
    instruments: {
      walkBass: { preset: 'plucked-bass', busGain: 0.707 },
      guitar: { preset: 'folk-guitar', pan: -0.28, busGain: 0.93 },
      banjo: { preset: 'banjo', pan: 0.38 },
      steel: { preset: 'pedal-steel', pan: -0.32 },
      twang: { preset: 'bright-pluck', bus: 'delay', pan: 0.22, busGain: 1.08 },
      twangSub: { preset: 'bright-pluck', pan: -0.18, busGain: 1.09 },
      kick: { preset: 'modal-kick', busGain: 1.13 },
      snare: { preset: 'modal-snare', busGain: 1.3 },
      rim: { preset: 'rim-click', bus: 'delay', pan: -0.2, busGain: 1.26 },
      brush: { preset: 'shaker', pan: 0.14, busGain: 1.07 },
      tom: { preset: 'modal-tom', pan: 0.25, busGain: 1.35 },
    },
    score: {
      bpm: 112,
      swing: 0.09,
      jitterSeconds: 0,
      patterns: {
        bassMain: { inst: 'walkBass', vel: 0.36, notes: 'G2:3.6+8 D2:3.2+4 G2:1.8+2 B2:1.8+2 | C3:3.6+8 G2:3.2+4 B2:1.8+2 A2:1.8+2 | G2:3.6+8 B2:3.2+4 C3:1.8+2 C#3:1.8+2 | D3:3.6+8 A2:3.2+4 D2:1.8+2 F#2:1.8+2' },
        bassBridgeSparse: { inst: 'walkBass', vel: 0.36, notes: 'E2:3.6+8 B2:3.2+8 | C3:3.6+8 G2:3.2+8 | G2:3.6+8 D2:3.2+8 | D3:3.6+8 A2:3.2+8' },
        bassBridgeFull: { inst: 'walkBass', vel: 0.36, notes: 'E2:3.6+8 B2:3.2+4 A2:1.8+2 B2:1.8+2 | C3:3.6+8 G2:3.2+4 B2:1.8+2 A2:1.8+2 | G2:3.6+8 D2:3.2+4 B2:1.8+2 C#3:1.8+2 | D3:3.6+8 A2:3.2+4 D2:1.8+2 F#2:1.8+2' },
        strumFull: { inst: 'guitar', strum: 0.011, notes: '[G3,B3,D4,G4,B4]:2.1+4@0.081 [G3,B3,D4,G4,B4]:2.1+2@0.116 [B4,G4,D4,B3,G3]:2.1+2@0.064 [G3,B3,D4,G4,B4]:2.1+2@0.075 [B4,G4,D4,B3,G3]:2.1+2@0.058 [G3,B3,D4,G4,B4]:2.1+2@0.116 [B4,G4,D4,B3,G3]:2.1+2@0.07 | [C3,G3,C4,E4,G4]:2.1+4@0.081 [C3,G3,C4,E4,G4]:2.1+2@0.116 [G4,E4,C4,G3,C3]:2.1+2@0.064 [C3,G3,C4,E4,G4]:2.1+2@0.075 [G4,E4,C4,G3,C3]:2.1+2@0.058 [C3,G3,C4,E4,G4]:2.1+2@0.116 [G4,E4,C4,G3,C3]:2.1+2@0.07 | [G3,B3,D4,G4,B4]:2.1+4@0.081 [G3,B3,D4,G4,B4]:2.1+2@0.116 [B4,G4,D4,B3,G3]:2.1+2@0.064 [G3,B3,D4,G4,B4]:2.1+2@0.075 [B4,G4,D4,B3,G3]:2.1+2@0.058 [G3,B3,D4,G4,B4]:2.1+2@0.116 [B4,G4,D4,B3,G3]:2.1+2@0.07 | [D3,A3,D4,F#4,A4]:2.1+4@0.081 [D3,A3,D4,F#4,A4]:2.1+2@0.116 [A4,F#4,D4,A3,D3]:2.1+2@0.064 [D3,A3,D4,F#4,A4]:2.1+2@0.075 [A4,F#4,D4,A3,D3]:2.1+2@0.058 [D3,A3,D4,F#4,A4]:2.1+2@0.116 [A4,F#4,D4,A3,D3]:2.1+2@0.07' },
        strumVerseA: { inst: 'guitar', strum: 0.011, notes: '[G3,B3,D4,G4,B4]:2.1+4@0.081 [G3,B3,D4,G4,B4]:2.1+4@0.116 [G3,B3,D4,G4,B4]:2.1+4@0.075 [G3,B3,D4,G4,B4]:2.1+2@0.116 [B4,G4,D4,B3,G3]:2.1+2@0.07 | [C3,G3,C4,E4,G4]:2.1+4@0.081 [C3,G3,C4,E4,G4]:2.1+4@0.116 [C3,G3,C4,E4,G4]:2.1+4@0.075 [C3,G3,C4,E4,G4]:2.1+2@0.116 [G4,E4,C4,G3,C3]:2.1+2@0.07 | [G3,B3,D4,G4,B4]:2.1+4@0.081 [G3,B3,D4,G4,B4]:2.1+4@0.116 [G3,B3,D4,G4,B4]:2.1+4@0.075 [G3,B3,D4,G4,B4]:2.1+2@0.116 [B4,G4,D4,B3,G3]:2.1+2@0.07 | [D3,A3,D4,F#4,A4]:2.1+4@0.081 [D3,A3,D4,F#4,A4]:2.1+4@0.116 [D3,A3,D4,F#4,A4]:2.1+4@0.075 [D3,A3,D4,F#4,A4]:2.1+2@0.116 [A4,F#4,D4,A3,D3]:2.1+2@0.07' },
        strumBridgeSparse: { inst: 'guitar', strum: 0.011, notes: '[E3,B3,D4,G4,B4]:2.1+4@0.081 [E3,B3,D4,G4,B4]:2.1+4@0.116 [E3,B3,D4,G4,B4]:2.1+4@0.075 [E3,B3,D4,G4,B4]:2.1+4@0.116 | [C3,G3,C4,E4,G4]:2.1+4@0.081 [C3,G3,C4,E4,G4]:2.1+4@0.116 [C3,G3,C4,E4,G4]:2.1+4@0.075 [C3,G3,C4,E4,G4]:2.1+4@0.116 | [G3,B3,D4,G4,B4]:2.1+4@0.081 [G3,B3,D4,G4,B4]:2.1+4@0.116 [G3,B3,D4,G4,B4]:2.1+4@0.075 [G3,B3,D4,G4,B4]:2.1+4@0.116 | [D3,A3,C4,F#4,A4]:2.1+4@0.081 [D3,A3,C4,F#4,A4]:2.1+4@0.116 [D3,A3,C4,F#4,A4]:2.1+4@0.075 [D3,A3,C4,F#4,A4]:2.1+4@0.116' },
        strumBridgeFull: { inst: 'guitar', strum: 0.011, notes: '[E3,B3,D4,G4,B4]:2.1+4@0.081 [E3,B3,D4,G4,B4]:2.1+2@0.116 [B4,G4,D4,B3,E3]:2.1+2@0.064 [E3,B3,D4,G4,B4]:2.1+2@0.075 [B4,G4,D4,B3,E3]:2.1+2@0.058 [E3,B3,D4,G4,B4]:2.1+2@0.116 [B4,G4,D4,B3,E3]:2.1+2@0.07 | [C3,G3,C4,E4,G4]:2.1+4@0.081 [C3,G3,C4,E4,G4]:2.1+2@0.116 [G4,E4,C4,G3,C3]:2.1+2@0.064 [C3,G3,C4,E4,G4]:2.1+2@0.075 [G4,E4,C4,G3,C3]:2.1+2@0.058 [C3,G3,C4,E4,G4]:2.1+2@0.116 [G4,E4,C4,G3,C3]:2.1+2@0.07 | [G3,B3,D4,G4,B4]:2.1+4@0.081 [G3,B3,D4,G4,B4]:2.1+2@0.116 [B4,G4,D4,B3,G3]:2.1+2@0.064 [G3,B3,D4,G4,B4]:2.1+2@0.075 [B4,G4,D4,B3,G3]:2.1+2@0.058 [G3,B3,D4,G4,B4]:2.1+2@0.116 [B4,G4,D4,B3,G3]:2.1+2@0.07 | [D3,A3,C4,F#4,A4]:2.1+4@0.081 [D3,A3,C4,F#4,A4]:2.1+2@0.116 [A4,F#4,C4,A3,D3]:2.1+2@0.064 [D3,A3,C4,F#4,A4]:2.1+2@0.075 [A4,F#4,C4,A3,D3]:2.1+2@0.058 [D3,A3,C4,F#4,A4]:2.1+2@0.116 [A4,F#4,C4,A3,D3]:2.1+2@0.07' },
        banjoChorus: { inst: 'banjo', vel: 0.085, notes: 'G4:1.4+1 D5:1.4+1 B5:1.4+1 G5:1.4+1 D5:1.4+1 B5:1.4+1 B4:1.4+1 D5:1.4+1 G4:1.4+1 D5:1.4+1 B5:1.4+1 G5:1.4+1 D5:1.4+1 B5:1.4+1 B4:1.4+1 D5:1.4+1 | C4:1.4+1 C5:1.4+1 G5:1.4+1 E5:1.4+1 C5:1.4+1 G5:1.4+1 G4:1.4+1 C5:1.4+1 C4:1.4+1 C5:1.4+1 G5:1.4+1 E5:1.4+1 C5:1.4+1 G5:1.4+1 G4:1.4+1 C5:1.4+1 | G4:1.4+1 D5:1.4+1 B5:1.4+1 G5:1.4+1 D5:1.4+1 B5:1.4+1 B4:1.4+1 D5:1.4+1 G4:1.4+1 D5:1.4+1 B5:1.4+1 G5:1.4+1 D5:1.4+1 B5:1.4+1 B4:1.4+1 D5:1.4+1 | D4:1.4+1 D5:1.4+1 A5:1.4+1 F#5:1.4+1 D5:1.4+1 A5:1.4+1 A4:1.4+1 D5:1.4+1 D4:1.4+1 D5:1.4+1 A5:1.4+1 F#5:1.4+1 D5:1.4+1 A5:1.4+1 A4:1.4+1 D5:1.4+1' },
        banjoHalf: { inst: 'banjo', vel: 0.06, notes: 'G4:1.4+2 B5:1.4+2 D5:1.4+2 B4:1.4+2 G4:1.4+2 B5:1.4+2 D5:1.4+2 B4:1.4+2 | C4:1.4+2 G5:1.4+2 C5:1.4+2 G4:1.4+2 C4:1.4+2 G5:1.4+2 C5:1.4+2 G4:1.4+2 | G4:1.4+2 B5:1.4+2 D5:1.4+2 B4:1.4+2 G4:1.4+2 B5:1.4+2 D5:1.4+2 B4:1.4+2 | D4:1.4+2 A5:1.4+2 D5:1.4+2 A4:1.4+2 D4:1.4+2 A5:1.4+2 D5:1.4+2 A4:1.4+2' },
        steelMain: { inst: 'steel', vel: 0.095, notes: '.10 A4>B4~0.26:6 | .10 D4>E4~0.26:6 | .10 A4>B4~0.26:6 | .8 E4>F#4~0.3:8' },
        steelBridge: { inst: 'steel', vel: 0.13, notes: 'D5>E5~0.34:10 B4>D5~0.24:6 | D5>E5~0.34:10 E5>G5~0.28:6 | A5>B5~0.36:10 G5>A5~0.26:6 | E5>F#5~0.38:12+16' },
        leadMain: { inst: 'twang', vel: 0.24, gate: 0.92, notes: 'D5:2 E5:2 G5:3 E5 D5:2 B4:3 D5:3 | E5:3 G5:3 A5:4 G5:2 E5:4 | G5:2 A5:2 B5:4 A5:2 G5:2 E5:2 D5:2 | F#5:3 E5:3 D5:2 C5:2 B4:2 A4:2 G4:2' },
        leadFinalSub: { inst: 'twangSub', vel: 0.14, gate: 0.92, notes: 'D4:2 E4:2 G4:3 E4 D4:2 B3:3 D4:3 | E4:3 G4:3 A4:4 G4:2 E4:4 | G4:2 A4:2 B4:4 A4:2 G4:2 E4:2 D4:2 | F#4:3 E4:3 D4:2 C4:2 B3:2 A3:2 G3:2' },
        leadVerseA: { inst: 'twang', vel: 0.24, gate: 0.92, notes: 'B4:3+4 D5:3+4 B4:2+8 | E5:3+4 C5:3+12 | D5:3+4 G5:4+12 | F#5:3+4 D5:4+12' },
        leadBridge: { inst: 'twang', vel: 0.24, gate: 0.92, notes: '.12 G5:3+4 | .12 E5:3+4 | .12 D5:3+4 | .12 F#5:4' },
        drumsMain: {
          tracks: [
            { inst: 'kick', vel: 0.48, grid: 'x.......x.......' },
            { inst: 'snare', vel: 0.31, grid: '....x.......x...' },
            { inst: 'rim', note: 'G#5', vel: 0.2, grid: '....x.......x...' },
          ],
        },
        brushes: { inst: 'brush', vel: 0.075, accentVel: 0.16, accentDurSec: 0.1, grid: 'x.xxX.x.x.xxX.x.' },
        fillEnd: {
          tracks: [
            { inst: 'snare', vel: 0.24, durSec: 0.14, grid: '............x.x.' },
            { inst: 'tom', vel: 0.26, grid: '...............x' },
          ],
        },
      },
      sections: [
        { name: 'hookIntro', bars: 4, tracks: ['bassMain', 'strumFull', 'banjoHalf', 'leadMain', 'drumsMain', 'brushes', { pattern: 'fillEnd', fromBar: 3, toBar: 4 }] },
        { name: 'verseA', bars: 4, tracks: ['bassMain', 'strumVerseA', 'steelMain', 'leadVerseA', 'drumsMain', 'brushes', { pattern: 'fillEnd', fromBar: 3, toBar: 4 }] },
        { name: 'verseB', bars: 4, tracks: ['bassMain', 'strumFull', 'banjoHalf', 'steelMain', 'leadMain', 'drumsMain', 'brushes', { pattern: 'fillEnd', fromBar: 3, toBar: 4 }] },
        { name: 'chorusA', bars: 8, tracks: ['bassMain', 'strumFull', 'banjoChorus', 'steelMain', 'leadMain', 'drumsMain', 'brushes', { pattern: 'fillEnd', fromBar: 7, toBar: 8 }] },
        { name: 'bridge', bars: 4, tracks: [{ pattern: 'bassBridgeSparse', fromBar: 0, toBar: 2 }, { pattern: 'bassBridgeFull', fromBar: 2, toBar: 4 }, { pattern: 'strumBridgeSparse', fromBar: 0, toBar: 2 }, { pattern: 'strumBridgeFull', fromBar: 2, toBar: 4 }, 'steelBridge', 'leadBridge', { pattern: 'drumsMain', fromBar: 2, toBar: 4 }, 'brushes', { pattern: 'fillEnd', fromBar: 3, toBar: 4 }] },
        { name: 'chorusFinal', bars: 8, tracks: ['bassMain', 'strumFull', 'banjoChorus', 'steelMain', 'leadMain', 'leadFinalSub', 'drumsMain', 'brushes', { pattern: 'fillEnd', fromBar: 7, toBar: 8 }] },
      ],
    },
  });
}(typeof window !== 'undefined' ? window : globalThis));
