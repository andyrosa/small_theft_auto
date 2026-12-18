(function (rootScope) {
  'use strict';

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
    synthesisSummary: 'String-score DSP kernel: 116 BPM 12-bar E7 shuffle, clean electric rhythm guitar, stretched sustained-bend lead guitar with blooming vibrato, fingered electric bass, warm Hammond organ, concert piano, modal acoustic drums',
    metrics: { engineHash: 'faf9387f', songHash: 'd7ca4a89', integratedLufs: -8.5, maxMomentaryLufs: -5.6, bandPower: [[96, 85, 48], [92, 87, 43], [96, 85, 45], [94, 84, 43], [92, 87, 44], [97, 86, 45], [96, 84, 41], [97, 83, 42], [91, 88, 46], [96, 86, 43], [100, 86, 42], [100, 83, 47], [85, 94, 53], [85, 95, 46], [89, 95, 47], [82, 94, 49], [92, 96, 54], [97, 95, 49], [95, 94, 50], [97, 82, 44], [89, 96, 51], [95, 97, 52], [98, 92, 45], [99, 95, 52], [94, 94, 55], [92, 97, 53], [96, 85, 45], [95, 84, 43], [91, 95, 52], [96, 95, 50], [95, 85, 42], [96, 84, 45], [89, 95, 56], [95, 96, 53], [98, 99, 53], [99, 95, 51]] },
    reverbSend: 0.24,
    delaySend: 0.08,
    instruments: {
      bass: { preset: 'electric-bass', busGain: 2.48 },
      rhythmGuitar: { preset: 'electric-rhythm', pan: -0.34, busGain: 1.72 },
      leadGuitar: { preset: 'electric-lead', pan: 0.24, busGain: 0.155 },
      organ: { preset: 'tonewheel-organ', pan: -0.14, busGain: 0.432 },
      piano: { preset: 'bank-concert-piano', pan: 0.36, busGain: 0.584 },
      kick: { preset: 'modal-kick' },
      snare: { preset: 'modal-snare' },
      tom: { preset: 'modal-tom', pan: 0.22 },
      ride: { preset: 'metal-ride', pan: 0.28 },
      crash: { preset: 'metal-crash', pan: -0.24, busGain: 2.99 },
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
            'G3/G#3:2.2+4@0.30 ' + E7 + ':1.8+2@0.27 ' + E7 + ':1.1+6@0.18 ' + E7 + ':1.8+2@0.27 ' + E7 + ':1.1+2@0.18',
            'C4/C#4:2.2+4@0.30 ' + A7 + ':1.8+2@0.27 ' + A7 + ':1.1+6@0.18 ' + A7 + ':1.8+2@0.27 ' + A7 + ':1.1+2@0.18',
            'G3/G#3:2.2+4@0.30 ' + E7 + ':1.8+2@0.27 ' + E7 + ':1.1+6@0.18 ' + E7 + ':1.8+2@0.27 ' + E7 + ':1.1+2@0.18',
            'G3/G#3:2.2+4@0.30 ' + E7 + ':1.8+2@0.27 ' + E7 + ':1.1+6@0.18 ' + E7 + ':1.8+2@0.27 ' + E7 + ':1.1+2@0.18',
            'C4/C#4:2.2+4@0.30 ' + A7 + ':1.8+2@0.27 ' + A7 + ':1.1+6@0.18 ' + A7 + ':1.8+2@0.27 ' + A7 + ':1.1+2@0.18',
            'C4/C#4:2.2+4@0.30 ' + A7 + ':1.8+2@0.27 ' + A7 + ':1.1+6@0.18 ' + A7 + ':1.8+2@0.27 ' + A7 + ':1.1+2@0.18',
            'G3/G#3:2.2+4@0.30 ' + E7 + ':1.8+2@0.27 ' + E7 + ':1.1+6@0.18 ' + E7 + ':1.8+2@0.27 ' + E7 + ':1.1+2@0.18',
            'G3/G#3:2.2+4@0.30 ' + E7 + ':1.8+2@0.27 ' + E7 + ':1.1+6@0.18 ' + E7 + ':1.8+2@0.27 ' + E7 + ':1.1+2@0.18',
            'D4/D#4:2.2+4@0.30 ' + B7 + ':1.8+2@0.27 ' + B7 + ':1.1+6@0.18 ' + B7 + ':1.8+2@0.27 ' + B7 + ':1.1+2@0.18',
            'C4/C#4:2.2+4@0.30 ' + A7 + ':1.8+2@0.27 ' + A7 + ':1.1+6@0.18 ' + A7 + ':1.8+2@0.27 ' + A7 + ':1.1+2@0.18',
            'G3/G#3:2.2+4@0.30 ' + E7 + ':1.8+2@0.27 ' + E7 + ':1.1+6@0.18 ' + E7 + ':1.8+2@0.27 ' + E7 + ':1.1+2@0.18',
            'D4/D#4:2.2+4@0.30 ' + B7 + ':1.8+2@0.27 ' + B7 + ':1.1+6@0.18 ' + B7 + ':1.8+2@0.27 ' + B7 + ':1.1+2@0.18',
          ].join(' | '),
        },
        pianoStop4: {
          inst: 'piano',
          strum: 0.005,
          vel: 0.27,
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
          vibrato: 25,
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
          vibrato: 25,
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
