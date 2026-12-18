(function (rootScope) {
  'use strict';

  const ORGAN_HARM = [0, 1.0, 0.9, 0.72, 0.34, 0, 0.18, 0, 0.08];
  const BM7 = '[B2,F#3,A3,D4]';
  const EM7 = '[E2,B2,D3,G3,B3]';
  const GMAJ7 = '[G2,D3,F#3,B3]';
  const FS7 = '[F#2,C#3,E3,A#3]';
  const BM7_ORG = '[B3,D4,F#4,A4]';
  const EM7_ORG = '[E3,G3,B3,D4]';
  const GMAJ7_ORG = '[G3,B3,D4,F#4]';
  const FS7_ORG = '[F#3,A#3,C#4,E4]';

  function chordBar(chordText) {
    return chordText + ':5.6+6@0.125 ' + chordText + ':3.8+6@0.095 ' + chordText + ':2.6+4@0.105';
  }

  function sparseChordBar(chordText) {
    return chordText + ':7.5+10@0.12 ' + chordText + ':3.6+6@0.085';
  }

  rootScope.AudioEngine.registerSong({
    id: 'still-cold-outside',
    title: 'Still Cold Outside',
    style: 'Slow Minor Blues',
    keyLabel: 'B minor',
    synthesisSummary: 'String-score DSP kernel: 70 BPM 12-bar B minor slow blues, stretched singing electric lead with blooming vibrato, warm ringing combo-cab rhythm chords, smoky Hammond organ, icy Rhodes e-piano, filtered Karplus electric bass, modal acoustic drums',
    metrics: { engineHash: 'b8962171', songHash: 'e5d7e923', integratedLufs: -6.8, maxMomentaryLufs: -4.5, bandPower: [[90, 98, 45], [92, 99, 42], [91, 99, 34], [95, 90, 39], [89, 100, 39], [92, 99, 41], [91, 98, 41], [96, 90, 36], [90, 99, 37], [93, 99, 41], [92, 99, 39], [94, 97, 41], [92, 98, 39], [92, 97, 39], [93, 99, 39], [96, 87, 35], [90, 100, 48], [92, 99, 39], [91, 97, 37], [96, 90, 38], [90, 98, 42], [94, 99, 40], [92, 99, 42], [95, 96, 42], [90, 99, 45], [91, 100, 40], [91, 99, 39], [95, 89, 38], [89, 100, 39], [91, 100, 41], [90, 99, 38], [96, 90, 41], [89, 100, 47], [93, 99, 41], [92, 99, 39], [95, 100, 43]] },
    reverbSend: 0.34,
    delaySend: 0.14,
    instruments: {
      bass: { preset: 'plucked-bass' },
      rhythmGuitar: { preset: 'crunch-rhythm', pan: -0.34 },
      leadGuitar: { preset: 'singing-lead', pan: 0.18 },
      organ: { preset: 'tonewheel-organ', pan: -0.2 },
      epiano: { preset: 'soft-electric-piano', pan: 0.36 },
      kick: { preset: 'modal-kick' },
      snare: { preset: 'modal-snare' },
      tom: { preset: 'modal-tom', pan: 0.22 },
      ride: { preset: 'metal-ride', pan: 0.28 },
      crash: { preset: 'long-crash', pan: -0.26 },
    },
    score: {
      bpm: 70,
      swing: 0.0,
      eighthSwing: 0.667,
      jitterSeconds: 0.006,
      patterns: {
        drumsSlow: {
          tracks: [
            { inst: 'kick', vel: 0.48, softVel: 0.26, grid: 'x.......x.....o. | x.....o.x.......' },
            { inst: 'snare', vel: 0.29, ghostVel: 0.065, ghostDurSec: 0.10, grid: '....x.g.....x.g. | ....x.g.....x.g.' },
            { inst: 'ride', vel: 0.09, durSec: 0.34, softVel: 0.055, softDurSec: 0.20, grid: 'x...x.o.x...x.o. | x...x.o.x...x.o.' },
          ],
        },
        drumsSparse: {
          tracks: [
            { inst: 'kick', vel: 0.44, grid: 'x.......x.......' },
            { inst: 'snare', vel: 0.25, ghostVel: 0.055, ghostDurSec: 0.09, grid: '....x.......x.g.' },
            { inst: 'ride', vel: 0.075, durSec: 0.34, softVel: 0.045, softDurSec: 0.18, grid: 'x...x.o.x...x.o.' },
          ],
        },
        turnFill: {
          tracks: [
            { inst: 'snare', vel: 0.27, durSec: 0.17, softVel: 0.22, softDurSec: 0.14, grid: '............x.o.' },
            { inst: 'tom', vel: 0.25, durSec: 0.22, grid: '..............x.' },
            { inst: 'kick', vel: 0.38, durSec: 0.22, grid: '...............x' },
          ],
        },
        crashHit: { inst: 'crash', vel: 0.11, grid: 'x...............' },
        bass12: {
          inst: 'bass',
          vel: 0.36,
          notes:
            'B1:7.2+8@0.44 F#2:3.6+4 A2:3.6+4 | ' +
            'B1:5.6+6@0.44 D2:1.8+2 F#2:3.6+4 A2:3.6+4 | ' +
            'B1:7.2+8@0.44 D2:3.6+4 F#2:3.6+4 | ' +
            'B1:5.6+6@0.44 A1:1.8+2 G1:3.6+4 F#1:3.6+4 | ' +
            'E2:7.2+8@0.44 B2:3.6+4 D3:3.6+4 | ' +
            'E2:5.6+6@0.44 G2:1.8+2 F#2:3.6+4 E2:3.6+4 | ' +
            'B1:7.2+8@0.44 D2:3.6+4 F#2:3.6+4 | ' +
            'B1:5.6+6@0.44 A1:1.8+2 A1:3.6+4 G#1:3.6+4 | ' +
            'G1:7.2+8@0.44 B1:3.6+4 D2:3.6+4 | ' +
            'F#1:7.2+8@0.44 A#1:3.6+4 C#2:3.6+4 | ' +
            'B1:7.2+8@0.44 A1:3.6+4 G1:3.6+4 | ' +
            'F#1:5.6+6@0.44 C#2:1.8+2 E2:3.6+4 F#2:3.6+4',
        },
        rhythmChords12: {
          inst: 'rhythmGuitar',
          strum: 0.018,
          notes: [
            chordBar(BM7), chordBar(BM7), chordBar(BM7), chordBar(BM7),
            chordBar(EM7), chordBar(EM7), chordBar(BM7), chordBar(BM7),
            chordBar(GMAJ7), chordBar(FS7), chordBar(BM7), chordBar(FS7),
          ].join(' | '),
        },
        rhythmSparse4: {
          inst: 'rhythmGuitar',
          strum: 0.020,
          notes: [
            sparseChordBar(BM7), sparseChordBar(BM7), sparseChordBar(BM7), sparseChordBar(BM7),
          ].join(' | '),
        },
        organPad12: {
          inst: 'organ',
          vel: 0.13,
          gate: 0.96,
          notes: [
            BM7_ORG + ':15+16', BM7_ORG + ':15+16', BM7_ORG + ':15+16', BM7_ORG + ':15+16',
            EM7_ORG + ':15+16', EM7_ORG + ':15+16', BM7_ORG + ':15+16', BM7_ORG + ':15+16',
            GMAJ7_ORG + ':15+16', FS7_ORG + ':15+16', BM7_ORG + ':15+16', FS7_ORG + ':15+16',
          ].join(' | '),
        },
        epiano12: {
          inst: 'epiano',
          strum: 0.012,
          vel: 0.068,
          notes: [
            '.8 [D4,F#4,A4]:5+8', '.10 [A4,D5]:4+6', '.8 [D4,F#4,A4]:5+8', '.10 [F#4,A4,C#5]:4+6',
            '.8 [G4,B4,D5]:5+8', '.10 [B4,E5]:4+6', '.8 [D4,F#4,A4]:5+8', '.10 [F#4,A4]:4+6',
            '.4 [B4,D5,F#5]:8+12', '.4 [A#4,C#5,E5]:8+12', '.8 [D4,F#4,A4]:5+8', '.6 [A#4,E5]:4+6 [C#5,F#5]:3+4',
          ].join(' | '),
        },
        leadIntro: {
          inst: 'leadGuitar',
          vel: 0.20,
          gate: 0.96,
          notes:
            '.4 A4>B4~0.38:10 .2 | ' +
            '.2 D5:2 E5>F#5~0.46:10 .2 | ' +
            'F5:2 E5:2 D5:4 B4:6 .2 | ' +
            '.16 | ' +
            '.2 D5:2 E5>G5~0.48:10 .2 | ' +
            'E5:4 D5:2 B4:8 .2 | ' +
            '.4 A4>B4~0.40:10 .2 | ' +
            '.16 | ' +
            '.2 F#5>G5~0.42:8 .2 D5:4 | ' +
            'E5>F#5~0.46:10 .2 C#5:4 | ' +
            'D5:4 B4:10 .2 | ' +
            '.6 A4:2 A#4>C#5~0.38:8',
        },
        leadVerse: {
          inst: 'leadGuitar',
          vel: 0.19,
          gate: 0.96,
          notes:
            '.6 B4:2 D5>E5~0.42:8 | ' +
            'D5:4 B4:8 .4 | ' +
            '.4 A4>B4~0.36:6 D5:6 | ' +
            '.16 | ' +
            '.4 E5>F#5~0.48:10 .2 | ' +
            'G5:2 F#5:2 E5:4 D5:6 .2 | ' +
            'B4:10 .6 | ' +
            '.16 | ' +
            '.4 G5>A5~0.46:10 .2 | ' +
            'F#5:6 E5:2 C#5:6 .2 | ' +
            'D5>E5~0.36:4 B4:10 .2 | ' +
            '.8 F#4:2 A#4>C#5~0.36:6',
        },
        leadFinal: {
          inst: 'leadGuitar',
          vel: 0.22,
          gate: 0.96,
          notes:
            '.2 A5>B5~0.52:12 .2 | ' +
            'A5:2 F#5:2 E5>F#5~0.44:10 .2 | ' +
            'F5:2 E5:2 D5:4 B4:6 .2 | ' +
            '.16 | ' +
            '.2 G5>A5~0.48:12 .2 | ' +
            'G5:2 E5:2 D5>E5~0.42:10 .2 | ' +
            'D5:4 B4:10 .2 | ' +
            '.16 | ' +
            'B5:2 A5:2 G5>A5~0.48:10 .2 | ' +
            'F#5>G#5~0.46:8 .2 E5:2 C#5:4 | ' +
            'D5:4 B4:10 .2 | ' +
            '.4 F#5:4 E5:2 C#5>F#5~0.44:6',
        },
      },
      sections: [
        {
          name: 'hookIntro',
          bars: 12,
          tracks: [
            'drumsSlow', 'bass12', 'rhythmChords12', 'organPad12', 'epiano12', 'leadIntro',
            { pattern: 'crashHit', fromBar: 0, toBar: 1 },
            { pattern: 'turnFill', fromBar: 11, toBar: 12 },
          ],
        },
        {
          name: 'verseA',
          bars: 12,
          tracks: [
            { pattern: 'drumsSparse', fromBar: 0, toBar: 4 },
            { pattern: 'drumsSlow', fromBar: 4, toBar: 12 },
            'bass12',
            { pattern: 'rhythmSparse4', fromBar: 0, toBar: 4 },
            { pattern: 'rhythmChords12', fromBar: 4, toBar: 12 },
            { pattern: 'organPad12', fromBar: 4, toBar: 12 },
            'epiano12', 'leadVerse',
            { pattern: 'crashHit', fromBar: 4, toBar: 5 },
            { pattern: 'turnFill', fromBar: 11, toBar: 12 },
          ],
        },
        {
          name: 'chorusFinal',
          bars: 12,
          tracks: [
            'drumsSlow', 'bass12', 'rhythmChords12', 'organPad12', 'epiano12', 'leadFinal',
            { pattern: 'crashHit', fromBar: 0, toBar: 1 },
            { pattern: 'crashHit', fromBar: 8, toBar: 9 },
            { pattern: 'turnFill', fromBar: 11, toBar: 12 },
          ],
        },
      ],
    },
  });
}(typeof window !== 'undefined' ? window : globalThis));
