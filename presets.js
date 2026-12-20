/*!
 * ChipForge Studio v1.0.0 — 36 Original Built-In Presets (6 categories)
 * Generic retro / arcade terminology only — no third-party trademarks.
 * Copyright (c) 2026 Zhang Jun Wen
 */
(function (global) {
  'use strict';
  var S = global.ChipForgeSynth || (typeof require !== 'undefined' ? require('./synth.js') : null);

  var CATEGORIES = [
    'Action / Combat',
    'Platformer / Movement',
    'Pickups / Rewards',
    'UI / Menu',
    'Sci-Fi / Magic',
    'Ambient / Retro'
  ];

  // Compact layer spec: only overrides of the default layer.
  function L(o) { return o; }

  var RAW = [
    // ---------------- Action / Combat ----------------
    { name: 'Laser Shot', category: 'Action / Combat', seed: 101, duration: 0.28, layers: [
      L({ name: 'Transient Click', waveform: 'noise', attack: 0, decay: 0.015, sustain: 0, release: 0.01, filterType: 'highpass', cutoff: 2500, gain: 0.5 }),
      L({ name: 'Pitch-Sweep Body', waveform: 'square', dutyCycle: 0.25, startFreq: 1800, pitchSlide: -30, attack: 0.002, decay: 0.12, sustain: 0.3, release: 0.12, bitDepth: 8, gain: 0.8 }),
      L({ name: 'Zap Tail', waveform: 'sawtooth', startFreq: 900, pitchSlide: -24, attack: 0.005, decay: 0.1, sustain: 0.2, release: 0.1, filterType: 'lowpass', cutoff: 3500, gain: 0.35 })
    ]},
    { name: 'Plasma Cannon', category: 'Action / Combat', seed: 102, duration: 0.6, layers: [
      L({ name: 'Charge Click', waveform: 'pulse', dutyCycle: 0.2, startFreq: 300, pitchSlide: 24, attack: 0.01, decay: 0.08, sustain: 0.2, release: 0.04, gain: 0.4 }),
      L({ name: 'Plasma Body', waveform: 'sawtooth', startFreq: 420, pitchSlide: -18, vibratoDepth: 0.6, vibratoRate: 28, attack: 0.02, decay: 0.25, sustain: 0.5, release: 0.25, filterType: 'lowpass', cutoff: 2400, gain: 0.8 }),
      L({ name: 'Noise Blast', waveform: 'noise', startFreq: 200, attack: 0.01, decay: 0.3, sustain: 0.25, release: 0.25, filterType: 'lowpass', cutoff: 1800, bitDepth: 6, gain: 0.5 }),
      L({ name: 'Sub Thump', waveform: 'sine', startFreq: 110, pitchSlide: -14, attack: 0.005, decay: 0.2, sustain: 0.2, release: 0.2, gain: 0.7 })
    ]},
    { name: 'Heavy Explosion', category: 'Action / Combat', seed: 103, duration: 1.3, layers: [
      L({ name: 'Initial Crack', waveform: 'noise', attack: 0, decay: 0.05, sustain: 0, release: 0.03, filterType: 'highpass', cutoff: 1200, gain: 0.6 }),
      L({ name: 'Blast Body', waveform: 'noise', attack: 0.005, decay: 0.5, sustain: 0.35, release: 0.7, filterType: 'lowpass', cutoff: 1400, bitDepth: 7, gain: 0.9 }),
      L({ name: 'Rumble Tail', waveform: 'lfsr', startFreq: 90, pitchSlide: -10, attack: 0.01, decay: 0.6, sustain: 0.4, release: 0.6, filterType: 'lowpass', cutoff: 900, gain: 0.6 }),
      L({ name: 'Sub-Bass Thump', waveform: 'sine', startFreq: 80, pitchSlide: -18, attack: 0.003, decay: 0.35, sustain: 0.2, release: 0.5, gain: 0.95 })
    ]},
    { name: 'Retro Boom', category: 'Action / Combat', seed: 104, duration: 0.55, layers: [
      L({ name: '8-Bit Noise Burst', waveform: 'lfsr', startFreq: 400, pitchSlide: -28, pitchAcceleration: -10, attack: 0, decay: 0.25, sustain: 0.3, release: 0.25, bitDepth: 4, sampleRateReduction: 3, gain: 0.9 }),
      L({ name: 'Low Thud', waveform: 'triangle', startFreq: 120, pitchSlide: -16, attack: 0, decay: 0.2, sustain: 0.2, release: 0.2, gain: 0.6 })
    ]},
    { name: 'Sword Slash', category: 'Action / Combat', seed: 105, duration: 0.32, layers: [
      L({ name: 'Whoosh', waveform: 'noise', attack: 0.04, decay: 0.08, sustain: 0.5, release: 0.15, filterType: 'highpass', cutoff: 1800, gain: 0.8 }),
      L({ name: 'Blade Ring', waveform: 'triangle', startFreq: 3200, pitchSlide: -20, attack: 0.005, decay: 0.12, sustain: 0.1, release: 0.12, delayTime: 0.04, delayFeedback: 0.3, delayMix: 0.25, gain: 0.35 })
    ]},
    { name: 'Shield Clang', category: 'Action / Combat', seed: 106, duration: 0.7, layers: [
      L({ name: 'Impact Click', waveform: 'noise', attack: 0, decay: 0.02, sustain: 0, release: 0.01, gain: 0.5 }),
      L({ name: 'Metallic Ring 1', waveform: 'lfsr', startFreq: 520, attack: 0.001, decay: 0.35, sustain: 0.25, release: 0.3, filterType: 'highpass', cutoff: 900, gain: 0.7 }),
      L({ name: 'Metallic Ring 2', waveform: 'square', dutyCycle: 0.3, startFreq: 1310, attack: 0.001, decay: 0.3, sustain: 0.2, release: 0.35, vibratoDepth: 0.15, vibratoRate: 9, gain: 0.35 }),
      L({ name: 'Body Thump', waveform: 'sine', startFreq: 180, pitchSlide: -8, attack: 0, decay: 0.12, sustain: 0.1, release: 0.1, gain: 0.5 })
    ]},
    { name: 'Hit Impact', category: 'Action / Combat', seed: 107, duration: 0.22, layers: [
      L({ name: 'Snap', waveform: 'noise', attack: 0, decay: 0.03, sustain: 0, release: 0.02, filterType: 'lowpass', cutoff: 5000, gain: 0.8 }),
      L({ name: 'Punch Body', waveform: 'square', dutyCycle: 0.5, startFreq: 260, pitchSlide: -22, attack: 0, decay: 0.08, sustain: 0.2, release: 0.1, bitDepth: 6, gain: 0.8 }),
      L({ name: 'Sub Thump', waveform: 'sine', startFreq: 90, pitchSlide: -10, attack: 0, decay: 0.1, sustain: 0.1, release: 0.08, gain: 0.7 })
    ]},
    { name: 'Boss Roar', category: 'Action / Combat', seed: 108, duration: 1.4, layers: [
      L({ name: 'Growl', waveform: 'sawtooth', startFreq: 95, pitchSlide: 5, pitchAcceleration: -8, vibratoDepth: 0.8, vibratoRate: 7, attack: 0.12, decay: 0.3, sustain: 0.7, release: 0.6, filterType: 'lowpass', cutoff: 1100, gain: 0.85 }),
      L({ name: 'Throat Noise', waveform: 'lfsr', startFreq: 60, attack: 0.15, decay: 0.3, sustain: 0.6, release: 0.6, filterType: 'lowpass', cutoff: 700, bitDepth: 6, gain: 0.5 }),
      L({ name: 'Sub Rumble', waveform: 'sine', startFreq: 48, vibratoDepth: 0.4, vibratoRate: 6, attack: 0.1, decay: 0.3, sustain: 0.7, release: 0.6, gain: 0.7 })
    ]},

    // ---------------- Platformer / Movement ----------------
    { name: 'Crisp Jump', category: 'Platformer / Movement', seed: 201, duration: 0.22, layers: [
      L({ name: 'Jump Sweep', waveform: 'square', dutyCycle: 0.5, startFreq: 330, pitchSlide: 19, attack: 0.002, decay: 0.1, sustain: 0.4, release: 0.08, bitDepth: 8, gain: 0.85 }),
      L({ name: 'Air Tick', waveform: 'pulse', dutyCycle: 0.25, startFreq: 660, pitchSlide: 17, attack: 0.002, decay: 0.08, sustain: 0.2, release: 0.06, gain: 0.25 })
    ]},
    { name: 'Double Jump', category: 'Platformer / Movement', seed: 202, duration: 0.3, layers: [
      L({ name: 'First Hop', waveform: 'square', dutyCycle: 0.25, startFreq: 440, pitchSlide: 14, attack: 0.002, decay: 0.06, sustain: 0.3, release: 0.05, bitDepth: 8, gain: 0.7 }),
      L({ name: 'Second Hop', waveform: 'square', dutyCycle: 0.25, startFreq: 660, pitchSlide: 16, attack: 0.002, decay: 0.08, sustain: 0.3, release: 0.08, delayOffset: 0.11, bitDepth: 8, gain: 0.8 }),
      L({ name: 'Sparkle', waveform: 'triangle', startFreq: 1760, pitchSlide: 7, attack: 0.002, decay: 0.06, sustain: 0.1, release: 0.06, delayOffset: 0.12, gain: 0.25 })
    ]},
    { name: 'Dash Whoosh', category: 'Platformer / Movement', seed: 203, duration: 0.35, layers: [
      L({ name: 'Air Rush', waveform: 'noise', attack: 0.03, decay: 0.1, sustain: 0.5, release: 0.18, filterType: 'highpass', cutoff: 900, gain: 0.85 }),
      L({ name: 'Speed Sweep', waveform: 'sawtooth', startFreq: 220, pitchSlide: 14, attack: 0.02, decay: 0.1, sustain: 0.3, release: 0.15, filterType: 'lowpass', cutoff: 2000, gain: 0.3 })
    ]},
    { name: 'Footstep Dirt', category: 'Platformer / Movement', seed: 204, duration: 0.14, layers: [
      L({ name: 'Crunch', waveform: 'noise', attack: 0.002, decay: 0.05, sustain: 0.1, release: 0.06, filterType: 'lowpass', cutoff: 1600, bitDepth: 6, gain: 0.8 }),
      L({ name: 'Thud', waveform: 'sine', startFreq: 110, pitchSlide: -8, attack: 0, decay: 0.05, sustain: 0.1, release: 0.05, gain: 0.6 })
    ]},
    { name: 'Footstep Stone', category: 'Platformer / Movement', seed: 205, duration: 0.12, layers: [
      L({ name: 'Tap', waveform: 'noise', attack: 0, decay: 0.025, sustain: 0, release: 0.03, filterType: 'highpass', cutoff: 1400, gain: 0.7 }),
      L({ name: 'Stone Knock', waveform: 'triangle', startFreq: 420, pitchSlide: -12, attack: 0, decay: 0.04, sustain: 0.1, release: 0.04, gain: 0.6 }),
      L({ name: 'Click', waveform: 'lfsr', startFreq: 900, attack: 0, decay: 0.02, sustain: 0, release: 0.02, gain: 0.3 })
    ]},
    { name: 'Landing Thud', category: 'Platformer / Movement', seed: 206, duration: 0.3, layers: [
      L({ name: 'Impact Noise', waveform: 'noise', attack: 0, decay: 0.06, sustain: 0.1, release: 0.08, filterType: 'lowpass', cutoff: 1200, gain: 0.6 }),
      L({ name: 'Body Drop', waveform: 'triangle', startFreq: 140, pitchSlide: -14, attack: 0, decay: 0.12, sustain: 0.15, release: 0.12, gain: 0.8 }),
      L({ name: 'Sub-Bass Thump', waveform: 'sine', startFreq: 70, pitchSlide: -8, attack: 0, decay: 0.15, sustain: 0.1, release: 0.12, gain: 0.8 })
    ]},

    // ---------------- Pickups / Rewards ----------------
    { name: 'Coin Chime', category: 'Pickups / Rewards', seed: 301, duration: 0.45, layers: [
      L({ name: 'Coin Note 1', waveform: 'pulse', dutyCycle: 0.5, startFreq: 988, attack: 0.001, decay: 0.06, sustain: 0.6, release: 0.03, bitDepth: 8, gain: 0.7 }),
      L({ name: 'Coin Note 2', waveform: 'pulse', dutyCycle: 0.5, startFreq: 1319, attack: 0.001, decay: 0.15, sustain: 0.5, release: 0.22, delayOffset: 0.08, bitDepth: 8, gain: 0.7 }),
      L({ name: 'Shimmer', waveform: 'sine', startFreq: 2637, attack: 0.001, decay: 0.12, sustain: 0.2, release: 0.15, delayOffset: 0.08, gain: 0.2 })
    ]},
    { name: 'Gem Sparkle', category: 'Pickups / Rewards', seed: 302, duration: 0.6, layers: [
      L({ name: 'Sparkle Arp', waveform: 'triangle', startFreq: 1568, arpSemitones: 4, arpRate: 18, attack: 0.002, decay: 0.25, sustain: 0.4, release: 0.3, delayTime: 0.07, delayFeedback: 0.35, delayMix: 0.3, gain: 0.7 }),
      L({ name: 'Glitter', waveform: 'sine', startFreq: 3136, arpSemitones: 7, arpRate: 24, attack: 0.002, decay: 0.2, sustain: 0.3, release: 0.3, gain: 0.3 }),
      L({ name: 'Air', waveform: 'noise', attack: 0.005, decay: 0.15, sustain: 0.1, release: 0.2, filterType: 'highpass', cutoff: 6000, gain: 0.12 })
    ]},
    { name: 'Power-Up Arpeggio', category: 'Pickups / Rewards', seed: 303, duration: 0.7, layers: [
      L({ name: 'Rising Arp', waveform: 'square', dutyCycle: 0.25, startFreq: 392, arpSemitones: 5, arpRate: 14, pitchSlide: 12, attack: 0.002, decay: 0.3, sustain: 0.6, release: 0.25, bitDepth: 8, gain: 0.75 }),
      L({ name: 'Octave Shimmer', waveform: 'triangle', startFreq: 784, arpSemitones: 5, arpRate: 14, pitchSlide: 12, attack: 0.002, decay: 0.3, sustain: 0.5, release: 0.25, gain: 0.3 })
    ]},
    { name: 'Level Up Fanfare', category: 'Pickups / Rewards', seed: 304, duration: 1.2, layers: [
      L({ name: 'Fanfare Lead', waveform: 'square', dutyCycle: 0.5, startFreq: 523, arpSemitones: 4, arpRate: 6, pitchSlide: 7, attack: 0.005, decay: 0.4, sustain: 0.6, release: 0.5, bitDepth: 8, delayTime: 0.12, delayFeedback: 0.25, delayMix: 0.2, gain: 0.7 }),
      L({ name: 'Harmony', waveform: 'pulse', dutyCycle: 0.25, startFreq: 659, arpSemitones: 3, arpRate: 6, pitchSlide: 7, attack: 0.005, decay: 0.4, sustain: 0.5, release: 0.5, gain: 0.35 }),
      L({ name: 'Bass', waveform: 'triangle', startFreq: 131, arpSemitones: 7, arpRate: 3, attack: 0.005, decay: 0.4, sustain: 0.6, release: 0.5, gain: 0.5 })
    ]},
    { name: 'Health Restore', category: 'Pickups / Rewards', seed: 305, duration: 0.7, layers: [
      L({ name: 'Warm Rise', waveform: 'sine', startFreq: 523, arpSemitones: 7, arpRate: 7, attack: 0.02, decay: 0.3, sustain: 0.5, release: 0.3, gain: 0.7 }),
      L({ name: 'Soft Bell', waveform: 'triangle', startFreq: 1046, arpSemitones: 5, arpRate: 7, attack: 0.01, decay: 0.25, sustain: 0.4, release: 0.35, delayTime: 0.09, delayFeedback: 0.3, delayMix: 0.25, gain: 0.35 })
    ]},
    { name: 'Chest Open', category: 'Pickups / Rewards', seed: 306, duration: 0.9, layers: [
      L({ name: 'Latch Click', waveform: 'noise', attack: 0, decay: 0.02, sustain: 0, release: 0.02, filterType: 'highpass', cutoff: 2000, gain: 0.5 }),
      L({ name: 'Creak', waveform: 'sawtooth', startFreq: 180, pitchSlide: 9, vibratoDepth: 0.5, vibratoRate: 11, attack: 0.05, decay: 0.25, sustain: 0.4, release: 0.15, filterType: 'lowpass', cutoff: 1500, bitDepth: 6, gain: 0.45 }),
      L({ name: 'Treasure Chime', waveform: 'triangle', startFreq: 1318, arpSemitones: 4, arpRate: 10, attack: 0.005, decay: 0.25, sustain: 0.4, release: 0.3, delayOffset: 0.4, delayTime: 0.08, delayFeedback: 0.3, delayMix: 0.25, gain: 0.6 })
    ]},

    // ---------------- UI / Menu ----------------
    { name: 'Soft Click', category: 'UI / Menu', seed: 401, duration: 0.07, layers: [
      L({ name: 'Click', waveform: 'sine', startFreq: 1200, pitchSlide: -6, attack: 0.001, decay: 0.03, sustain: 0.1, release: 0.03, gain: 0.7 }),
      L({ name: 'Tick', waveform: 'noise', attack: 0, decay: 0.008, sustain: 0, release: 0.005, filterType: 'highpass', cutoff: 3000, gain: 0.2 })
    ]},
    { name: 'Confirm Chime', category: 'UI / Menu', seed: 402, duration: 0.35, layers: [
      L({ name: 'Note A', waveform: 'triangle', startFreq: 784, attack: 0.002, decay: 0.08, sustain: 0.4, release: 0.05, gain: 0.7 }),
      L({ name: 'Note B', waveform: 'triangle', startFreq: 1175, attack: 0.002, decay: 0.15, sustain: 0.4, release: 0.15, delayOffset: 0.09, gain: 0.7 }),
      L({ name: 'Bell Top', waveform: 'sine', startFreq: 2349, attack: 0.002, decay: 0.12, sustain: 0.2, release: 0.12, delayOffset: 0.09, gain: 0.2 })
    ]},
    { name: 'Cancel Buzz', category: 'UI / Menu', seed: 403, duration: 0.25, layers: [
      L({ name: 'Buzz', waveform: 'square', dutyCycle: 0.5, startFreq: 196, pitchSlide: -5, attack: 0.002, decay: 0.1, sustain: 0.5, release: 0.1, bitDepth: 6, gain: 0.7 }),
      L({ name: 'Grit', waveform: 'sawtooth', startFreq: 185, attack: 0.002, decay: 0.1, sustain: 0.4, release: 0.1, filterType: 'lowpass', cutoff: 1800, gain: 0.3 })
    ]},
    { name: 'Hover Blip', category: 'UI / Menu', seed: 404, duration: 0.06, layers: [
      L({ name: 'Blip', waveform: 'sine', startFreq: 1800, pitchSlide: 3, attack: 0.002, decay: 0.025, sustain: 0.2, release: 0.025, gain: 0.6 })
    ]},
    { name: 'Notification Ping', category: 'UI / Menu', seed: 405, duration: 0.8, layers: [
      L({ name: 'Ping', waveform: 'sine', startFreq: 1760, attack: 0.002, decay: 0.4, sustain: 0.2, release: 0.35, gain: 0.8 }),
      L({ name: 'Ping Overtone', waveform: 'sine', startFreq: 2640, attack: 0.002, decay: 0.25, sustain: 0.1, release: 0.25, gain: 0.25 }),
      L({ name: 'Echo', waveform: 'sine', startFreq: 1760, attack: 0.002, decay: 0.4, sustain: 0.2, release: 0.35, delayTime: 0.16, delayFeedback: 0.35, delayMix: 0.3, gain: 0.3 })
    ]},
    { name: 'Dialog Typewriter', category: 'UI / Menu', seed: 406, duration: 0.05, layers: [
      L({ name: 'Key Tick', waveform: 'square', dutyCycle: 0.2, startFreq: 1500, pitchSlide: -4, attack: 0, decay: 0.02, sustain: 0.1, release: 0.02, bitDepth: 5, gain: 0.6 }),
      L({ name: 'Key Noise', waveform: 'lfsr', startFreq: 1200, attack: 0, decay: 0.012, sustain: 0, release: 0.01, gain: 0.25 })
    ]},

    // ---------------- Sci-Fi / Magic ----------------
    { name: 'Portal Hum (Loop)', category: 'Sci-Fi / Magic', seed: 501, duration: 2.0, loop: true, loopCrossfade: 0.25, layers: [
      L({ name: 'Hum Base', waveform: 'sawtooth', startFreq: 110, vibratoDepth: 0.15, vibratoRate: 3, attack: 0.05, decay: 0.1, sustain: 1, release: 0.05, filterType: 'lowpass', cutoff: 900, gain: 0.6 }),
      L({ name: 'Swirl', waveform: 'sine', startFreq: 220, vibratoDepth: 0.6, vibratoRate: 2, attack: 0.05, decay: 0.1, sustain: 1, release: 0.05, gain: 0.4 }),
      L({ name: 'Energy Noise', waveform: 'noise', attack: 0.05, decay: 0.1, sustain: 1, release: 0.05, filterType: 'highpass', cutoff: 3000, gain: 0.08 }),
      L({ name: 'Shimmer', waveform: 'triangle', startFreq: 440, vibratoDepth: 0.3, vibratoRate: 4, attack: 0.05, decay: 0.1, sustain: 1, release: 0.05, delayTime: 0.2, delayFeedback: 0.4, delayMix: 0.3, gain: 0.25 })
    ]},
    { name: 'Healing Spell', category: 'Sci-Fi / Magic', seed: 502, duration: 1.1, layers: [
      L({ name: 'Rising Pad', waveform: 'sine', startFreq: 440, pitchSlide: 12, vibratoDepth: 0.2, vibratoRate: 5, attack: 0.15, decay: 0.3, sustain: 0.6, release: 0.5, gain: 0.6 }),
      L({ name: 'Chime Arp', waveform: 'triangle', startFreq: 880, arpSemitones: 4, arpRate: 8, pitchSlide: 5, attack: 0.05, decay: 0.4, sustain: 0.4, release: 0.5, delayTime: 0.11, delayFeedback: 0.35, delayMix: 0.3, gain: 0.45 }),
      L({ name: 'Sparkle Air', waveform: 'noise', attack: 0.2, decay: 0.3, sustain: 0.3, release: 0.5, filterType: 'highpass', cutoff: 7000, gain: 0.1 })
    ]},
    { name: 'Electric Zap', category: 'Sci-Fi / Magic', seed: 503, duration: 0.4, layers: [
      L({ name: 'Crackle', waveform: 'lfsr', startFreq: 700, pitchSlide: -12, vibratoDepth: 1.5, vibratoRate: 40, attack: 0, decay: 0.15, sustain: 0.4, release: 0.2, bitDepth: 4, gain: 0.8 }),
      L({ name: 'Arc', waveform: 'sawtooth', startFreq: 1400, pitchSlide: -20, vibratoDepth: 2, vibratoRate: 33, attack: 0, decay: 0.12, sustain: 0.3, release: 0.2, bitDepth: 6, gain: 0.45 }),
      L({ name: 'Snap', waveform: 'noise', attack: 0, decay: 0.02, sustain: 0, release: 0.02, filterType: 'highpass', cutoff: 2500, gain: 0.5 })
    ]},
    { name: 'Ice Freeze', category: 'Sci-Fi / Magic', seed: 504, duration: 0.8, layers: [
      L({ name: 'Crystalline Sweep', waveform: 'triangle', startFreq: 2400, pitchSlide: 10, vibratoDepth: 0.3, vibratoRate: 14, attack: 0.01, decay: 0.3, sustain: 0.4, release: 0.4, delayTime: 0.06, delayFeedback: 0.4, delayMix: 0.3, gain: 0.6 }),
      L({ name: 'Frost Noise', waveform: 'noise', attack: 0.02, decay: 0.3, sustain: 0.3, release: 0.4, filterType: 'highpass', cutoff: 5000, bitDepth: 5, gain: 0.35 }),
      L({ name: 'Glass Ping', waveform: 'sine', startFreq: 3600, attack: 0.002, decay: 0.3, sustain: 0.1, release: 0.3, delayOffset: 0.1, gain: 0.3 })
    ]},
    { name: 'Poison Bubble', category: 'Sci-Fi / Magic', seed: 505, duration: 0.5, layers: [
      L({ name: 'Bubble 1', waveform: 'sine', startFreq: 300, pitchSlide: 16, pitchAcceleration: 8, attack: 0.005, decay: 0.08, sustain: 0.3, release: 0.06, gain: 0.7 }),
      L({ name: 'Bubble 2', waveform: 'sine', startFreq: 380, pitchSlide: 14, pitchAcceleration: 10, attack: 0.005, decay: 0.07, sustain: 0.3, release: 0.06, delayOffset: 0.14, gain: 0.6 }),
      L({ name: 'Bubble 3', waveform: 'sine', startFreq: 260, pitchSlide: 18, pitchAcceleration: 8, attack: 0.005, decay: 0.08, sustain: 0.3, release: 0.06, delayOffset: 0.28, gain: 0.6 }),
      L({ name: 'Goo', waveform: 'noise', attack: 0.02, decay: 0.2, sustain: 0.2, release: 0.2, filterType: 'lowpass', cutoff: 900, bitDepth: 6, gain: 0.2 })
    ]},
    { name: 'Alarm Siren (Loop)', category: 'Sci-Fi / Magic', seed: 506, duration: 1.0, loop: true, loopCrossfade: 0.02, layers: [
      L({ name: 'Siren Sweep', waveform: 'square', dutyCycle: 0.5, startFreq: 700, vibratoDepth: 5, vibratoRate: 2, attack: 0.01, decay: 0.05, sustain: 1, release: 0.01, bitDepth: 8, gain: 0.7 }),
      L({ name: 'Siren Body', waveform: 'sawtooth', startFreq: 350, vibratoDepth: 5, vibratoRate: 2, attack: 0.01, decay: 0.05, sustain: 1, release: 0.01, filterType: 'lowpass', cutoff: 2500, gain: 0.3 })
    ]},
    // ---------------- Ambient / Retro ----------------
    { name: 'Wind Ambience (Loop)', category: 'Ambient / Retro', seed: 601, duration: 3.0, loop: true, loopCrossfade: 0.4, layers: [
      L({ name: 'Wind Body', waveform: 'noise', attack: 0.1, decay: 0.1, sustain: 1, release: 0.1, filterType: 'lowpass', cutoff: 800, gain: 0.9 }),
      L({ name: 'Gust Whistle', waveform: 'sine', startFreq: 620, vibratoDepth: 1.2, vibratoRate: 1, attack: 0.1, decay: 0.1, sustain: 1, release: 0.1, gain: 0.15 }),
      L({ name: 'Air Hiss', waveform: 'noise', attack: 0.1, decay: 0.1, sustain: 1, release: 0.1, filterType: 'highpass', cutoff: 4000, gain: 0.08 })
    ]},
    { name: 'Water Drip', category: 'Ambient / Retro', seed: 602, duration: 0.35, layers: [
      L({ name: 'Drop', waveform: 'sine', startFreq: 900, pitchSlide: 14, pitchAcceleration: 6, attack: 0.001, decay: 0.08, sustain: 0.2, release: 0.12, gain: 0.8 }),
      L({ name: 'Cave Echo', waveform: 'sine', startFreq: 900, pitchSlide: 14, attack: 0.001, decay: 0.08, sustain: 0.2, release: 0.12, delayTime: 0.09, delayFeedback: 0.4, delayMix: 0.35, gain: 0.3 })
    ]},
    { name: 'Retro Console Beep', category: 'Ambient / Retro', seed: 603, duration: 0.15, layers: [
      L({ name: '8-Bit Pulse', waveform: 'pulse', dutyCycle: 0.25, startFreq: 880, attack: 0.001, decay: 0.05, sustain: 0.6, release: 0.06, bitDepth: 4, sampleRateReduction: 2, gain: 0.8 })
    ]},
    { name: 'Modern UI Sweep', category: 'Ambient / Retro', seed: 604, duration: 0.4, layers: [
      L({ name: 'Sweep', waveform: 'sine', startFreq: 500, pitchSlide: 12, attack: 0.03, decay: 0.15, sustain: 0.4, release: 0.18, gain: 0.7 }),
      L({ name: 'Air', waveform: 'noise', attack: 0.05, decay: 0.12, sustain: 0.2, release: 0.18, filterType: 'highpass', cutoff: 3500, gain: 0.15 })
    ]}
  ];

  function build(raw) {
    var p = S.defaultPreset();
    p.name = raw.name;
    p.category = raw.category;
    p.seed = raw.seed;
    p.duration = raw.duration;
    if (raw.loop) { p.loop = true; p.loopCrossfade = raw.loopCrossfade; }
    if (raw.sampleRate) p.sampleRate = raw.sampleRate;
    p.layers = raw.layers.map(function (o, i) {
      var l = S.defaultLayer();
      for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) l[k] = o[k];
      if (!o.name) l.name = 'Layer ' + (i + 1);
      return S.sanitizeLayer(l);
    });
    return S.sanitizePreset(p);
  }

  var PRESETS = RAW.map(build);

  var api = { PRESETS: PRESETS, CATEGORIES: CATEGORIES };
  global.ChipForgePresets = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : window);
