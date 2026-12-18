(function (rootScope) {
  'use strict';

  rootScope.AudioEngine.registerSong({
    id: 'gravel-road-two-step',
    title: 'Gravel Road Two-Step',
    style: 'Classic Country / Honky-Tonk',
    keyLabel: 'G major',
    synthesisSummary: 'Country mix: electric bass, acoustic guitar, mellowed banjo roll, pedal steel, clean electric lead, brushed snare',
    metrics: { engineHash: 'faf9387f', songHash: 'c54396cb', integratedLufs: -11.9, maxMomentaryLufs: -9.1, bandPower: [[99, 86, 65], [98, 86, 65], [98, 87, 64], [99, 87, 66], [100, 85, 63], [98, 86, 64], [97, 86, 64], [99, 86, 65], [100, 89, 64], [98, 89, 64], [98, 89, 65], [99, 88, 66], [99, 90, 65], [98, 90, 65], [98, 89, 65], [99, 90, 65], [100, 90, 65], [98, 89, 65], [97, 90, 65], [98, 90, 65], [93, 90, 57], [92, 92, 58], [99, 91, 64], [99, 87, 65], [99, 90, 65], [98, 91, 66], [97, 90, 65], [99, 90, 65], [100, 90, 65], [98, 90, 65], [97, 91, 65], [99, 91, 66]] },
    reverbSend: 0.22,
    delaySend: 0.16,
    instruments: {
      walkBass: { preset: 'electric-bass', busGain: 1.92 },
      guitar: { preset: 'acoustic-guitar', pan: -0.28, busGain: 3.33 },
      banjo: { preset: 'banjo', pan: 0.38, busGain: 2.13 },
      steel: { preset: 'pedal-steel', pan: -0.32, busGain: 0.835 },
      twang: { preset: 'electric-lead-direct', pan: 0.22, busGain: 0.537 },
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
        bassMain: { inst: 'walkBass', vel: 0.36, play: 'G2:3.6+8 D2:3.2+4 G2:1.8+2 B2:1.8+2 | C3:3.6+8 G2:3.2+4 B2:1.8+2 A2:1.8+2 | G2:3.6+8 B2:3.2+4 C3:1.8+2 C#3:1.8+2 | D3:3.6+8 A2:3.2+4 D2:1.8+2 F#2:1.8+2' },
        bassBridgeSparse: { inst: 'walkBass', vel: 0.36, play: 'E2:3.6+8 B2:3.2+8 | C3:3.6+8 G2:3.2+8 | G2:3.6+8 D2:3.2+8 | D3:3.6+8 A2:3.2+8' },
        bassBridgeFull: { inst: 'walkBass', vel: 0.36, play: 'E2:3.6+8 B2:3.2+4 A2:1.8+2 B2:1.8+2 | C3:3.6+8 G2:3.2+4 B2:1.8+2 A2:1.8+2 | G2:3.6+8 D2:3.2+4 B2:1.8+2 C#3:1.8+2 | D3:3.6+8 A2:3.2+4 D2:1.8+2 F#2:1.8+2' },
        strumFull: { inst: 'guitar', strum: 0.011, play: '[G3,B3,D4,G4,B4]:2.1+4@0.24 [G3,B3,D4,G4,B4]:2.1+2@0.35 [B4,G4,D4,B3,G3]:2.1+2@0.19 [G3,B3,D4,G4,B4]:2.1+2@0.22 [B4,G4,D4,B3,G3]:2.1+2@0.17 [G3,B3,D4,G4,B4]:2.1+2@0.35 [B4,G4,D4,B3,G3]:2.1+2@0.21 | [C3,G3,C4,E4,G4]:2.1+4@0.24 [C3,G3,C4,E4,G4]:2.1+2@0.35 [G4,E4,C4,G3,C3]:2.1+2@0.19 [C3,G3,C4,E4,G4]:2.1+2@0.22 [G4,E4,C4,G3,C3]:2.1+2@0.17 [C3,G3,C4,E4,G4]:2.1+2@0.35 [G4,E4,C4,G3,C3]:2.1+2@0.21 | [G3,B3,D4,G4,B4]:2.1+4@0.24 [G3,B3,D4,G4,B4]:2.1+2@0.35 [B4,G4,D4,B3,G3]:2.1+2@0.19 [G3,B3,D4,G4,B4]:2.1+2@0.22 [B4,G4,D4,B3,G3]:2.1+2@0.17 [G3,B3,D4,G4,B4]:2.1+2@0.35 [B4,G4,D4,B3,G3]:2.1+2@0.21 | [D3,A3,D4,F#4,A4]:2.1+4@0.24 [D3,A3,D4,F#4,A4]:2.1+2@0.35 [A4,F#4,D4,A3,D3]:2.1+2@0.19 [D3,A3,D4,F#4,A4]:2.1+2@0.22 [A4,F#4,D4,A3,D3]:2.1+2@0.17 [D3,A3,D4,F#4,A4]:2.1+2@0.35 [A4,F#4,D4,A3,D3]:2.1+2@0.21' },
        strumVerseA: { inst: 'guitar', strum: 0.011, play: '[G3,B3,D4,G4,B4]:2.1+4@0.24 [G3,B3,D4,G4,B4]:2.1+4@0.35 [G3,B3,D4,G4,B4]:2.1+4@0.22 [G3,B3,D4,G4,B4]:2.1+2@0.35 [B4,G4,D4,B3,G3]:2.1+2@0.21 | [C3,G3,C4,E4,G4]:2.1+4@0.24 [C3,G3,C4,E4,G4]:2.1+4@0.35 [C3,G3,C4,E4,G4]:2.1+4@0.22 [C3,G3,C4,E4,G4]:2.1+2@0.35 [G4,E4,C4,G3,C3]:2.1+2@0.21 | [G3,B3,D4,G4,B4]:2.1+4@0.24 [G3,B3,D4,G4,B4]:2.1+4@0.35 [G3,B3,D4,G4,B4]:2.1+4@0.22 [G3,B3,D4,G4,B4]:2.1+2@0.35 [B4,G4,D4,B3,G3]:2.1+2@0.21 | [D3,A3,D4,F#4,A4]:2.1+4@0.24 [D3,A3,D4,F#4,A4]:2.1+4@0.35 [D3,A3,D4,F#4,A4]:2.1+4@0.22 [D3,A3,D4,F#4,A4]:2.1+2@0.35 [A4,F#4,D4,A3,D3]:2.1+2@0.21' },
        strumBridgeSparse: { inst: 'guitar', strum: 0.011, play: '[E3,B3,D4,G4,B4]:2.1+4@0.24 [E3,B3,D4,G4,B4]:2.1+4@0.35 [E3,B3,D4,G4,B4]:2.1+4@0.22 [E3,B3,D4,G4,B4]:2.1+4@0.35 | [C3,G3,C4,E4,G4]:2.1+4@0.24 [C3,G3,C4,E4,G4]:2.1+4@0.35 [C3,G3,C4,E4,G4]:2.1+4@0.22 [C3,G3,C4,E4,G4]:2.1+4@0.35 | [G3,B3,D4,G4,B4]:2.1+4@0.24 [G3,B3,D4,G4,B4]:2.1+4@0.35 [G3,B3,D4,G4,B4]:2.1+4@0.22 [G3,B3,D4,G4,B4]:2.1+4@0.35 | [D3,A3,C4,F#4,A4]:2.1+4@0.24 [D3,A3,C4,F#4,A4]:2.1+4@0.35 [D3,A3,C4,F#4,A4]:2.1+4@0.22 [D3,A3,C4,F#4,A4]:2.1+4@0.35' },
        strumBridgeFull: { inst: 'guitar', strum: 0.011, play: '[E3,B3,D4,G4,B4]:2.1+4@0.24 [E3,B3,D4,G4,B4]:2.1+2@0.35 [B4,G4,D4,B3,E3]:2.1+2@0.19 [E3,B3,D4,G4,B4]:2.1+2@0.22 [B4,G4,D4,B3,E3]:2.1+2@0.17 [E3,B3,D4,G4,B4]:2.1+2@0.35 [B4,G4,D4,B3,E3]:2.1+2@0.21 | [C3,G3,C4,E4,G4]:2.1+4@0.24 [C3,G3,C4,E4,G4]:2.1+2@0.35 [G4,E4,C4,G3,C3]:2.1+2@0.19 [C3,G3,C4,E4,G4]:2.1+2@0.22 [G4,E4,C4,G3,C3]:2.1+2@0.17 [C3,G3,C4,E4,G4]:2.1+2@0.35 [G4,E4,C4,G3,C3]:2.1+2@0.21 | [G3,B3,D4,G4,B4]:2.1+4@0.24 [G3,B3,D4,G4,B4]:2.1+2@0.35 [B4,G4,D4,B3,G3]:2.1+2@0.19 [G3,B3,D4,G4,B4]:2.1+2@0.22 [B4,G4,D4,B3,G3]:2.1+2@0.17 [G3,B3,D4,G4,B4]:2.1+2@0.35 [B4,G4,D4,B3,G3]:2.1+2@0.21 | [D3,A3,C4,F#4,A4]:2.1+4@0.24 [D3,A3,C4,F#4,A4]:2.1+2@0.35 [A4,F#4,C4,A3,D3]:2.1+2@0.19 [D3,A3,C4,F#4,A4]:2.1+2@0.22 [A4,F#4,C4,A3,D3]:2.1+2@0.17 [D3,A3,C4,F#4,A4]:2.1+2@0.35 [A4,F#4,C4,A3,D3]:2.1+2@0.21' },
        banjoChorus: { inst: 'banjo', vel: 0.26, play: 'G4:1.4+1 D5:1.4+1 B5:1.4+1 G5:1.4+1 D5:1.4+1 B5:1.4+1 B4:1.4+1 D5:1.4+1 G4:1.4+1 D5:1.4+1 B5:1.4+1 G5:1.4+1 D5:1.4+1 B5:1.4+1 B4:1.4+1 D5:1.4+1 | C4:1.4+1 C5:1.4+1 G5:1.4+1 E5:1.4+1 C5:1.4+1 G5:1.4+1 G4:1.4+1 C5:1.4+1 C4:1.4+1 C5:1.4+1 G5:1.4+1 E5:1.4+1 C5:1.4+1 G5:1.4+1 G4:1.4+1 C5:1.4+1 | G4:1.4+1 D5:1.4+1 B5:1.4+1 G5:1.4+1 D5:1.4+1 B5:1.4+1 B4:1.4+1 D5:1.4+1 G4:1.4+1 D5:1.4+1 B5:1.4+1 G5:1.4+1 D5:1.4+1 B5:1.4+1 B4:1.4+1 D5:1.4+1 | D4:1.4+1 D5:1.4+1 A5:1.4+1 F#5:1.4+1 D5:1.4+1 A5:1.4+1 A4:1.4+1 D5:1.4+1 D4:1.4+1 D5:1.4+1 A5:1.4+1 F#5:1.4+1 D5:1.4+1 A5:1.4+1 A4:1.4+1 D5:1.4+1' },
        banjoHalf: { inst: 'banjo', vel: 0.18, play: 'G4:1.4+2 B5:1.4+2 D5:1.4+2 B4:1.4+2 G4:1.4+2 B5:1.4+2 D5:1.4+2 B4:1.4+2 | C4:1.4+2 G5:1.4+2 C5:1.4+2 G4:1.4+2 C4:1.4+2 G5:1.4+2 C5:1.4+2 G4:1.4+2 | G4:1.4+2 B5:1.4+2 D5:1.4+2 B4:1.4+2 G4:1.4+2 B5:1.4+2 D5:1.4+2 B4:1.4+2 | D4:1.4+2 A5:1.4+2 D5:1.4+2 A4:1.4+2 D4:1.4+2 A5:1.4+2 D5:1.4+2 A4:1.4+2' },
        steelMain: { inst: 'steel', vibrato: 14, vel: 0.19, play: '.10 A4>B4~0.26:6 | .10 D4>E4~0.26:6 | .10 A4>B4~0.26:6 | .8 E4>F#4~0.3:8' },
        steelBridge: { inst: 'steel', vibrato: 14, vel: 0.26, play: 'D5>E5~0.34:10 B4>D5~0.24:6 | D5>E5~0.34:10 E5>G5~0.28:6 | A5>B5~0.36:10 G5>A5~0.26:6 | E5>F#5~0.38:12+16' },
        leadMain: { inst: 'twang', vel: 0.24, gate: 0.92, play: 'D5:2 E5:2 G5:3 E5 D5:2 B4:3 D5:3 | E5:3 G5:3 A5:4 G5:2 E5:4 | G5:2 A5:2 B5:4 A5:2 G5:2 E5:2 D5:2 | F#5:3 E5:3 D5:2 C5:2 B4:2 A4:2 G4:2' },
        leadFinalSub: { inst: 'twang', vel: 0.14, gate: 0.92, play: 'D4:2 E4:2 G4:3 E4 D4:2 B3:3 D4:3 | E4:3 G4:3 A4:4 G4:2 E4:4 | G4:2 A4:2 B4:4 A4:2 G4:2 E4:2 D4:2 | F#4:3 E4:3 D4:2 C4:2 B3:2 A3:2 G3:2' },
        leadVerseA: { inst: 'twang', vel: 0.24, gate: 0.92, play: 'B4:3+4 D5:3+4 B4:2+8 | E5:3+4 C5:3+12 | D5:3+4 G5:4+12 | F#5:3+4 D5:4+12' },
        leadBridge: { inst: 'twang', vel: 0.24, gate: 0.92, play: '.12 G5:3+4 | .12 E5:3+4 | .12 D5:3+4 | .12 F#5:4' },
        drumsMain: {
          tracks: [
            { inst: 'kick', vel: 0.48, play: 'x.......x.......' },
            { inst: 'snare', vel: 0.31, play: '....x.......x...' },
            { inst: 'rim', note: 'G#5', vel: 0.2, play: '....x.......x...' },
          ],
        },
        brushes: { inst: 'brush', vel: 0.075, accentVel: 0.16, accentDurSec: 0.1, play: 'x.xxX.x.x.xxX.x.' },
        fillEnd: {
          tracks: [
            { inst: 'snare', vel: 0.24, durSec: 0.14, play: '............x.x.' },
            { inst: 'tom', vel: 0.26, play: '...............x' },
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
