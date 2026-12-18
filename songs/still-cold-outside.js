(function (rootScope) {
  'use strict';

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
    synthesisSummary: 'String-score DSP kernel: 70 BPM 12-bar B minor slow blues, stretched singing electric lead with blooming vibrato, clean ringing rhythm chords, smoky Hammond organ, concert piano, fingered electric bass, modal acoustic drums',
    metrics: { engineHash: 'faf9387f', songHash: '6be57c0f', integratedLufs: -7.7, maxMomentaryLufs: -4.5, bandPower: [[92, 90, 44], [95, 90, 45], [93, 95, 46], [99, 81, 37], [91, 91, 44], [93, 94, 46], [94, 91, 43], [99, 80, 34], [96, 91, 45], [96, 91, 44], [96, 93, 43], [96, 89, 43], [93, 89, 44], [95, 92, 43], [94, 92, 44], [100, 75, 31], [91, 89, 47], [94, 93, 49], [94, 90, 38], [99, 81, 35], [96, 88, 45], [96, 92, 46], [96, 92, 44], [97, 89, 45], [93, 90, 48], [95, 92, 48], [93, 95, 47], [99, 81, 35], [91, 89, 44], [94, 92, 48], [93, 93, 44], [97, 81, 38], [96, 91, 51], [96, 92, 48], [96, 93, 43], [97, 92, 50]] },
    reverbSend: 0.34,
    delaySend: 0.14,
    instruments: {
      bass: { preset: 'electric-bass', busGain: 3.41 },
      rhythmGuitar: { preset: 'electric-rhythm', pan: -0.34, busGain: 1.38 },
      leadGuitar: { preset: 'electric-lead', pan: 0.18, busGain: 0.198 },
      organ: { preset: 'tonewheel-organ', pan: -0.2 },
      piano: { preset: 'bank-concert-piano', pan: 0.36, busGain: 0.84 },
      kick: { preset: 'modal-kick' },
      snare: { preset: 'modal-snare' },
      tom: { preset: 'modal-tom', pan: 0.22 },
      ride: { preset: 'metal-ride', pan: 0.28 },
      crash: { preset: 'metal-crash', pan: -0.26, busGain: 2.8 },
    },
    score: {
      bpm: 70,
      swing: 0.0,
      eighthSwing: 0.667,
      jitterSeconds: 0.006,
      patterns: {
        drumsSlow: {
          tracks: [
            { inst: 'kick', vel: 0.48, softVel: 0.26, play: 'x.......x.....o. | x.....o.x.......' },
            { inst: 'snare', vel: 0.29, ghostVel: 0.065, ghostDurSec: 0.10, play: '....x.g.....x.g. | ....x.g.....x.g.' },
            { inst: 'ride', vel: 0.09, durSec: 0.34, softVel: 0.055, softDurSec: 0.20, play: 'x...x.o.x...x.o. | x...x.o.x...x.o.' },
          ],
        },
        drumsSparse: {
          tracks: [
            { inst: 'kick', vel: 0.44, play: 'x.......x.......' },
            { inst: 'snare', vel: 0.25, ghostVel: 0.055, ghostDurSec: 0.09, play: '....x.......x.g.' },
            { inst: 'ride', vel: 0.075, durSec: 0.34, softVel: 0.045, softDurSec: 0.18, play: 'x...x.o.x...x.o.' },
          ],
        },
        turnFill: {
          tracks: [
            { inst: 'snare', vel: 0.27, durSec: 0.17, softVel: 0.22, softDurSec: 0.14, play: '............x.o.' },
            { inst: 'tom', vel: 0.25, durSec: 0.22, play: '..............x.' },
            { inst: 'kick', vel: 0.38, durSec: 0.22, play: '...............x' },
          ],
        },
        crashHit: { inst: 'crash', vel: 0.11, play: 'x...............' },
        bass12: {
          inst: 'bass',
          vel: 0.36,
          play:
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
          play: [
            chordBar(BM7), chordBar(BM7), chordBar(BM7), chordBar(BM7),
            chordBar(EM7), chordBar(EM7), chordBar(BM7), chordBar(BM7),
            chordBar(GMAJ7), chordBar(FS7), chordBar(BM7), chordBar(FS7),
          ].join(' | '),
        },
        rhythmSparse4: {
          inst: 'rhythmGuitar',
          strum: 0.020,
          play: [
            sparseChordBar(BM7), sparseChordBar(BM7), sparseChordBar(BM7), sparseChordBar(BM7),
          ].join(' | '),
        },
        organPad12: {
          inst: 'organ',
          vel: 0.13,
          gate: 0.96,
          play: [
            BM7_ORG + ':15+16', BM7_ORG + ':15+16', BM7_ORG + ':15+16', BM7_ORG + ':15+16',
            EM7_ORG + ':15+16', EM7_ORG + ':15+16', BM7_ORG + ':15+16', BM7_ORG + ':15+16',
            GMAJ7_ORG + ':15+16', FS7_ORG + ':15+16', BM7_ORG + ':15+16', FS7_ORG + ':15+16',
          ].join(' | '),
        },
        piano12: {
          inst: 'piano',
          strum: 0.012,
          vel: 0.27,
          play: [
            '.8 [D4,F#4,A4]:5+8', '.10 [A4,D5]:4+6', '.8 [D4,F#4,A4]:5+8', '.10 [F#4,A4,C#5]:4+6',
            '.8 [G4,B4,D5]:5+8', '.10 [B4,E5]:4+6', '.8 [D4,F#4,A4]:5+8', '.10 [F#4,A4]:4+6',
            '.4 [B4,D5,F#5]:8+12', '.4 [A#4,C#5,E5]:8+12', '.8 [D4,F#4,A4]:5+8', '.6 [A#4,E5]:4+6 [C#5,F#5]:3+4',
          ].join(' | '),
        },
        leadIntro: {
          inst: 'leadGuitar',
          vibrato: 26,
          vel: 0.20,
          gate: 0.96,
          play:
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
          vibrato: 26,
          vel: 0.19,
          gate: 0.96,
          play:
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
          vibrato: 26,
          vel: 0.22,
          gate: 0.96,
          play:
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
            'drumsSlow', 'bass12', 'rhythmChords12', 'organPad12', 'piano12', 'leadIntro',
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
            'piano12', 'leadVerse',
            { pattern: 'crashHit', fromBar: 4, toBar: 5 },
            { pattern: 'turnFill', fromBar: 11, toBar: 12 },
          ],
        },
        {
          name: 'chorusFinal',
          bars: 12,
          tracks: [
            'drumsSlow', 'bass12', 'rhythmChords12', 'organPad12', 'piano12', 'leadFinal',
            { pattern: 'crashHit', fromBar: 0, toBar: 1 },
            { pattern: 'crashHit', fromBar: 8, toBar: 9 },
            { pattern: 'turnFill', fromBar: 11, toBar: 12 },
          ],
        },
      ],
    },
  });
}(typeof window !== 'undefined' ? window : globalThis));
