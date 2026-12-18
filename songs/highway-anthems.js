(function (rootScope) {
  'use strict';

  const E5 = '[E3,B3,E4]';
  const B5 = '[B2,F#3,B3]';
  const CS5 = '[C#3,G#3,C#4]';
  const A5 = '[A2,E3,A3]';

  function makeBassBar(noteName) {
    return [
      noteName + ':1.7+2@0.28',
      noteName + ':1.4+2@0.20',
      noteName + ':1.6+2@0.24',
      noteName + ':1.4+2@0.20',
      noteName + ':1.7+2@0.27',
      noteName + ':1.4+2@0.20',
      noteName + ':1.6+2@0.24',
      noteName + ':1.5+2@0.22',
    ].join(' ');
  }

  function makeMutedChugBar(chordText) {
    return [
      chordText + ':0.95+2@0.20',
      chordText + ':0.5+2@0.11',
      chordText + ':0.55+2@0.12',
      chordText + ':0.95+2@0.19',
      chordText + ':0.5+2@0.11',
      chordText + ':0.55+2@0.12',
      chordText + ':0.95+2@0.19',
      chordText + ':0.55+2@0.13',
    ].join(' ');
  }

  function makeChorusChordBar(chordText) {
    return [
      chordText + ':6.8+6@0.18',
      chordText + ':1.9+2@0.14',
      chordText + ':5.9+6@0.18',
      chordText + ':1.9+2@0.14',
    ].join(' ');
  }

  rootScope.AudioEngine.registerSong({
    id: 'highway-anthems',
    title: 'Highway Anthems',
    style: 'Pop-Rock / Classic Rock',
    keyLabel: 'E major',
    synthesisSummary: 'String-score DSP kernel: sustained bent/vibrato lead + 4x12 cab EQ, accented palm-mute verse chugs, ringing I-V-vi-IV chorus chords, picked Karplus bass, modal rock kit',
    metrics: { engineHash: 'faf9387f', songHash: '2a27286b', integratedLufs: -8.6, maxMomentaryLufs: -6.1, bandPower: [[88, 99, 61], [91, 99, 60], [94, 100, 61], [89, 100, 63], [78, 83, 55], [80, 92, 56], [78, 83, 56], [87, 89, 57], [78, 83, 56], [80, 91, 56], [78, 83, 54], [88, 90, 61], [78, 83, 56], [80, 92, 55], [78, 83, 56], [88, 90, 62], [89, 100, 64], [91, 99, 60], [94, 100, 59], [88, 99, 61], [89, 100, 60], [92, 99, 60], [94, 100, 60], [89, 100, 64], [83, 97, 48], [74, 96, 48], [89, 99, 59], [89, 99, 64], [89, 99, 63], [92, 100, 60], [94, 100, 58], [88, 100, 61], [89, 100, 59], [92, 100, 60], [94, 100, 59], [88, 100, 64]] },
    reverbSend: 0.22,
    delaySend: 0.08,
    instruments: {
      bass: { preset: 'plucked-bass', busGain: 0.107 },
      rhythmMuted: { preset: 'palm-muted-rhythm', pan: -0.3, busGain: 0.183 },
      rhythmOpen: { preset: 'overdriven-rhythm', pan: -0.25, busGain: 0.219 },
      lead: { preset: 'overdriven-lead', pan: 0.26, busGain: 0.176 },
      kick: { preset: 'modal-kick', busGain: 0.877 },
      snare: { preset: 'modal-snare' },
      hat: { preset: 'closed-hat', pan: 0.25 },
      tom: { preset: 'modal-tom', busGain: 0.892 },
      crash: { preset: 'noise-crash', pan: 0.3 },
    },
    score: {
      bpm: 128,
      swing: 0,
      jitterSeconds: 0.004,
      patterns: {
        bassChorus: {
          inst: 'bass',
          vel: 0.24,
          play: [makeBassBar('E2'), makeBassBar('B1'), makeBassBar('C#2'), makeBassBar('A1')].join(' | '),
        },
        bassVerse: {
          inst: 'bass',
          vel: 0.24,
          play: [makeBassBar('E2'), makeBassBar('A1'), makeBassBar('E2'), makeBassBar('B1')].join(' | '),
        },
        bassBridgeWhole: { inst: 'bass', vel: 0.25, play: 'C#2:14+16 | A1:14+16 | B1:14+16 | B1:14+16' },
        bassBridge8: {
          inst: 'bass',
          vel: 0.24,
          play: [makeBassBar('C#2'), makeBassBar('A1'), makeBassBar('B1'), makeBassBar('B1')].join(' | '),
        },
        gtrVerse: {
          inst: 'rhythmMuted',
          strum: 0.006,
          vel: 0.14,
          play: [makeMutedChugBar(E5), makeMutedChugBar(A5), makeMutedChugBar(E5), makeMutedChugBar(B5)].join(' | '),
        },
        gtrChorus: {
          inst: 'rhythmOpen',
          strum: 0.012,
          vel: 0.17,
          play: [makeChorusChordBar(E5), makeChorusChordBar(B5), makeChorusChordBar(CS5), makeChorusChordBar(A5)].join(' | '),
        },
        gtrBridgeWhole: { inst: 'rhythmOpen', strum: 0.014, vel: 0.17, play: CS5 + ':15+16 | ' + A5 + ':15+16 | ' + B5 + ':15+16 | ' + B5 + ':15+16' },
        gtrBridgeChorus: {
          inst: 'rhythmOpen',
          strum: 0.012,
          vel: 0.17,
          play: [makeChorusChordBar(CS5), makeChorusChordBar(A5), makeChorusChordBar(B5), makeChorusChordBar(B5)].join(' | '),
        },
        leadMain: {
          inst: 'lead',
          strum: 0.009,
          vel: 0.19,
          gate: 0.94,
          play:
            '[B4,E5]:3.6+4@0.20 [B4,D#5]:1.8+2@0.16 [G#4,C#5]:3.6+4@0.19 [G#4,B4]:4.2+6@0.18 | ' +
            '[G#4,C#5]:3.6+4@0.19 [B4,E5]:3.6+4@0.20 [B4,D#5]:6.2+8@0.21 | ' +
            '[C#5,F#5]:3.6+4@0.21 [B4,E5]:1.8+2@0.16 [B4,D#5]:3.6+4@0.19 [G#4,C#5]:4.2+6@0.18 | ' +
            '[F#4,B4]:5.6+6@0.19 [G#4,C#5]:1.8+2@0.17 [B4,E5]:6.4+8@0.22',
        },
        leadFinalOct: {
          inst: 'lead',
          strum: 0.009,
          vel: 0.11,
          gate: 0.94,
          play:
            '[B5,E6]:3.6+4@0.11 [B5,D#6]:1.8+2@0.09 [G#5,C#6]:3.6+4@0.11 [G#5,B5]:4.2+6@0.10 | ' +
            '[G#5,C#6]:3.6+4@0.11 [B5,E6]:3.6+4@0.11 [B5,D#6]:6.2+8@0.12 | ' +
            '[C#6,F#6]:3.6+4@0.12 [B5,E6]:1.8+2@0.09 [B5,D#6]:3.6+4@0.11 [G#5,C#6]:4.2+6@0.10 | ' +
            '[F#5,B5]:5.6+6@0.11 [G#5,C#6]:1.8+2@0.10 [B5,E6]:6.4+8@0.12',
        },
        leadVerse: {
          inst: 'lead',
          strum: 0.009,
          vel: 0.19,
          gate: 0.94,
          play: '.16 | [G#4,C#5]:3.8+8@0.19 [F#4,B4]:5.6+8@0.18 | .16 | [B4,D#5]:3.8+8@0.19 [B4,E5]:5.8+8@0.20',
        },
        leadBridge: {
          inst: 'lead',
          strum: 0.009,
          vel: 0.20,
          gate: 0.94,
          play:
            '[E5,G#5]:5.8+8@0.20 [D#5,F#5]:5.8+8@0.19 | ' +
            '[B4,E5]:5.8+8@0.20 [E5,A5]:5.8+8@0.21 | ' +
            '[C#5,F#5]:5.8+8@0.20 [F#5,B5]:5.8+8@0.21 | ' +
            '[G#5,C#6]:5.8+8@0.21 [F#5,B5]:5.8+8@0.20',
        },
        drumsVerse: {
          tracks: [
            { inst: 'kick', vel: 0.58, play: 'x.......x.x.....' },
            { inst: 'snare', vel: 0.44, play: '....x.......x...' },
            { inst: 'hat', vel: 0.10, play: 'x.x.x.x.x.x.x.x.' },
          ],
        },
        drumsChorus: {
          tracks: [
            { inst: 'kick', vel: 0.60, play: 'x.....x.x.....x.' },
            { inst: 'snare', vel: 0.45, play: '....x.......x...' },
            { inst: 'hat', vel: 0.09, durSec: 0.13, play: 'x.x.x.x.x.x.x.x.' },
          ],
        },
        rockFill: {
          tracks: [
            { inst: 'tom', vel: 0.43, pan: -0.35, play: '............x...' },
            { inst: 'tom', vel: 0.43, pan: 0, play: '.............x..' },
            { inst: 'tom', vel: 0.38, pan: 0.35, play: '..............x.' },
            { inst: 'snare', vel: 0.46, softVel: 0.35, play: '..............ox' },
          ],
        },
        crashHit: { inst: 'crash', vel: 0.14, play: 'x...............' },
      },
      sections: [
        { name: 'hookIntro', bars: 4, tracks: ['bassChorus', 'gtrChorus', 'drumsChorus', 'leadMain', { pattern: 'crashHit', fromBar: 0, toBar: 1 }, { pattern: 'rockFill', fromBar: 3, toBar: 4 }] },
        { name: 'verseA', bars: 8, tracks: ['bassVerse', 'gtrVerse', 'drumsVerse', 'leadVerse', { pattern: 'rockFill', fromBar: 7, toBar: 8 }] },
        { name: 'verseB', bars: 4, tracks: ['bassVerse', 'gtrVerse', 'drumsVerse', 'leadVerse', { pattern: 'rockFill', fromBar: 3, toBar: 4 }] },
        { name: 'chorusA', bars: 8, tracks: ['bassChorus', 'gtrChorus', 'drumsChorus', 'leadMain', { pattern: 'crashHit', fromBar: 0, toBar: 1 }, { pattern: 'rockFill', fromBar: 7, toBar: 8 }] },
        { name: 'bridge', bars: 4, tracks: [{ pattern: 'bassBridgeWhole', fromBar: 0, toBar: 2 }, { pattern: 'bassBridge8', fromBar: 2, toBar: 4 }, { pattern: 'gtrBridgeWhole', fromBar: 0, toBar: 2 }, { pattern: 'gtrBridgeChorus', fromBar: 2, toBar: 4 }, { pattern: 'drumsChorus', fromBar: 2, toBar: 4 }, 'leadBridge', { pattern: 'rockFill', fromBar: 3, toBar: 4 }] },
        { name: 'chorusFinal', bars: 8, tracks: ['bassChorus', 'gtrChorus', 'drumsChorus', 'leadMain', 'leadFinalOct', { pattern: 'crashHit', fromBar: 0, toBar: 1 }, { pattern: 'rockFill', fromBar: 7, toBar: 8 }] },
      ],
    },
  });
}(typeof window !== 'undefined' ? window : globalThis));
