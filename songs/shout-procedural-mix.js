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
  const events = [];
  function hit(inst, at, velocity, ticks) {
    events.push({ inst, at, vel: inst === 'shaker' ? (velocity / 127) ** 1.18 : velocity / 127, dur: ticks / 3063 });
  }
  [
    111,59,112,60,111,57,112,54,112,60,108,54,112,59,107,58,
    108,58,113,60,108,54,108,54,117,61,116,60,103,59,109,54,
  ].forEach((velocity, at) => hit('shaker', at, velocity, 2971));
  [
    [0,79,3063], [3,76,5636], [6,80,5850], [10,73,5636], [13,75,5636],
    [16,80,3063], [19,73,5636], [22,80,5850], [26,80,3063], [29,82,3063],
  ].forEach(([at,v,ticks]) => hit(v < 77 ? 'shortTriangle' : 'triangle', at, v, ticks));
  [
    [1,51], [5,55], [9,55], [12,55], [15,57],
    [17,54], [20,58], [25,56], [27,58], [30,56],
  ].forEach(([at,v]) => hit('mutedTriangle', at, v, 2971));
  hit('highBell', 24, 118, 3017);
  hit('highBell', 25, 117, 3017);
  hit('highBell', 26, 121, 10292);
  hit('lowBell', 27, 102, 3032);
  hit('lowBell', 28, 105, 12099);

  const kit = [];
  function drum(inst, at, vel, durSec, graceOffset = 0) {
    kit.push({ inst, at, vel, durSec, graceOffset });
  }
  for (const step of [0,2,6,8]) drum('kick', step, .188, .124);
  for (const step of [4,12]) drum('snare', step, .455, .201);
  for (const step of [2,6,10,14]) drum('hat', step, .176, .097, .002);

  const chords = [];
  function sustain(inst, at, note, vel, dur) {
    chords.push({ inst, at, note, vel, dur });
  }
  // The G carries over the eight-bar boundary. The most prominent overtone
  // moves from the fifth harmonic to its octave during the second pass.
  const fifthHarmonic = 12 * Math.log2(5);
  const phrases = [
    [0, 'G', 31, 32, 12, .055],
    [32, 'Eb', 27, 32, 0, .084],
    [64, 'C', 24, 32, 0, .068],
    [96, 'G', 31, 64, 12, .057],
    [160, 'Eb', 27, 32, 12, .069],
    [192, 'C', 24, 32, 0, .068],
    [224, 'G', 31, 32, 12, .055],
  ];
  for (const [at, key, root, steps, octave, level] of phrases) {
    sustain('bass' + key, at, root, .154, steps);
    sustain('reed', at, root + 12, .103, steps);
    sustain('glass', at, root + fifthHarmonic + octave, level, steps);
    sustain('glass', at, root + 19, .029, steps);
  }
  sustain('glass', 96, 74, .037, 32);
  sustain('glass', 128, 74, .052, 32);
  sustain('glass', 224, 74, .041, 32);

  // The verse bass has a bright octave and a short low pulse just after
  // the first backbeat. Keep the kick on the same four hits as the chorus.
  const verse = [];
  function play(inst, at, note, vel, dur, graceOffset = 0) {
    verse.push({ inst, at, note, vel, dur, graceOffset });
  }
  for (let bar = 0; bar < 8; bar++) {
    const start = bar * 16;
    const onBb = bar % 4 < 2;
    const root = onBb ? 34 : 36;
    const secondBar = bar % 2 === 1;
    const turnaround = bar === 7;
    const body = onBb ? .115 : .085;
    play('octave', start, root + 12, body, 10.9);
    play('octave', start + 11, root + 12, body * .66, turnaround ? 3 : 4.85);
    for (const [offset, level, length] of [
      [0,.113,1.5], [2,.084,1.3], [5,.139,.9], [6,.076,1.1], [8,.129,2.6],
    ]) {
      play('pulseBass', start + offset, root, level, length);
    }

    // Two-bar changes, with the common G and D ringing above both roots.
    if (!secondBar) {
      const held = onBb ? [[53,.079],[58,.043],[62,.067],[65,.074]]
                        : [[55,.051],[60,.060],[64,.060],[67,.055]];
      for (const [note, level] of held) {
        play('strings', start, note, level, bar === 6 ? 30.5 : 32);
      }
      play('glass', start, onBb ? 65 : 64, .061, 15.9);
      play('glass', start + 16, onBb ? 70 : 76, .045, bar === 6 ? 14 : 15.8);
      if (bar >= 4) play('glass', start, 74, .039, bar === 6 ? 30 : 31.8);
    }

    // The offbeat G answers short upper-register chords.
    for (const offset of [2,6,10,14]) {
      play('keys', start + offset, 67, offset === 2 ? .083 : .067, 1.72, .011);
    }
    const upper = [
      [0,65,.058,1.8], [4,72,.082,1.86], [6,74,.074,3.75],
      [8,65,.046,1.8], [12,secondBar && onBb ? 70 : 74,.055,1.95],
    ];
    for (const [offset, note, level, dur] of upper) {
      play('keys', start + offset, note, level, dur);
    }
    if (secondBar) {
      play('keys', start + 14, onBb ? 70 : 65, turnaround ? .023 : .036, 1.4);
    }
  }

  const percussion = events.map(event => ({
    ...event, vel: event.vel * (event.inst === 'shaker' ? .66 : .83),
  }));

  // Eight-bar backing for each return to G. Shorter low notes leave
  // a pocket after beat three for the tune and the two bells.
  const backing = [];
  const pads = [];
  const hook = [];
  const solo = [];
  const breakdown = [];
  const finale = [];
  function add(track, inst, at, note, dur, vel, extra) {
    track.push({ inst, at, note, dur, vel, ...extra });
  }
  const changes = [
    [31, [55,58,62,65], 67],
    [27, [51,58,63,67], 70],
    [24, [48,55,60,64], 67],
    [31, [50,55,58,62], 67],
  ];
  changes.forEach(([root, voicing, top], index) => {
    const at = index * 32;
    const bass = root + 12;
    for (const bar of [at, at + 16]) {
      const last = bar === 112;
      add(backing, 'octave', bar, bass, 10.9, .104);
      for (const [step, length, level] of [[0,1.74,.103],[2,2.45,.077],[6,1.7,.094],[8,2.8,.115]]) {
        add(backing, 'pulseBass', bar + step, bass, length, level);
      }
      add(backing, 'reed', bar, bass, last ? 10.6 : 14.8, .067);
      if (!last) add(backing, 'pulseBass', bar + 14, bass + 7, 1.15, .045);
      for (const step of [2,6,10,14]) {
        if (!last || step < 12) add(pads, 'keys', bar + step, 67, 1.65, step === 2 ? .061 : .048, { graceOffset: .012 });
      }
    }
    voicing.forEach((pitch, i) => {
      add(pads, 'strings', at, pitch, index === 3 ? 27.4 : 31.7, .049 + i * .004,
        { graceOffset: i * .009 });
    });
    add(pads, 'glass', at, top, index === 3 ? 27.3 : 31.4, .041);
    add(pads, 'glass', at, 74, index === 3 ? 27 : 31.5, .031);
    // A higher answer in the final chorus, with a rest on the last backbeat.
    add(finale, 'strings', at, top + 12, 14.7, .034);
    add(finale, 'chime', at + 6, 74, 2.6, .052);
    add(finale, 'chime', at + 10, top + 12, 2.5, .047);
    add(finale, 'glass', at + 16, top + 7, index === 3 ? 10 : 15, .044);
  });

  // Keep the sustained glass notes independent of the horn phrasing.
  for (const [at, note, dur] of [[0,55,5.2],[8,55,5.6],[22,62,5.4],[54,62,4.7],
    [64,55,8.2],[86,55,4.5],[96,55,9.6]]) {
    add(hook, 'glass', at, note, dur, .071);
  }

  // The F-G-C-D figure in the later choruses, voiced an octave down.
  // Leave the answering bars open for the glass and the final guitar fills.
  const hornPhrases = [
    [[0,53,1.61,.062],[2,55,1.84,.085],[4,60,1.97,.077],[6,62,5.45,.104,-.18,.092]],
    [[4,58,1.78,.068],[6,53,2.82,.057]],
    [[0,53,1.59,.064],[2,55,1.95,.081],[4,60,2.21,.077],[7,62,4.18,.093,-.11,.079]],
    [[8,62,2.91,.073],[12,60,1.83,.066],[14,58,1.64,.057]],
    [[0,53,1.76,.061],[2,55,1.86,.084],[4,60,1.98,.079],[6,62,5.74,.107,-.22,.118],
      [12,58,1.84,.079],[14,55,2.93,.069]],
    [],
    [[0,53,1.73,.060],[2,55,1.91,.081],[4,60,1.78,.075],[6,62,6.87,.096,-.14,.096]],
    [],
  ];
  for (const [bar, notes] of hornPhrases.entries()) {
    for (const [step, note, dur, vel, scoop = 0, bendSec] of notes) {
      const bend = scoop ? { bendTo: note, bendSec } : {};
      add(hook, 'brass', bar * 16 + step, note + scoop, dur, vel,
        { ...bend, graceOffset: step === 0 ? .021 : step === 4 ? .006 : .014 });
    }
  }

  // A two-bar figure from the quieter passage around 3:02. The first
  // bar hangs on G and the second answers with a moving bass.
  for (let repeat = 0; repeat < 4; repeat++) {
    const base = repeat * 32;
    for (const [at, note, dur] of [
      [0,43,2.1], [7,38,2.65], [10,43,3.75],
      [19,38,1.84], [21,41,1.78], [23,43,2.84], [26,38,.81], [27,36,.84], [28,41,1.15], [29,43,2.35],
    ]) {
      if (repeat === 3 && at >= 26) continue;
      add(breakdown, 'pulseBass', base + at, note, dur, .124);
      add(breakdown, 'octave', base + at, note, dur, .078);
    }
    for (const [at, note, dur, vel] of [
      [0,74,1,.116], [1,72,.92,.094], [2,74,1.05,.112], [3,67,11.2,.138],
      [15,70,.94,.083], [16,72,2.6,.105], [20,72,2.64,.093], [23,70,.83,.081],
      [24,72,.89,.095], [25,74,.97,.116], [26,70,1.96,.107], [29,67,.93,.08], [30,70,1.62,.084],
    ]) {
      add(breakdown, 'keys', base + at, note, dur, vel);
    }
    for (const [at, note] of [[0,87],[7,82],[8,85],[9,82],[10,87],[18,80],[19,82],[21,85],[23,87],[26,82],[28,85],[29,87]]) {
      add(breakdown, 'agogo4', base + at, note, 1.42, at % 2 ? .096 : .114, { graceOffset: .017 });
    }
    if (repeat >= 2) {
      add(breakdown, 'glass', base + 3, 79, 8.1, .057);
      add(breakdown, 'glass', base + 23, 72, 7.5, .062);
      add(breakdown, 'strings', base + 16, 62, 14.3, .049);
    }
  }

  // The solo follows the first eight bars of the guitar break (4:40).
  // Step, picked pitch, length, velocity, bend target, seconds and vibrato in cents.
  // The high Ds settle quickly. Save the wider hand movement for the last G.
  const leadBars = [
    [[0,65,.92,.27],[1,65,1,.31],[2,67,1.78,.34],[4,72,1.89,.32],
      [6,72,7.9,.37,74.25,.028,6],[14,65,1.85,.28]],
    [[0,65,1.65,.28],[2,67,1.84,.32],[4,69,4.53,.34,70.16,.063,4],
      [9,67,1.79,.28],[11,69.8,4.69,.34,70.12,.084,6]],
    [[0,76,6.77,.353,76.97,.033,5],[7,75,.95,.29],[8,74,6.87,.388,73.89,.105,4],[15,72,.95,.3]],
    [[0,70,7.55,.354,70.15,.065,5],[8,65,3.91,.323,65.15,.079,3],[12,72,1.07,.264],
      [13,65,1.91,.29],[15,67,.93,.31]],
    [[0,65,1.8,.29],[2,67,1.71,.32],[4,72,1.94,.344],[6,72,6.15,.387,74.28,.022,5],
      [13,70,1.08,.324],[14,67,1.81,.304]],
    [[0,65,1.78,.283],[2,67,1.85,.312],[4,72,1.95,.333],[6,72,5.9,.367,74.35,.031,13],
      [12,70,1.75,.332],[14,67,1.92,.303]],
    [[0,65,1.8,.302],[2,67,1.8,.307],[4,74,1.86,.344],[6,67,1.76,.311],
      [8,74,1.83,.353],[10,67,1.82,.318],[12,74,1.76,.358],[14,67,1.76,.307]],
    [[0,77,15.61,.53,79.09,.084,17]],
  ];
  leadBars.forEach((bar, i) => {
    for (const [at, note, dur, vel, bendTo, bendSec, vibratoCents] of bar) {
      const pitch = bendTo === undefined ? {} : { bendTo, bendSec, vibratoCents };
      add(solo, 'lead', i * 16 + at, note, dur, vel, { ...pitch, graceOffset: at % 4 && !bendTo ? .009 : 0 });
    }
  });
  for (const [at, note, dur, vel] of [[25,70,1.8,.20],[27,72,1.84,.21],[29,74,2.65,.24],
    [58,77,2.4,.22],[61,74,2.75,.245],[74,67,3.65,.21],[106,70,1.8,.20],
    [108,72,1.75,.21],[110,74,1.84,.23],[112,77,3.9,.26],[116,74,2.8,.248],[119,67,4.15,.246]]) {
    add(finale, 'lead', at, note, dur, vel);
  }

  function rhythm(section) {
    const part = [];
    const sparse = section === 'break';
    for (let bar = 0; bar < 8; bar++) {
      const last = bar === 7;
      const roll = last && (section === 'solo' || sparse);
      const end = last && section === 'final';
      for (const e of kit) {
        if ((end && e.at >= 10) || (roll && e.at >= 12)) continue;
        if (sparse && e.inst === 'hat' && bar < 4) continue;
        const level = sparse ? .66 : section === 'solo' ? .92 : 1;
        part.push({ ...e, at: bar * 16 + e.at, vel: e.vel * level });
      }
      if (roll) {
        [52,50,47,43].forEach((note, i) => {
          add(part, 'tom', 124 + i, note, 1.36, .176 + i * .012, { pan: .4 - i * .26 });
        });
      }
      if (!sparse && (bar === 0 || (bar === 4 && section === 'final'))) {
        part.push({ inst: 'crash', at: 16 * bar, durSec: .87, vel: section === 'final' ? .124 : .092 });
      }
    }
    return { bars: 8, events: part };
  }
  rootScope.AudioEngine.registerSong({
    id: 'shout-procedural-mix', title: 'Shout (Procedural Mix)', keyLabel: 'G minor',
    description: 'A percussion opening, syncopated bass and bright keys lead into a stripped-back synth break and a clean electric guitar solo.',
    metrics: { engineHash: 'b8962171', songHash: '674be632', integratedLufs: -12.2, maxMomentaryLufs: -9.2, bandPower: [[0, 52, 78], [11, 76, 81], [0, 53, 79], [12, 77, 81], [96, 90, 77], [97, 90, 78], [98, 86, 77], [98, 88, 79], [98, 86, 77], [98, 87, 78], [96, 90, 78], [96, 91, 79], [97, 91, 77], [97, 92, 79], [98, 87, 77], [98, 89, 79], [99, 86, 78], [99, 87, 78], [97, 91, 77], [96, 92, 78], [97, 92, 77], [97, 92, 79], [94, 90, 77], [95, 92, 79], [97, 93, 77], [97, 93, 79], [94, 90, 77], [94, 92, 79], [96, 92, 77], [96, 91, 79], [96, 90, 77], [97, 90, 79], [99, 90, 77], [100, 89, 79], [97, 91, 77], [97, 89, 79], [94, 91, 75], [96, 89, 76], [93, 91, 74], [96, 89, 76], [93, 92, 75], [96, 90, 77], [94, 92, 75], [94, 89, 76], [95, 95, 77], [95, 95, 78], [96, 95, 77], [96, 95, 78], [97, 95, 77], [98, 95, 78], [96, 97, 77], [97, 92, 77], [96, 92, 78], [96, 93, 79], [96, 91, 77], [96, 92, 79], [99, 92, 78], [100, 89, 79], [96, 93, 77], [96, 92, 77]] },
    reverbSend: .36,
    delaySend: .26,
    instruments,
    score: {
      bpm: 98,
      patterns: {
        intro: { bars: 2, events },
        percussion: { bars: 2, events: percussion },
        kit: { bars: 1, events: kit },
        harmony: { bars: 16, events: chords },
        verse: { bars: 8, events: verse },
        backing: { bars: 8, events: backing },
        pads: { bars: 8, events: pads },
        hook: { bars: 8, events: hook },
        breakdown: { bars: 8, events: breakdown },
        solo: { bars: 8, events: solo },
        finale: { bars: 8, events: finale },
        chorusKit: rhythm('chorus'),
        breakKit: rhythm('break'),
        soloKit: rhythm('solo'),
        finalKit: rhythm('final'),
      },
      sections: [
        { name: 'Intro', bars: 4, tracks: ['intro'] },
        { name: 'Chorus', bars: 16, tracks: ['percussion', 'kit', 'harmony'] },
        { name: 'verseA', bars: 8, tracks: ['percussion', 'kit', 'verse'] },
        { name: 'Chorus 2', bars: 8, tracks: ['percussion', 'chorusKit', 'backing', 'pads', 'hook'] },
        { name: 'Breakdown', bars: 8, tracks: ['percussion', 'breakKit', 'breakdown'] },
        { name: 'Guitar solo', bars: 8, tracks: ['percussion', 'soloKit', 'backing', 'pads', 'solo'] },
        { name: 'Final chorus', bars: 8, tracks: ['percussion', 'finalKit', 'backing', 'pads', 'hook', 'finale'] },
      ],
    },
  });
}(typeof window !== 'undefined' ? window : globalThis));
