(function (rootScope) {
  'use strict';

  const ORGAN_HARM = [0, 1.0, 0.85, 0.65, 0.35, 0, 0.22, 0, 0.14];
  const E7 = '[E3,G#3,B3,D4]';
  const A7 = '[A3,C#4,E4,G4]';
  const B7 = '[B3,D#4,F#4,A4]';
  const BOOGIE_E = '[E2,B2]:2@0.125 [E2,B2]:1.1+2@0.085 [E2,C#3]:2@0.125 [E2,C#3]:1.1+2@0.085 [E2,D3]:2@0.125 [E2,C#3]:1.1+2@0.085 [E2,B2]:2@0.125 [E2,C#3]:1.1+2@0.085';
  const BOOGIE_A = '[A2,E3]:2@0.125 [A2,E3]:1.1+2@0.085 [A2,F#3]:2@0.125 [A2,F#3]:1.1+2@0.085 [A2,G3]:2@0.125 [A2,F#3]:1.1+2@0.085 [A2,E3]:2@0.125 [A2,F#3]:1.1+2@0.085';
  const BOOGIE_B = '[B2,F#3]:2@0.125 [B2,F#3]:1.1+2@0.085 [B2,G#3]:2@0.125 [B2,G#3]:1.1+2@0.085 [B2,A3]:2@0.125 [B2,G#3]:1.1+2@0.085 [B2,F#3]:2@0.125 [B2,G#3]:1.1+2@0.085';
  const TURN_10 = '[E4,E3]:1.6+2@0.13 [E4,E3]:1.6+2@0.08 [E4,D3]:1.6+2@0.13 [E4,D3]:1.6+2@0.08 [E4,C#3]:1.6+2@0.13 [E4,C#3]:1.6+2@0.08 [E4,C3]:1.6+2@0.13 [E4,C3]:1.6+2@0.08';
  const TURN_11 = '[B2,D#3,F#3,A3]:2.2+6@0.085 [B2,D#3,F#3,A3]:2.2+6@0.085 [B2,D#3,F#3,A3]:2.2+4@0.085';

  rootScope.AudioEngine.registerSong({
    id: 'southside-shuffle',
    title: 'Southside Shuffle',
    style: 'Chicago Blues Shuffle',
    keyLabel: 'E7',
    synthesisSummary: 'String-score DSP kernel: 116 BPM 12-bar E7 shuffle, combo-cab electric rhythm guitar, stretched sustained-bend lead guitar with blooming vibrato, soft-clipped Karplus electric bass, warm Hammond organ, mellowed piano, modal acoustic drums',
    metrics: { engineHash: 'faf9387f', songHash: '12cadc16', integratedLufs: -7.9, maxMomentaryLufs: -5.3, bandPower: [[89, 91, 49], [88, 92, 42], [89, 92, 45], [90, 90, 43], [87, 91, 43], [88, 91, 45], [89, 92, 42], [88, 91, 42], [86, 90, 47], [86, 90, 44], [92, 91, 44], [90, 91, 47], [76, 98, 43], [76, 96, 35], [76, 97, 35], [79, 95, 38], [86, 100, 51], [87, 99, 42], [88, 97, 44], [88, 91, 45], [84, 100, 44], [85, 98, 45], [91, 95, 41], [89, 100, 44], [87, 99, 49], [87, 100, 42], [88, 92, 45], [90, 90, 44], [86, 99, 42], [86, 99, 44], [88, 91, 42], [88, 91, 45], [84, 99, 52], [84, 100, 44], [89, 100, 44], [89, 99, 45]] },
    reverbSend: 0.24,
    delaySend: 0.08,
    instruments: {
      bass: { preset: 'plucked-bass', busGain: 0.837 },
      rhythmGuitar: { preset: 'crunch-rhythm', pan: -0.34, busGain: 0.182 },
      leadGuitar: { preset: 'singing-lead', pan: 0.24, busGain: 0.205 },
      organ: { preset: 'tonewheel-organ', pan: -0.14, busGain: 0.432 },
      piano: { preset: 'soft-electric-piano', pan: 0.36, busGain: 0.631 },
      kick: { preset: 'modal-kick' },
      snare: { preset: 'modal-snare' },
      tom: { preset: 'modal-tom', pan: 0.22 },
      ride: { preset: 'metal-ride', pan: 0.28 },
      crash: { preset: 'noise-crash', pan: -0.24 },
    },
    score: {
      bpm: 116,
      swing: 0.0,
      eighthSwing: 0.667,
      jitterSeconds: 0.004,
      patterns: {
        drumsShuffle: {
          tracks: [
            { inst: 'kick', vel: 0.48, softVel: 0.28, play: 'x.......x....... | x.......x.....o.' },
            { inst: 'snare', vel: 0.30, ghostVel: 0.075, ghostDurSec: 0.09, play: '....x.g.....x.g. | ....x.g.....x.g.' },
            { inst: 'ride', vel: 0.095, durSec: 0.28, softVel: 0.065, softDurSec: 0.16, play: 'x...x.o.x...x.o. | x...x.o.x...x.o.' },
          ],
        },
        drumsStopTime: {
          tracks: [
            { inst: 'kick', vel: 0.48, play: 'x...............' },
            { inst: 'snare', vel: 0.30, play: 'x...............' },
            { inst: 'ride', vel: 0.095, durSec: 0.28, play: 'x...............' },
          ],
        },
        turnFill: {
          tracks: [
            { inst: 'snare', vel: 0.28, durSec: 0.15, softVel: 0.24, softDurSec: 0.13, play: '............x.o.' },
            { inst: 'tom', vel: 0.26, durSec: 0.18, play: '..............x.' },
            { inst: 'kick', vel: 0.38, durSec: 0.18, play: '...............x' },
          ],
        },
        crashHit: { inst: 'crash', vel: 0.12, play: 'x...............' },
        bassWalk12: {
          inst: 'bass',
          vel: 0.34,
          play:
            'E2:3.4+4@0.42 G#2:3.4+4 B2:3.4+4 C#3:3.4+2 C#3:1.5+2@0.24 | ' +
            'A2:3.4+4@0.42 C#3:3.4+4 E3:3.4+4 F#3:3.4+2 F#3:1.5+2@0.24 | ' +
            'E2:3.4+4@0.42 G#2:3.4+4 B2:3.4+4 C#3:3.4+2 C#3:1.5+2@0.24 | ' +
            'D3:3.4+4@0.42 C#3:3.4+4 B2:3.4+4 G#2:3.4+2 G#2:1.5+2@0.24 | ' +
            'A2:3.4+4@0.42 C#3:3.4+4 E3:3.4+4 F#3:3.4+2 F#3:1.5+2@0.24 | ' +
            'A2:3.4+4@0.42 G2:3.4+4 F#2:3.4+4 F2:3.4+2 F2:1.5+2@0.24 | ' +
            'E2:3.4+4@0.42 G#2:3.4+4 B2:3.4+4 C#3:3.4+2 C#3:1.5+2@0.24 | ' +
            'E2:3.4+4@0.42 G#2:3.4+4 Bb2:3.4+4 B2:3.4+2 B2:1.5+2@0.24 | ' +
            'B2:3.4+4@0.42 D#3:3.4+4 F#3:3.4+4 E3:3.4+2 E3:1.5+2@0.24 | ' +
            'A2:3.4+4@0.42 G#2:3.4+4 G2:3.4+4 F#2:3.4+2 F#2:1.5+2@0.24 | ' +
            'E2:3.4+4@0.42 D2:3.4+4 C#2:3.4+4 C2:3.4+2 C2:1.5+2@0.24 | ' +
            'B1:3.4+4@0.42 D2:3.4+4 D#2:3.4+4 E2:3.4+2 E2:1.5+2@0.24',
        },
        bassStop4: {
          inst: 'bass',
          vel: 0.42,
          play: 'E2:3.4+16 | A2:3.4+16 | E2:3.4+16 | D3:3.4+16',
        },
        boogie12: {
          inst: 'rhythmGuitar',
          strum: 0.006,
          play: [BOOGIE_E, BOOGIE_A, BOOGIE_E, BOOGIE_E, BOOGIE_A, BOOGIE_A, BOOGIE_E, BOOGIE_E, BOOGIE_B, BOOGIE_A, TURN_10, TURN_11].join(' | '),
        },
        boogieStop4: {
          inst: 'rhythmGuitar',
          strum: 0.006,
          vel: 0.125,
          play: '[E2,B2]:2+16 | [A2,E3]:2+16 | [E2,B2]:2+16 | [E2,B2]:2+16',
        },
        pianoComp12: {
          inst: 'piano',
          strum: 0.005,
          play: [
            'G3/G#3:2.2+4@0.075 ' + E7 + ':1.8+2@0.068 ' + E7 + ':1.1+6@0.044 ' + E7 + ':1.8+2@0.068 ' + E7 + ':1.1+2@0.044',
            'C4/C#4:2.2+4@0.075 ' + A7 + ':1.8+2@0.068 ' + A7 + ':1.1+6@0.044 ' + A7 + ':1.8+2@0.068 ' + A7 + ':1.1+2@0.044',
            'G3/G#3:2.2+4@0.075 ' + E7 + ':1.8+2@0.068 ' + E7 + ':1.1+6@0.044 ' + E7 + ':1.8+2@0.068 ' + E7 + ':1.1+2@0.044',
            'G3/G#3:2.2+4@0.075 ' + E7 + ':1.8+2@0.068 ' + E7 + ':1.1+6@0.044 ' + E7 + ':1.8+2@0.068 ' + E7 + ':1.1+2@0.044',
            'C4/C#4:2.2+4@0.075 ' + A7 + ':1.8+2@0.068 ' + A7 + ':1.1+6@0.044 ' + A7 + ':1.8+2@0.068 ' + A7 + ':1.1+2@0.044',
            'C4/C#4:2.2+4@0.075 ' + A7 + ':1.8+2@0.068 ' + A7 + ':1.1+6@0.044 ' + A7 + ':1.8+2@0.068 ' + A7 + ':1.1+2@0.044',
            'G3/G#3:2.2+4@0.075 ' + E7 + ':1.8+2@0.068 ' + E7 + ':1.1+6@0.044 ' + E7 + ':1.8+2@0.068 ' + E7 + ':1.1+2@0.044',
            'G3/G#3:2.2+4@0.075 ' + E7 + ':1.8+2@0.068 ' + E7 + ':1.1+6@0.044 ' + E7 + ':1.8+2@0.068 ' + E7 + ':1.1+2@0.044',
            'D4/D#4:2.2+4@0.075 ' + B7 + ':1.8+2@0.068 ' + B7 + ':1.1+6@0.044 ' + B7 + ':1.8+2@0.068 ' + B7 + ':1.1+2@0.044',
            'C4/C#4:2.2+4@0.075 ' + A7 + ':1.8+2@0.068 ' + A7 + ':1.1+6@0.044 ' + A7 + ':1.8+2@0.068 ' + A7 + ':1.1+2@0.044',
            'G3/G#3:2.2+4@0.075 ' + E7 + ':1.8+2@0.068 ' + E7 + ':1.1+6@0.044 ' + E7 + ':1.8+2@0.068 ' + E7 + ':1.1+2@0.044',
            'D4/D#4:2.2+4@0.075 ' + B7 + ':1.8+2@0.068 ' + B7 + ':1.1+6@0.044 ' + B7 + ':1.8+2@0.068 ' + B7 + ':1.1+2@0.044',
          ].join(' | '),
        },
        pianoStop4: {
          inst: 'piano',
          strum: 0.005,
          vel: 0.068,
          play: E7 + ':1.8+16 | ' + A7 + ':1.8+16 | ' + E7 + ':1.8+16 | ' + E7 + ':1.8+16',
        },
        organHead: {
          inst: 'organ',
          vel: 0.19,
          gate: 0.94,
          play:
            'G4/G#4:4 .2 B4:2 D5/E5:4 .2 D5:2 | ' +
            'C5/C#5:4 .2 B4:2 A4:4 .2 G4:2 | ' +
            'G4/G#4:6 .2 E4:6 .2 | ' +
            '.8 G4/G#4:2 B4:2 D5:4 | ' +
            'E5:4 .2 D5:2 C5/C#5:6 .2 | ' +
            'D5/E5:6 .2 D5:2 B4:2 A4:4 | ' +
            'G4/G#4:6 .2 E4:6 .2 | ' +
            '.8 B4:2 D5:2 D#5/E5:4 | ' +
            'F#5:4 .2 E5:2 D5/D#5:6 .2 | ' +
            'E5:4 .2 D5:2 C5/C#5:4 .2 B4:2 | ' +
            'G4/G#4:4 .2 E4:4 .6 | ' +
            'B4:4 .2 D5/D#5:6 .4',
        },
        verseGuitar: {
          inst: 'leadGuitar',
          vel: 0.21,
          gate: 0.96,
          play:
            '.4 G4>A4~0.20:2 B4:2 D5>E5~0.28:8 | ' +
            '.4 C5>C#5~0.24:6 A4:6 | ' +
            '.4 G4>G#4~0.22:4 B4>D5~0.28:8 | ' +
            '.4 A4>B4~0.26:6 G4>G#4~0.20:6 | ' +
            'D5>E5~0.30:8 .2 C5>C#5~0.22:6 | ' +
            'A4>B4~0.28:8 .2 A4:6 | ' +
            'G4>G#4~0.24:6 E4:8 .2 | .16 | ' +
            'D5>D#5~0.28:6 .2 E5>F#5~0.30:8 | ' +
            'C5>C#5~0.26:6 .2 A4:4 G4>G#4~0.20:4 | ' +
            'E4:10 .6 | ' +
            'B4:2 D5>D#5~0.26:6 E5:6 .2',
        },
        verseOrganAnswer: {
          inst: 'organ',
          vel: 0.16,
          gate: 0.94,
          play:
            '.14 E4:2 | .14 E4:2 | .16 | .16 | .16 | .16 | ' +
            '.12 G4/G#4:4 | .2 B4:4 .2 D5/E5:6 .2 | ' +
            '.16 | .16 | .6 G4/G#4:4 .2 E4:4 | .16',
        },
        finalGuitar: {
          inst: 'leadGuitar',
          vel: 0.21,
          gate: 0.96,
          play:
            'D5>E5~0.30:6 .2 G5>A5~0.34:8 | ' +
            'G5>G#5~0.26:6 E5:4 C5>C#5~0.24:6 | .16 | .16 | ' +
            'G5>A5~0.34:10 .2 E5:4 | ' +
            'C5>C#5~0.26:6 .2 D5>E5~0.30:8 | .16 | .16 | ' +
            'A5>B5~0.36:10 .2 F#5:4 | ' +
            'G5>A5~0.32:8 E5:2 C5>C#5~0.26:6 | ' +
            'E5:4 D5:4 C#5:4 C5:4 | ' +
            'B4:4 .2 D5>D#5~0.32:10',
        },
        finalOrgan: {
          inst: 'organ',
          vel: 0.19,
          gate: 0.94,
          play:
            '.16 | .16 | ' +
            'D5/E5:4 .2 D5:2 B4:4 .2 G4/G#4:2 | ' +
            '.4 B4:4 .2 D5/E5:6 | ' +
            '.16 | .16 | ' +
            'D5/E5:6 .2 D5:2 B4:2 G4/G#4:4 | ' +
            '.6 B4:2 D5/E5:6 .2 | ' +
            '.16 | .16 | .16 | ' +
            '.4 B4:2 .2 D5/D#5:6 .2',
        },
      },
      sections: [
        {
          name: 'hookIntro',
          bars: 12,
          tracks: [
            'drumsShuffle', 'bassWalk12', 'boogie12', 'pianoComp12', 'organHead',
            { pattern: 'crashHit', fromBar: 0, toBar: 1 },
            { pattern: 'turnFill', fromBar: 11, toBar: 12 },
          ],
        },
        {
          name: 'verseA',
          bars: 12,
          tracks: [
            { pattern: 'drumsStopTime', fromBar: 0, toBar: 4 },
            { pattern: 'drumsShuffle', fromBar: 4, toBar: 12 },
            { pattern: 'bassStop4', fromBar: 0, toBar: 4 },
            { pattern: 'bassWalk12', fromBar: 4, toBar: 12 },
            { pattern: 'boogieStop4', fromBar: 0, toBar: 4 },
            { pattern: 'boogie12', fromBar: 4, toBar: 12 },
            { pattern: 'pianoStop4', fromBar: 0, toBar: 4 },
            { pattern: 'pianoComp12', fromBar: 4, toBar: 12 },
            'verseGuitar', 'verseOrganAnswer',
            { pattern: 'crashHit', fromBar: 0, toBar: 1 },
            { pattern: 'crashHit', fromBar: 4, toBar: 5 },
            { pattern: 'turnFill', fromBar: 11, toBar: 12 },
          ],
        },
        {
          name: 'chorusFinal',
          bars: 12,
          tracks: [
            'drumsShuffle', 'bassWalk12', 'boogie12', 'pianoComp12', 'finalGuitar', 'finalOrgan',
            { pattern: 'crashHit', fromBar: 0, toBar: 1 },
            { pattern: 'crashHit', fromBar: 8, toBar: 9 },
            { pattern: 'turnFill', fromBar: 11, toBar: 12 },
          ],
        },
      ],
    },
  });
}(typeof window !== 'undefined' ? window : globalThis));
