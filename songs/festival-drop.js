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
    metrics: { engineHash: 'b8962171', songHash: '7bf0b7fe', integratedLufs: -11.1, maxMomentaryLufs: -8.5, bandPower: [[98, 93, 63], [100, 93, 61], [99, 93, 63], [100, 94, 65], [95, 86, 26], [92, 84, 26], [98, 89, 17], [96, 84, 20], [96, 89, 27], [93, 87, 30], [98, 87, 27], [97, 86, 28], [99, 85, 43], [100, 82, 57], [98, 87, 64], [99, 86, 69], [99, 94, 66], [100, 93, 60], [98, 96, 62], [99, 93, 61], [99, 92, 61], [100, 93, 62], [98, 95, 62], [99, 92, 67], [93, 91, 47], [94, 91, 46], [97, 89, 48], [96, 88, 64], [99, 93, 66], [99, 95, 61], [99, 93, 62], [100, 93, 61], [99, 93, 62], [100, 93, 61], [98, 95, 63], [100, 94, 68]] },
    reverbSend: 0.36,
    delaySend: 0.24,
    instruments: {
      dropPad: { preset: 'supersaw' },
      softPad: { preset: 'string-pad', busGain: 1.57 },
      bass: { preset: 'synth-bass' },
      subPadBass: { preset: 'dark-synth-bass', bus: 'wet' },
      piano: { preset: 'electric-piano', pan: -0.15, busGain: 0.921 },
      pluck: { preset: 'bright-pluck', bus: 'delay', pan: -0.15 },
      lead: { preset: 'supersaw', bus: 'delay', pan: -0.1 },
      bell: { preset: 'fm-chime', pan: 0.2, busGain: 1.41 },
      riser: { preset: 'noise-riser' },
      kick: { preset: 'synth-kick', busGain: 1.07 },
      snare: { preset: 'synth-snare' },
      clap: { preset: 'clap' },
      hat: { preset: 'open-hat', pan: 0.24 },
      crash: { preset: 'noise-crash', pan: 0.3 },
    },
    score: {
      bpm: 128,
      swing: 0,
      jitterSeconds: 0.002,
      patterns: {
        dropPadMain: { inst: 'dropPad', vel: 0.05, notes: PAD_MAIN },
        softPadMain: { inst: 'softPad', vel: 0.035, notes: PAD_MAIN },
        softPadBridge: { inst: 'softPad', vel: 0.035, notes: PAD_BRIDGE },
        bassDrop: {
          inst: 'bass',
          vel: 0.24,
          gate: 0.92,
          notes:
            '.2 F#1 F#2 .2 F#1 F#2 .2 F#1 F#2 .2 F#1 F#2 | ' +
            '.2 D1 D2 .2 D1 D2 .2 D1 D2 .2 D1 D2 | ' +
            '.2 A1 A2 .2 A1 A2 .2 A1 A2 .2 A1 A2 | ' +
            '.2 E1 E2 .2 E1 E2 .2 E1 E2 .2 E1 E2',
        },
        bassSubMain: { inst: 'subPadBass', vel: 0.14, notes: 'F#1:14+16 | D1:14+16 | A1:14+16 | E1:14+16' },
        bassSubBridge: { inst: 'subPadBass', vel: 0.14, notes: 'B1:14+16 | D1:14+16 | C#2:14+16 | C#2:14+16' },
        pianoMain: {
          inst: 'piano',
          strum: 0.008,
          vel: 0.05,
          notes:
            FSM + ':5+6 ' + FSM + ':5+4 ' + FSM + ':5+6 | ' + DM + ':5+6 ' + DM + ':5+4 ' + DM + ':5+6 | ' +
            AM + ':5+6 ' + AM + ':5+4 ' + AM + ':5+6 | ' + EM + ':5+6 ' + EM + ':5+4 ' + EM + ':5+6',
        },
        pianoBridge: {
          inst: 'piano',
          strum: 0.008,
          vel: 0.05,
          notes:
            BM + ':5+6 ' + BM + ':5+4 ' + BM + ':5+6 | ' + DM + ':5+6 ' + DM + ':5+4 ' + DM + ':5+6 | ' +
            CSM + ':5+6 ' + CSM + ':5+4 ' + CSM + ':5+6 | ' + CS7 + ':5+6 ' + CS7 + ':5+4 ' + CS7 + ':5+6',
        },
        leadDrop: { inst: 'lead', vel: 0.115, gate: 0.94, notes: 'A5:3 C#6:3 E6:4 C#6:2 B5:4 | A5:3 C#6:3 D6:4 C#6:2 A5:4 | C#6:3 E6:3 F#6:4 E6:2 C#6:4 | B5:4 G#5:4 A5:4 B5:4' },
        bellFinal: { inst: 'bell', vel: 0.05, gate: 0.9, notes: 'A6:3 C#7:3 E7:4 C#7:2 B6:4 | A6:3 C#7:3 D7:4 C#7:2 A6:4 | C#7:3 E7:3 F#7:4 E7:2 C#7:4 | B6:4 G#6:4 A6:4 B6:4' },
        pluckVerse: { inst: 'pluck', vel: 0.10, notes: 'F#5:4+8 A5:4+8 | D5:4+8 F#5:4+8 | A5:4+8 C#6:4+8 | B5:4+8 G#5:4+8' },
        leadBridge: { inst: 'lead', vel: 0.07, notes: 'D6:6+8 C#6:6+8 | A5:6+8 D6:6+8 | C#6:6+8 E6:6+8 | F6:6+8 G#6:6+8' },
        drumsDrop: {
          tracks: [
            { inst: 'kick', vel: 0.50, duck: { bus: 'pump', depth: 0.75, release: 0.375 }, grid: 'x...x...x...x...' },
            { inst: 'snare', vel: 0.22, grid: '....x.......x...' },
            { inst: 'clap', vel: 0.16, grid: '....x.......x...' },
            { inst: 'hat', vel: 0.11, grid: '..x...x...x...x.' },
          ],
        },
        drumsVerseLight: {
          tracks: [
            { inst: 'kick', vel: 0.30, grid: 'x.......x.......' },
            { inst: 'hat', vel: 0.06, durSec: 0.06, grid: '..x...x...x...x.' },
          ],
        },
        buildRoll: {
          tracks: [
            { inst: 'kick', vel: 0.42, grid: 'x...x...x...x... | x...x...x...x... | x...x...x...x... | x...x...x...x...' },
            { inst: 'snare', vel: 0.18, durSec: 0.10, softVel: 0.11, accentVel: 0.28, grid: 'o...o...o...o... | o.o.o.o.x.x.x.x. | xxxxxxxxxxxxxxxx | xxxxxxxxXXXXXXXX' },
          ],
        },
        riser4Bar: { inst: 'riser', vel: 0.16, dur: 64, grid: 'x............... | ................ | ................ | ................' },
        riser2Bar: { inst: 'riser', vel: 0.14, dur: 32, grid: 'x............... | ................' },
        edmFill: { inst: 'snare', vel: 0.24, softVel: 0.16, accentVel: 0.32, grid: '............ooxX' },
        crashHit: { inst: 'crash', vel: 0.11, grid: 'x...............' },
      },
      sections: [
        { name: 'hookIntro', bars: 4, tracks: ['dropPadMain', 'bassDrop', 'drumsDrop', 'leadDrop', { pattern: 'crashHit', fromBar: 0, toBar: 1 }, { pattern: 'edmFill', fromBar: 3, toBar: 4 }] },
        { name: 'verseA', bars: 8, tracks: ['softPadMain', 'bassSubMain', 'pianoMain', 'pluckVerse', { pattern: 'drumsVerseLight', fromBar: 4, toBar: 8 }] },
        { name: 'verseB', bars: 4, tracks: ['softPadMain', 'bassDrop', 'buildRoll', 'riser4Bar', 'pluckVerse'] },
        { name: 'chorusA', bars: 8, tracks: ['dropPadMain', 'bassDrop', 'drumsDrop', 'leadDrop', { pattern: 'crashHit', fromBar: 0, toBar: 1 }, { pattern: 'edmFill', fromBar: 7, toBar: 8 }] },
        { name: 'bridge', bars: 4, tracks: ['softPadBridge', 'bassSubBridge', 'pianoBridge', 'leadBridge', { pattern: 'riser2Bar', fromBar: 2, toBar: 4 }, { pattern: 'edmFill', fromBar: 3, toBar: 4 }] },
        { name: 'chorusFinal', bars: 8, tracks: ['dropPadMain', 'bassDrop', 'drumsDrop', 'leadDrop', 'bellFinal', { pattern: 'crashHit', fromBar: 0, toBar: 1 }, { pattern: 'edmFill', fromBar: 7, toBar: 8 }] },
      ],
    },
  });
}(typeof window !== 'undefined' ? window : globalThis));
