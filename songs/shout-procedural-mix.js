(function (rootScope) {
  'use strict';

  const instruments = {
    shaker: { preset: 'loose-shaker', pan: -0.41 },
    triangle: { preset: 'triangle-open', pan: 0.35 },
    shortTriangle: { preset: 'triangle-short', pan: 0.35 },
    mutedTriangle: { preset: 'triangle-muted', pan: 0.32 },
    highBell: { preset: 'agogo-high', pan: 0.3 },
    lowBell: { preset: 'agogo-low', pan: -0.14 },
    kick: { preset: 'punch-kick' },
    snare: { preset: 'room-snare', pan: 0.04 },
    hat: { preset: 'modal-hat', pan: -0.16 },
    bassG: { preset: 'drone-bass-g' },
    bassEb: { preset: 'drone-bass-e-flat' },
    bassC: { preset: 'drone-bass-c' },
    reed: { preset: 'reed-pad', pan: -0.46 },
    glass: { preset: 'glass-pad', pan: 0.43 },
    pulseBass: { preset: 'pulse-bass' },
    octave: { preset: 'octave-bass' },
    strings: { preset: 'string-pad', pan: -0.38 },
    keys: { preset: 'muted-keys', pan: 0.34 },
    lead: { preset: 'electric-lead-direct', busGain: 0.675 },
    brass: { preset: 'soft-horn', pan: -0.16 },
    chime: { preset: 'fm-chime', pan: -0.31 },
    agogo4: { preset: 'agogo-pitched', pan: -0.32 },
    tom: { preset: 'pitched-tom' },
    crash: { preset: 'metal-crash', pan: 0.42 },
  };

  // Percussion transcription at 12,252 ticks per quarter note. Keep the note-offs
  // and the differences between strong and returning strokes.
  // Percussion transcription. The written lengths and loudness keep the note-offs
  // and the differences between strong and returning strokes.
  const percussion = (shakerLevel, metalLevel) => ({ tracks: [
    { inst: 'shaker', level: shakerLevel, vel: .3645, dur: .97, play:
      'x@.8531 x@.4047 x@.8622 x@.4128 x@.8531 x@.3885 x@.8622 x x@.8622 x@.4128 x@.8259 x x@.8622 x@.4047 x@.8169 x@.3966 | ' +
      'x@.8259 x@.3966 x@.8713 x@.4128 x@.8259 x x@.8259 x x@.9078 x@.4209 x@.8986 x@.4128 x@.781 x@.4047 x@.835 x' },
    { inst: 'triangle', level: metalLevel, vel: .6299, play: 'x:1+6@.622 x:1.91+10 | x:1+6 x:1.91+4 x:1+3 x:1+3@.6457' },
    { inst: 'shortTriangle', level: metalLevel, accentVel: .5984, vel: .5906, softVel: .5748, dur: 1.84, play:
      '...X......o..x.. | ...o............' },
    { inst: 'mutedTriangle', level: metalLevel, vel: .4331, dur: .97, play:
      '. x@.4016 .3 x .3 x .2 x .2 x@.4488 | . x@.4252 .2 x@.4567 .4 x@.4409 . x@.4567 .2 x@.4409 .' },
    { inst: 'highBell', level: metalLevel, vel: .9291, play: '.16 | .8 x:.985+1 x:.985+1@.9213 x:3.36+6@.9528' },
    { inst: 'lowBell', level: metalLevel, vel: .8031, play: '.16 | .11 x:.99+1 x:3.95+4@.8268' },
  ] });

  rootScope.AudioEngine.registerSong({
    id: 'shout-procedural-mix', title: 'Shout (Procedural Mix)', keyLabel: 'G minor',
    description: 'A percussion opening, syncopated bass and bright keys lead into a stripped-back synth break and a clean electric guitar solo.',
    metrics: { engineHash: 'faf9387f', songHash: '3c34dab6', integratedLufs: -12.2, maxMomentaryLufs: -9.2, bandPower: [[0, 52, 78], [11, 76, 81], [0, 53, 79], [12, 77, 81], [96, 90, 77], [97, 90, 78], [98, 86, 77], [98, 88, 79], [98, 86, 77], [98, 87, 79], [96, 90, 78], [96, 91, 79], [97, 91, 77], [97, 92, 79], [98, 87, 77], [98, 89, 79], [99, 86, 78], [99, 87, 79], [97, 91, 77], [96, 92, 79], [97, 92, 77], [97, 92, 79], [94, 90, 77], [95, 92, 79], [97, 93, 77], [97, 93, 79], [94, 90, 77], [94, 92, 79], [96, 92, 77], [96, 91, 79], [97, 90, 77], [97, 90, 79], [99, 90, 77], [100, 89, 79], [97, 91, 77], [97, 89, 79], [94, 91, 75], [96, 89, 76], [93, 91, 74], [96, 89, 76], [93, 92, 75], [96, 90, 77], [94, 92, 75], [94, 89, 76], [95, 95, 77], [95, 95, 78], [96, 95, 77], [96, 95, 78], [97, 95, 77], [98, 95, 78], [96, 97, 77], [97, 92, 77], [96, 92, 78], [96, 93, 79], [96, 91, 77], [96, 92, 79], [99, 92, 78], [100, 90, 79], [96, 93, 77], [96, 92, 77]] },
    reverbSend: .36,
    delaySend: .26,
    instruments,
    score: {
      bpm: 98,
      patterns: {
        intro: percussion(1, 1),
        percussion: percussion(.66, .83),
        kit: { tracks: [
          { inst: 'kick', vel: .188, durSec: .124, play: 'x.x...x.x.......' },
          { inst: 'snare', vel: .455, durSec: .201, play: '....x.......x...' },
          { inst: 'hat', vel: .176, durSec: .097, late: 2, play: '..x...x...x...x.' },
        ] },
        breakKit: { tracks: [
          { inst: 'kick', level: .66, vel: .188, durSec: .124, play: 'x.x...x.x.......' },
          { inst: 'snare', level: .66, vel: .455, durSec: .201, play: '....x.......x...' },
        ] },
        breakHat: { inst: 'hat', level: .66, vel: .176, durSec: .097, late: 2, play: '..x...x...x...x.' },
        breakFill: { tracks: [
          { inst: 'kick', level: .66, vel: .188, durSec: .124, play: 'x.x...x.x.......' },
          { inst: 'snare', level: .66, vel: .455, durSec: .201, play: '....x...........' },
          { inst: 'hat', level: .66, vel: .176, durSec: .097, late: 2, play: '..x...x...x.....' },
          { inst: 'tom', vel: .176, dur: 1.36, play: '.12 E3=.4 D3@.188=.14 B2@.2=-.12 G2@.212=-.38' },
        ] },
        soloKit: { tracks: [
          { inst: 'kick', level: .92, vel: .188, durSec: .124, play: 'x.x...x.x.......' },
          { inst: 'snare', level: .92, vel: .455, durSec: .201, play: '....x.......x...' },
          { inst: 'hat', level: .92, vel: .176, durSec: .097, late: 2, play: '..x...x...x...x.' },
        ] },
        soloFill: { tracks: [
          { inst: 'kick', level: .92, vel: .188, durSec: .124, play: 'x.x...x.x.......' },
          { inst: 'snare', level: .92, vel: .455, durSec: .201, play: '....x...........' },
          { inst: 'hat', level: .92, vel: .176, durSec: .097, late: 2, play: '..x...x...x.....' },
          { inst: 'tom', vel: .176, dur: 1.36, play: '.12 E3=.4 D3@.188=.14 B2@.2=-.12 G2@.212=-.38' },
        ] },
        // The last bar stops before its second backbeat.
        finalStop: { tracks: [
          { inst: 'kick', vel: .188, durSec: .124, play: 'x.x...x.x.......' },
          { inst: 'snare', vel: .455, durSec: .201, play: '....x...........' },
          { inst: 'hat', vel: .176, durSec: .097, late: 2, play: '..x...x.........' },
        ] },
        crash: { inst: 'crash', vel: .092, durSec: .87, play: 'x...............' },
        finalCrash: { inst: 'crash', vel: .124, durSec: .87, play: 'x...............' },
        // The G carries over the eight-bar boundary. The most prominent overtone
        // moves from the fifth harmonic to its octave during the second pass.
        harmony: { tracks: [
          { inst: 'bassG', vel: .154, play: 'G1:32+16 | .80 | G1:64+16 | .112 | G1:32+16 | .16' },
          { inst: 'reed', vel: .103, play:
            'G2:32+16 | .16 | Eb2:32+16 | .16 | C2:32+16 | .16 | G2:64+16 | .48 | Eb2:32+16 | .16 | C2:32+16 | .16 | ' +
            'G2:32+16 | .16' },
          { inst: 'glass', vel: .029, play:
            'B4-13.69c:32+0@.055 D3:32+16 | .16 | G3-13.69c:32+0@.084 Bb2:32+16 | .16 | E3-13.69c:32+0@.068 G2:32+16 | ' +
            '.16 | B4-13.69c:64+0@.057 D3:64+0 D5:32+16@.037 | .16 | D5:32+16@.052 | .16 | ' +
            'G4-13.69c:32+0@.069 Bb2:32+16 | .16 | E3-13.69c:32+0@.068 G2:32+16 | .16 | ' +
            'B4-13.69c:32+0@.055 D3:32+0 D5:32+16@.041 | .16' },
          { inst: 'bassEb', vel: .154, play: '.32 | Eb1:32+16 | .80' },
          { inst: 'bassC', vel: .154, play: '.64 | C1:32+16 | .48' },
        ] },
        // The verse bass has a bright octave and a short low pulse just after
        // the first backbeat. The kick stays on the same four hits as the chorus.
        // Two-bar changes, with the common G and D ringing above both roots.
        // The offbeat G answers short upper-register chords.
        verse: { tracks: [
          { inst: 'octave', vel: .115, play:
            'Bb2:10.9+11 Bb2:4.85+5@.0759 | Bb2:10.9+11 Bb2:4.85+5@.0759 | C3:10.9+11@.085 C3:4.85+5@.0561 | ' +
            'C3:10.9+11@.085 C3:4.85+5@.0561 | Bb2:10.9+11 Bb2:4.85+5@.0759 | Bb2:10.9+11 Bb2:4.85+5@.0759 | ' +
            'C3:10.9+11@.085 C3:4.85+5@.0561 | C3:10.9+11@.085 C3:3+5@.0561' },
          { inst: 'pulseBass', vel: .113, play:
            'Bb1:1.5+2 Bb1:1.3+3@.084 Bb1:.9+1@.139 Bb1:1.1+2@.076 Bb1:2.6+8@.129 | ' +
            'Bb1:1.5+2 Bb1:1.3+3@.084 Bb1:.9+1@.139 Bb1:1.1+2@.076 Bb1:2.6+8@.129 | ' +
            'C2:1.5+2 C2:1.3+3@.084 C2:.9+1@.139 C2:1.1+2@.076 C2:2.6+8@.129 | ' +
            'C2:1.5+2 C2:1.3+3@.084 C2:.9+1@.139 C2:1.1+2@.076 C2:2.6+8@.129' },
          { inst: 'strings', vel: .06, play:
            'F3:32+0@.079 Bb3:32+0@.043 D4:32+0@.067 F4:32+16@.074 | .16 | G3:32+0@.051 C4:32+0 E4:32+0 G4:32+16@.055 | ' +
            '.16 | F3:32+0@.079 Bb3:32+0@.043 D4:32+0@.067 F4:32+16@.074 | .16 | ' +
            'G3:30.5+0@.051 C4:30.5+0 E4:30.5+0 G4:30.5+16@.055 | .16' },
          { inst: 'glass', vel: .061, play:
            'F4:15.9+16 | Bb4:15.8+16@.045 | E4:15.9+16 | E5:15.8+16@.045 | F4:15.9+0 D5:31.8+16@.039 | ' +
            'Bb4:15.8+16@.045 | E4:15.9+0 D5:30+16@.039 | E5:14+16@.045' },
          { inst: 'keys', vel: .067, play:
            'F4:1.8+2@.058 G4:1.72+2@.083&11 C5:1.86+2@.082 G4:1.72+0&11 D5:3.75+2@.074 F4:1.8+2@.046 G4:1.72+2&11 D5:1.95+2@.055 G4:1.72+2&11 | ' +
            'F4:1.8+2@.058 G4:1.72+2@.083&11 C5:1.86+2@.082 G4:1.72+0&11 D5:3.75+2@.074 F4:1.8+2@.046 G4:1.72+2&11 Bb4:1.95+2@.055 G4:1.72+0&11 Bb4:1.4+2@.036 | ' +
            'F4:1.8+2@.058 G4:1.72+2@.083&11 C5:1.86+2@.082 G4:1.72+0&11 D5:3.75+2@.074 F4:1.8+2@.046 G4:1.72+2&11 D5:1.95+2@.055 G4:1.72+2&11 | ' +
            'F4:1.8+2@.058 G4:1.72+2@.083&11 C5:1.86+2@.082 G4:1.72+0&11 D5:3.75+2@.074 F4:1.8+2@.046 G4:1.72+2&11 D5:1.95+2@.055 G4:1.72+0&11 F4:1.4+2@.036 | ' +
            'F4:1.8+2@.058 G4:1.72+2@.083&11 C5:1.86+2@.082 G4:1.72+0&11 D5:3.75+2@.074 F4:1.8+2@.046 G4:1.72+2&11 D5:1.95+2@.055 G4:1.72+2&11 | ' +
            'F4:1.8+2@.058 G4:1.72+2@.083&11 C5:1.86+2@.082 G4:1.72+0&11 D5:3.75+2@.074 F4:1.8+2@.046 G4:1.72+2&11 Bb4:1.95+2@.055 G4:1.72+0&11 Bb4:1.4+2@.036 | ' +
            'F4:1.8+2@.058 G4:1.72+2@.083&11 C5:1.86+2@.082 G4:1.72+0&11 D5:3.75+2@.074 F4:1.8+2@.046 G4:1.72+2&11 D5:1.95+2@.055 G4:1.72+2&11 | ' +
            'F4:1.8+2@.058 G4:1.72+2@.083&11 C5:1.86+2@.082 G4:1.72+0&11 D5:3.75+2@.074 F4:1.8+2@.046 G4:1.72+2&11 D5:1.95+2@.055 G4:1.72+0&11 F4:1.4+2@.023' },
        ] },
        // Eight-bar backing for each return to G. Shorter low notes leave
        // a pocket after beat three for the tune and the two bells.
        backing: { tracks: [
          { inst: 'octave', vel: .104, dur: 10.9, play: 'G2 .15 | G2 .15 | Eb2 .15 | Eb2 .15 | C2 .15 | C2 .15 | G2 .15 | G2 .15' },
          { inst: 'pulseBass', vel: .103, play:
            'G2:1.74+2 G2:2.45+4@.077 G2:1.7+2@.094 G2:2.8+6@.115 D3:1.15+2@.045 | ' +
            'G2:1.74+2 G2:2.45+4@.077 G2:1.7+2@.094 G2:2.8+6@.115 D3:1.15+2@.045 | ' +
            'Eb2:1.74+2 Eb2:2.45+4@.077 Eb2:1.7+2@.094 Eb2:2.8+6@.115 Bb2:1.15+2@.045 | ' +
            'Eb2:1.74+2 Eb2:2.45+4@.077 Eb2:1.7+2@.094 Eb2:2.8+6@.115 Bb2:1.15+2@.045 | ' +
            'C2:1.74+2 C2:2.45+4@.077 C2:1.7+2@.094 C2:2.8+6@.115 G2:1.15+2@.045 | ' +
            'C2:1.74+2 C2:2.45+4@.077 C2:1.7+2@.094 C2:2.8+6@.115 G2:1.15+2@.045 | ' +
            'G2:1.74+2 G2:2.45+4@.077 G2:1.7+2@.094 G2:2.8+6@.115 D3:1.15+2@.045 | ' +
            'G2:1.74+2 G2:2.45+4@.077 G2:1.7+2@.094 G2:2.8+8@.115' },
          { inst: 'reed', vel: .067, play:
            'G2:14.8+16 | G2:14.8+16 | Eb2:14.8+16 | Eb2:14.8+16 | C2:14.8+16 | C2:14.8+16 | G2:14.8+16 | G2:10.6+16' },
        ] },
        pads: { tracks: [
          { inst: 'keys', vel: .048, dur: 1.65, late: 12, play:
            '.2 G4@.061 .3 G4 .3 G4 .3 G4 . | .2 G4@.061 .3 G4 .3 G4 .3 G4 . | .2 G4@.061 .3 G4 .3 G4 .3 G4 . | ' +
            '.2 G4@.061 .3 G4 .3 G4 .3 G4 . | .2 G4@.061 .3 G4 .3 G4 .3 G4 . | .2 G4@.061 .3 G4 .3 G4 .3 G4 . | ' +
            '.2 G4@.061 .3 G4 .3 G4 .3 G4 . | .2 G4@.061 .3 G4 .3 G4 .5' },
          { inst: 'strings', vel: .049, play:
            'G3:31.7+0 Bb3:31.7+0@.053&9 D4:31.7+0@.057&18 F4:31.7+16@.061&27 | .16 | ' +
            'Eb3:31.7+0 Bb3:31.7+0@.053&9 Eb4:31.7+0@.057&18 G4:31.7+16@.061&27 | .16 | ' +
            'C3:31.7+0 G3:31.7+0@.053&9 C4:31.7+0@.057&18 E4:31.7+16@.061&27 | .16 | ' +
            'D3:27.4+0 G3:27.4+0@.053&9 Bb3:27.4+0@.057&18 D4:27.4+16@.061&27 | .16' },
          { inst: 'glass', vel: .041, play:
            'G4:31.4+0 D5:31.5+16@.031 | .16 | Bb4:31.4+0 D5:31.5+16@.031 | .16 | G4:31.4+0 D5:31.5+16@.031 | .16 | ' +
            'G4:27.3+0 D5:27+16@.031 | .16' },
        ] },
        // The sustained glass notes are independent of the horn phrasing.
        // The F-G-C-D figure in the later choruses, voiced an octave down, leaves
        // the answering bars open for the glass and the final guitar fills.
        hook: { tracks: [
          { inst: 'glass', vel: .071, play:
            'G3:5.2+8 G3:5.6+8 | .6 D4:5.4+10 | .16 | .6 D4:4.7+10 | G3:8.2+16 | .6 G3:4.5+10 | G3:9.6+16 | .16' },
          { inst: 'brass', vel: .077, late: 14, bendSec: .092, play:
            'F3:1.61+2@.062&21 G3:1.84+2@.085 C4:1.97+2&6 D4-18c>D4:5.45+10@.104 | ' +
            '.4 Bb3:1.78+2@.068&6 F3:2.82+10@.057 | ' +
            'F3:1.59+2@.064&21 G3:1.95+2@.081 C4:2.21+3&6 D4-11c>D4~.079:4.18+9@.093 | ' +
            '.8 D4:2.91+4@.073 C4:1.83+2@.066 Bb3:1.64+2@.057 | ' +
            'F3:1.76+2@.061&21 G3:1.86+2@.084 C4:1.98+2@.079&6 D4-22c>D4~.118:5.74+6@.107 Bb3:1.84+2@.079 G3:2.93+2@.069 | ' +
            '.16 | F3:1.73+2@.06&21 G3:1.91+2@.081 C4:1.78+2@.075&6 D4-14c>D4~.096:6.87+10@.096 | .16' },
        ] },
        // A two-bar figure from the quieter passage around 3:02. The first
        // bar hangs on G and the second answers with a moving bass.
        breakdown: { tracks: [
          { inst: 'pulseBass', vel: .124, play:
            'G2:2.1+7 D2:2.65+3 G2:3.75+6 | .3 D2:1.84+2 F2:1.78+2 G2:2.84+3 D2:.81+1 C2:.84+1 F2:1.15+1 G2:2.35+3 | ' +
            'G2:2.1+7 D2:2.65+3 G2:3.75+6 | .3 D2:1.84+2 F2:1.78+2 G2:2.84+3 D2:.81+1 C2:.84+1 F2:1.15+1 G2:2.35+3 | ' +
            'G2:2.1+7 D2:2.65+3 G2:3.75+6 | .3 D2:1.84+2 F2:1.78+2 G2:2.84+3 D2:.81+1 C2:.84+1 F2:1.15+1 G2:2.35+3 | ' +
            'G2:2.1+7 D2:2.65+3 G2:3.75+6 | .3 D2:1.84+2 F2:1.78+2 G2:2.84+9' },
          { inst: 'octave', vel: .078, play:
            'G2:2.1+7 D2:2.65+3 G2:3.75+6 | .3 D2:1.84+2 F2:1.78+2 G2:2.84+3 D2:.81+1 C2:.84+1 F2:1.15+1 G2:2.35+3 | ' +
            'G2:2.1+7 D2:2.65+3 G2:3.75+6 | .3 D2:1.84+2 F2:1.78+2 G2:2.84+3 D2:.81+1 C2:.84+1 F2:1.15+1 G2:2.35+3 | ' +
            'G2:2.1+7 D2:2.65+3 G2:3.75+6 | .3 D2:1.84+2 F2:1.78+2 G2:2.84+3 D2:.81+1 C2:.84+1 F2:1.15+1 G2:2.35+3 | ' +
            'G2:2.1+7 D2:2.65+3 G2:3.75+6 | .3 D2:1.84+2 F2:1.78+2 G2:2.84+9' },
          { inst: 'keys', vel: .116, play:
            'D5:1 C5:.92+1@.094 D5:1.05+1@.112 G4:11.2+12@.138 Bb4:.94+1@.083 | ' +
            'C5:2.6+4@.105 C5:2.64+3@.093 Bb4:.83+1@.081 C5:.89+1@.095 D5:.97+1 Bb4:1.96+3@.107 G4:.93+1@.08 Bb4:1.62+2@.084' },
          { inst: 'agogo4', vel: .114, dur: 1.42, late: 17, play:
            'Eb6 .6 Bb5@.096 C#6 Bb5@.096 Eb6 .5 | .2 Ab5 Bb5@.096 . C#6@.096 . Eb6@.096 .2 Bb5 . C#6 Eb6@.096 .2' },
          { inst: 'glass', vel: .057, play: '.64 | .3 G5:8.1+13 | .7 C5:7.5+9@.062 | .3 G5:8.1+13 | .7 C5:7.5+9@.062' },
          { inst: 'strings', vel: .049, play: '.80 | D4:14.3+16 | .16 | D4:14.3+16' },
        ] },
        // The solo follows the first eight bars of the guitar break (4:40).
        // The high Ds settle quickly. The last G has the widest hand movement.
        solo: { tracks: [
          { inst: 'lead', vel: .34, bendSec: .084, play:
            'F4:.92+1@.27 F4:1@.31&9 G4:1.78+2&9 C5:1.89+2@.32 C5>D5+25c~.028:7.9+8@.37%6 F4:1.85+2@.28&9 | ' +
            'F4:1.65+2@.28 G4:1.84+2@.32&9 A4>Bb4+16c~.063:4.53+5%4 G4:1.79+2@.28&9 Bb4-20c>Bb4+12c:4.69+5%6 | ' +
            'E5>F5-3c~.033:6.77+7@.353%5 Eb5:.95+1@.29&9 D5>D5-11c~.105:6.87+7@.388%4 C5:.95+1@.3&9 | ' +
            'Bb4>Bb4+15c~.065:7.55+8@.354%5 F4>F4+15c~.079:3.91+4@.323%3 C5:1.07+1@.264 F4:1.91+2@.29&9 G4:.93+1@.31&9 | ' +
            'F4:1.8+2@.29 G4:1.71+2@.32&9 C5:1.94+2@.344 C5>D5+28c~.022:6.15+7@.387%5 Bb4:1.08+1@.324&9 G4:1.81+2@.304&9 | ' +
            'F4:1.78+2@.283 G4:1.85+2@.312&9 C5:1.95+2@.333 C5>D5+35c~.031:5.9+6@.367%13 Bb4:1.75+2@.332 G4:1.92+2@.303&9 | ' +
            'F4:1.8+2@.302 G4:1.8+2@.307&9 D5:1.86+2@.344 G4:1.76+2@.311&9 D5:1.83+2@.353 G4:1.82+2@.318&9 D5:1.76+2@.358 G4:1.76+2@.307&9 | ' +
            'F5>G5+9c:15.61+16@.53%17' },
        ] },
        // A higher answer in the final chorus, with a rest on the last backbeat.
        finale: { tracks: [
          { inst: 'strings', vel: .034, dur: 14.7, play: 'G5 .15 | .16 | Bb5 .15 | .16 | G5 .15 | .16 | G5 .15 | .16' },
          { inst: 'chime', vel: .052, play:
            '.6 D5:2.6+4 G5:2.5+6@.047 | .16 | .6 D5:2.6+4 Bb5:2.5+6@.047 | .16 | .6 D5:2.6+4 G5:2.5+6@.047 | .16 | ' +
            '.6 D5:2.6+4 G5:2.5+6@.047 | .16' },
          { inst: 'glass', vel: .044, play: '.16 | D5:15+16 | .16 | F5:15+16 | .16 | D5:15+16 | .16 | D5:10+16' },
          { inst: 'lead', vel: .21, play:
            '.16 | .9 Bb4:1.8+2@.2 C5:1.84+2 D5:2.65+3@.24 | .16 | .10 F5:2.4+3@.22 D5:2.75+3@.245 | .10 G4:3.65+6 | ' +
            '.16 | .10 Bb4:1.8+2@.2 C5:1.75+2 D5:1.84+2@.23 | F5:3.9+4@.26 D5:2.8+3@.248 G4:4.15+9@.246' },
        ] },
      },
      sections: [
        { name: 'Intro', bars: 4, tracks: ['intro'] },
        { name: 'Chorus', bars: 16, tracks: ['percussion', 'kit', 'harmony'] },
        { name: 'verseA', bars: 8, tracks: ['percussion', 'kit', 'verse'] },
        { name: 'Chorus 2', bars: 8, tracks: ['percussion', 'kit', { pattern: 'crash', toBar: 1 }, 'backing', 'pads', 'hook'] },
        { name: 'Breakdown', bars: 8, tracks: ['percussion', { pattern: 'breakKit', toBar: 7 }, { pattern: 'breakHat', fromBar: 4, toBar: 7 }, { pattern: 'breakFill', fromBar: 7 }, 'breakdown'] },
        { name: 'Guitar solo', bars: 8, tracks: ['percussion', { pattern: 'soloKit', toBar: 7 }, { pattern: 'soloFill', fromBar: 7 }, { pattern: 'crash', toBar: 1 }, 'backing', 'pads', 'solo'] },
        { name: 'Final chorus', bars: 8, tracks: ['percussion', { pattern: 'kit', toBar: 7 }, { pattern: 'finalStop', fromBar: 7 }, { pattern: 'finalCrash', toBar: 1 }, { pattern: 'finalCrash', fromBar: 4, toBar: 5 }, 'backing', 'pads', 'hook', 'finale'] },
      ],
    },
  });
}(typeof window !== 'undefined' ? window : globalThis));
