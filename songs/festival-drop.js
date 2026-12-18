(function (rootScope) {
  'use strict';

  const FSM = '[F#3,C#4,F#4,A4,C#5]';
  const DM = '[D3,A3,D4,F#4,A4]';
  const AM = '[A3,E4,A4,C#5,E5]';
  const EM = '[E3,B3,E4,G#4,B4]';
  const BM = '[B3,D4,F#4,A4,C#5]';
  const CSM = '[G#3,C#4,E4,G#4,C#5]';
  const CS7 = '[G#3,C#4,F4,G#4,C#5]';
  const PAD_MAIN = FSM + ':15.5+16 | ' + DM + ':15.5+16 | ' + AM + ':15.5+16 | ' + EM + ':15.5+16';
  const PAD_BRIDGE = BM + ':15.5+16 | ' + DM + ':15.5+16 | ' + CSM + ':15.5+16 | ' + CS7 + ':15.5+16';

  rootScope.AudioEngine.registerSong({
    id: 'festival-drop',
    title: 'Festival Drop',
    style: 'EDM / Progressive House',
    keyLabel: 'F# minor',
    synthesisSummary: 'String-score DSP kernel: piano breakdown, snare-roll build with noise riser, sidechain-pumped supersaw drop',
    metrics: { engineHash: 'faf9387f', songHash: 'bbea7053', integratedLufs: -11.2, maxMomentaryLufs: -8.5, bandPower: [[98, 94, 58], [100, 92, 56], [99, 93, 57], [100, 94, 63], [94, 90, 22], [90, 85, 15], [97, 85, 24], [95, 89, 18], [96, 86, 28], [92, 84, 25], [98, 87, 29], [96, 89, 27], [99, 81, 42], [100, 84, 56], [99, 83, 64], [100, 79, 68], [99, 94, 61], [100, 92, 56], [98, 96, 58], [99, 94, 57], [99, 92, 57], [100, 93, 58], [98, 95, 57], [99, 92, 64], [92, 89, 38], [92, 87, 37], [96, 89, 39], [95, 89, 62], [99, 93, 62], [99, 95, 56], [98, 93, 57], [100, 93, 56], [99, 94, 58], [100, 93, 55], [98, 96, 59], [100, 93, 66]] },
    reverbSend: 0.36,
    delaySend: 0.24,
    instruments: {
      dropPad: { preset: 'supersaw' },
      softPad: { preset: 'string-pad', busGain: 1.57 },
      bass: { preset: 'synth-bass' },
      subPadBass: { preset: 'dark-synth-bass', bus: 'wet' },
      piano: { preset: 'bank-concert-piano', pan: -0.15, busGain: 0.742 },
      guitar: { preset: 'electric-lead-direct', pan: -0.15, busGain: 0.464 },
      lead: { preset: 'supersaw', bus: 'delay', pan: -0.1 },
      bell: { preset: 'fm-chime', pan: 0.2, busGain: 1.41 },
      riser: { preset: 'noise-riser' },
      kick: { preset: 'synth-kick', busGain: 1.07 },
      snare: { preset: 'synth-snare' },
      clap: { preset: 'clap' },
      hat: { preset: 'open-hat', pan: 0.24 },
      crash: { preset: 'metal-crash', pan: 0.3, busGain: 3.24 },
    },
    score: {
      bpm: 128,
      swing: 0,
      jitterSeconds: 0.002,
      patterns: {
        dropPadMain: { inst: 'dropPad', vel: 0.05, play: PAD_MAIN },
        softPadMain: { inst: 'softPad', vel: 0.035, play: PAD_MAIN },
        softPadBridge: { inst: 'softPad', vel: 0.035, play: PAD_BRIDGE },
        bassDrop: {
          inst: 'bass',
          vel: 0.24,
          gate: 0.92,
          play:
            '.2 F#1 F#2 .2 F#1 F#2 .2 F#1 F#2 .2 F#1 F#2 | ' +
            '.2 D1 D2 .2 D1 D2 .2 D1 D2 .2 D1 D2 | ' +
            '.2 A1 A2 .2 A1 A2 .2 A1 A2 .2 A1 A2 | ' +
            '.2 E1 E2 .2 E1 E2 .2 E1 E2 .2 E1 E2',
        },
        bassSubMain: { inst: 'subPadBass', vel: 0.14, play: 'F#1:14+16 | D1:14+16 | A1:14+16 | E1:14+16' },
        bassSubBridge: { inst: 'subPadBass', vel: 0.14, play: 'B1:14+16 | D1:14+16 | C#2:14+16 | C#2:14+16' },
        pianoMain: {
          inst: 'piano',
          strum: 0.008,
          vel: 0.25,
          play:
            FSM + ':5+6 ' + FSM + ':5+4 ' + FSM + ':5+6 | ' + DM + ':5+6 ' + DM + ':5+4 ' + DM + ':5+6 | ' +
            AM + ':5+6 ' + AM + ':5+4 ' + AM + ':5+6 | ' + EM + ':5+6 ' + EM + ':5+4 ' + EM + ':5+6',
        },
        pianoBridge: {
          inst: 'piano',
          strum: 0.008,
          vel: 0.25,
          play:
            BM + ':5+6 ' + BM + ':5+4 ' + BM + ':5+6 | ' + DM + ':5+6 ' + DM + ':5+4 ' + DM + ':5+6 | ' +
            CSM + ':5+6 ' + CSM + ':5+4 ' + CSM + ':5+6 | ' + CS7 + ':5+6 ' + CS7 + ':5+4 ' + CS7 + ':5+6',
        },
        leadDrop: { inst: 'lead', vel: 0.115, gate: 0.94, play: 'A5:3 C#6:3 E6:4 C#6:2 B5:4 | A5:3 C#6:3 D6:4 C#6:2 A5:4 | C#6:3 E6:3 F#6:4 E6:2 C#6:4 | B5:4 G#5:4 A5:4 B5:4' },
        bellFinal: { inst: 'bell', vel: 0.05, gate: 0.9, play: 'A6:3 C#7:3 E7:4 C#7:2 B6:4 | A6:3 C#7:3 D7:4 C#7:2 A6:4 | C#7:3 E7:3 F#7:4 E7:2 C#7:4 | B6:4 G#6:4 A6:4 B6:4' },
        guitarVerse: { inst: 'guitar', vel: 0.10, play: 'F#5:4+8 A5:4+8 | D5:4+8 F#5:4+8 | A5:4+8 C#6:4+8 | B5:4+8 G#5:4+8' },
        leadBridge: { inst: 'lead', vel: 0.07, play: 'D6:6+8 C#6:6+8 | A5:6+8 D6:6+8 | C#6:6+8 E6:6+8 | F6:6+8 G#6:6+8' },
        drumsDrop: {
          tracks: [
            { inst: 'kick', vel: 0.50, duck: { bus: 'pump', depth: 0.75, release: 0.375 }, play: 'x...x...x...x...' },
            { inst: 'snare', vel: 0.22, play: '....x.......x...' },
            { inst: 'clap', vel: 0.16, play: '....x.......x...' },
            { inst: 'hat', vel: 0.11, play: '..x...x...x...x.' },
          ],
        },
        drumsVerseLight: {
          tracks: [
            { inst: 'kick', vel: 0.30, play: 'x.......x.......' },
            { inst: 'hat', vel: 0.06, durSec: 0.06, play: '..x...x...x...x.' },
          ],
        },
        buildRoll: {
          tracks: [
            { inst: 'kick', vel: 0.42, play: 'x...x...x...x... | x...x...x...x... | x...x...x...x... | x...x...x...x...' },
            { inst: 'snare', vel: 0.18, durSec: 0.10, softVel: 0.11, accentVel: 0.28, play: 'o...o...o...o... | o.o.o.o.x.x.x.x. | xxxxxxxxxxxxxxxx | xxxxxxxxXXXXXXXX' },
          ],
        },
        riser4Bar: { inst: 'riser', vel: 0.16, dur: 64, play: 'x............... | ................ | ................ | ................' },
        riser2Bar: { inst: 'riser', vel: 0.14, dur: 32, play: 'x............... | ................' },
        edmFill: { inst: 'snare', vel: 0.24, softVel: 0.16, accentVel: 0.32, play: '............ooxX' },
        crashHit: { inst: 'crash', vel: 0.11, play: 'x...............' },
      },
      sections: [
        { name: 'hookIntro', bars: 4, tracks: ['dropPadMain', 'bassDrop', 'drumsDrop', 'leadDrop', { pattern: 'crashHit', fromBar: 0, toBar: 1 }, { pattern: 'edmFill', fromBar: 3, toBar: 4 }] },
        { name: 'verseA', bars: 8, tracks: ['softPadMain', 'bassSubMain', 'pianoMain', 'guitarVerse', { pattern: 'drumsVerseLight', fromBar: 4, toBar: 8 }] },
        { name: 'verseB', bars: 4, tracks: ['softPadMain', 'bassDrop', 'buildRoll', 'riser4Bar', 'guitarVerse'] },
        { name: 'chorusA', bars: 8, tracks: ['dropPadMain', 'bassDrop', 'drumsDrop', 'leadDrop', { pattern: 'crashHit', fromBar: 0, toBar: 1 }, { pattern: 'edmFill', fromBar: 7, toBar: 8 }] },
        { name: 'bridge', bars: 4, tracks: ['softPadBridge', 'bassSubBridge', 'pianoBridge', 'leadBridge', { pattern: 'riser2Bar', fromBar: 2, toBar: 4 }, { pattern: 'edmFill', fromBar: 3, toBar: 4 }] },
        { name: 'chorusFinal', bars: 8, tracks: ['dropPadMain', 'bassDrop', 'drumsDrop', 'leadDrop', 'bellFinal', { pattern: 'crashHit', fromBar: 0, toBar: 1 }, { pattern: 'edmFill', fromBar: 7, toBar: 8 }] },
      ],
    },
  });
}(typeof window !== 'undefined' ? window : globalThis));
