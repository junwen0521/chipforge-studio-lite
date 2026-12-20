/*!
 * ChipForge Studio v1.0.0 — Deterministic Multi-Layer PCM Synth Engine
 * mulberry32 seeded PRNG • 44,100 / 22,050 Hz • 16-bit PCM • up to 4 layers
 * Mirrored 1:1 by the Unity C# engine (Editor/ChipForgeSynth.cs).
 * Copyright (c) 2026 Zhang Jun Wen
 */
(function (global) {
  'use strict';

  var VERSION = '1.0.0';
  var WAVEFORMS = ['square', 'pulse', 'sawtooth', 'triangle', 'sine', 'noise', 'lfsr'];
  var FILTERS = ['none', 'lowpass', 'highpass'];
  var MAX_LAYERS = 4;
  var TWO_PI = 2 * Math.PI;

  function pow2(x) { return Math.pow(2, x); }

  // ---- Deterministic PRNG (mulberry32) ----
  function Mulberry32(seed) { this.a = seed >>> 0; }
  Mulberry32.prototype.next = function () {
    this.a = (this.a + 0x6D2B79F5) >>> 0;
    var a = this.a;
    var t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = ((t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t) >>> 0;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  function hash32(x) {
    x = x >>> 0;
    x = Math.imul(x ^ (x >>> 16), 0x85EBCA6B) >>> 0;
    x = Math.imul(x ^ (x >>> 13), 0xC2B2AE35) >>> 0;
    return (x ^ (x >>> 16)) >>> 0;
  }

  // ---- Default schema (every key is serialized; JsonUtility parity) ----
  function defaultLayer() {
    return {
      name: 'Layer', enabled: true, mute: false, solo: false,
      waveform: 'square', dutyCycle: 0.5,
      attack: 0.0, decay: 0.1, sustain: 0.5, release: 0.1,
      startFreq: 440, pitchSlide: 0, pitchAcceleration: 0,
      vibratoDepth: 0, vibratoRate: 6,
      arpSemitones: 0, arpRate: 0,
      filterType: 'none', cutoff: 8000,
      bitDepth: 16, sampleRateReduction: 1,
      delayTime: 0, delayFeedback: 0, delayMix: 0,
      delayOffset: 0, gain: 0.8
    };
  }

  function defaultPreset() {
    return {
      format: 'chipforge', version: 1, generator: 'ChipForge Studio ' + VERSION,
      name: 'Untitled', category: 'Custom', seed: 1,
      sampleRate: 44100, duration: 0.5,
      masterGain: 0.9, softClip: true, normalize: true,
      loop: false, loopCrossfade: 0.05, fadeIn: 0.002, fadeOut: 0.01,
      variationSpread: 15,
      layers: [defaultLayer()]
    };
  }

  function num(v, d, lo, hi) {
    v = typeof v === 'number' ? v : parseFloat(v);
    if (!isFinite(v)) v = d;
    if (lo !== undefined && v < lo) v = lo;
    if (hi !== undefined && v > hi) v = hi;
    return v;
  }
  function bool(v, d) { return typeof v === 'boolean' ? v : d; }
  function str(v, d) { return typeof v === 'string' ? v : d; }

  function sanitizeLayer(src) {
    var d = defaultLayer();
    src = src || {};
    var L = {};
    L.name = str(src.name, d.name);
    L.enabled = bool(src.enabled, true);
    L.mute = bool(src.mute, false);
    L.solo = bool(src.solo, false);
    L.waveform = WAVEFORMS.indexOf(src.waveform) >= 0 ? src.waveform : d.waveform;
    L.dutyCycle = num(src.dutyCycle, d.dutyCycle, 0.1, 0.9);
    L.attack = num(src.attack, d.attack, 0, 10);
    L.decay = num(src.decay, d.decay, 0, 10);
    L.sustain = num(src.sustain, d.sustain, 0, 1);
    L.release = num(src.release, d.release, 0, 10);
    L.startFreq = num(src.startFreq, d.startFreq, 10, 20000);
    L.pitchSlide = num(src.pitchSlide, 0, -120, 120);
    L.pitchAcceleration = num(src.pitchAcceleration, 0, -240, 240);
    L.vibratoDepth = num(src.vibratoDepth, 0, 0, 12);
    L.vibratoRate = num(src.vibratoRate, d.vibratoRate, 0, 60);
    L.arpSemitones = Math.round(num(src.arpSemitones, 0, -24, 24));
    L.arpRate = num(src.arpRate, 0, 0, 80);
    L.filterType = FILTERS.indexOf(src.filterType) >= 0 ? src.filterType : 'none';
    L.cutoff = num(src.cutoff, d.cutoff, 20, 20000);
    L.bitDepth = Math.round(num(src.bitDepth, 16, 1, 16));
    L.sampleRateReduction = Math.round(num(src.sampleRateReduction, 1, 1, 64));
    L.delayTime = num(src.delayTime, 0, 0, 1);
    L.delayFeedback = num(src.delayFeedback, 0, 0, 0.9);
    L.delayMix = num(src.delayMix, 0, 0, 1);
    L.delayOffset = num(src.delayOffset, 0, 0, 10);
    L.gain = num(src.gain, d.gain, 0, 2);
    return L;
  }

  function sanitizePreset(src) {
    var d = defaultPreset();
    src = src || {};
    var p = {};
    p.format = 'chipforge';
    p.version = 1;
    p.generator = str(src.generator, d.generator);
    p.name = str(src.name, d.name);
    p.category = str(src.category, d.category);
    p.seed = Math.round(num(src.seed, 1, 0, 4294967295)) >>> 0;
    var sr = Math.round(num(src.sampleRate, 44100));
    p.sampleRate = sr === 22050 ? 22050 : 44100;
    p.duration = num(src.duration, 0.5, 0.02, 10);
    p.masterGain = num(src.masterGain, 0.9, 0, 2);
    p.softClip = bool(src.softClip, true);
    p.normalize = bool(src.normalize, true);
    p.loop = bool(src.loop, false);
    p.loopCrossfade = num(src.loopCrossfade, 0.05, 0, 2);
    p.fadeIn = num(src.fadeIn, 0.002, 0, 2);
    p.fadeOut = num(src.fadeOut, 0.01, 0, 2);
    p.variationSpread = num(src.variationSpread, 15, 0, 100);
    var layers = Array.isArray(src.layers) && src.layers.length ? src.layers.slice(0, MAX_LAYERS) : [defaultLayer()];
    p.layers = layers.map(sanitizeLayer);
    return p;
  }

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  // ---- Layer rendering ----
  function adsr(t, len, a, d, s, r) {
    if (t < 0 || t >= len) return 0;
    var rel = r < len ? r : len;
    var susStart = len - rel;
    var env;
    if (t < a) env = t / a;
    else if (t < a + d) env = 1 - (1 - s) * ((t - a) / d);
    else env = s;
    if (t >= susStart) {
      var lvl = susStart < a ? susStart / a : (susStart < a + d ? 1 - (1 - s) * ((susStart - a) / d) : s);
      env = lvl * (1 - (t - susStart) / rel);
    }
    return env < 0 ? 0 : env;
  }

  function renderLayer(L, layerIndex, seed, sr, total) {
    var out = new Float64Array(total);
    var off = Math.round(L.delayOffset * sr);
    if (off >= total) return out;
    var len = total - off;
    var rng = new Mulberry32(hash32((seed >>> 0) + Math.imul(layerIndex + 1, 0x9E3779B1)));
    var lfsr = (hash32((seed >>> 0) ^ Math.imul(layerIndex + 1, 0x2545F491)) & 0x7FFF) || 0xACE1;
    var lfsrOut = (lfsr & 1) ? 1 : -1;
    var lfsrClock = 0;
    var phase = 0;
    var base = L.startFreq;
    var wf = L.waveform;
    var duty = L.dutyCycle;
    var lenSec = len / sr;
    var a = L.attack, d = L.decay, s = L.sustain, r = L.release;

    for (var i = 0; i < len; i++) {
      var t = i / sr;
      var u = t / lenSec;
      var semis = L.pitchSlide * u + 0.5 * L.pitchAcceleration * u * u;
      if (L.vibratoDepth > 0 && L.vibratoRate > 0) semis += L.vibratoDepth * Math.sin(TWO_PI * L.vibratoRate * t);
      var f = base * pow2(semis / 12);
      if (L.arpSemitones !== 0 && L.arpRate > 0) {
        var step = Math.floor(t * L.arpRate) % 3;
        if (step === 1) f = base * pow2(L.arpSemitones / 12);
        else if (step === 2) f = base * pow2((2 * L.arpSemitones) / 12);
      }
      if (f < 8) f = 8; else if (f > sr * 0.5) f = sr * 0.5;

      var v;
      if (wf === 'noise') {
        v = rng.next() * 2 - 1;
      } else if (wf === 'lfsr') {
        lfsrClock += f * 16 / sr;
        while (lfsrClock >= 1) {
          lfsrClock -= 1;
          var bit = (lfsr ^ (lfsr >>> 1)) & 1;
          lfsr = (lfsr >>> 1) | (bit << 14);
          lfsrOut = (lfsr & 1) ? 1 : -1;
        }
        v = lfsrOut;
      } else {
        if (wf === 'square') v = phase < duty ? 1 : -1;
        else if (wf === 'pulse') v = phase < duty ? 1 - 2 * (phase / duty) : -0.35;
        else if (wf === 'sawtooth') v = 2 * phase - 1;
        else if (wf === 'triangle') v = phase < 0.5 ? 4 * phase - 1 : 3 - 4 * phase;
        else v = Math.sin(TWO_PI * phase);
        phase += f / sr;
        phase -= Math.floor(phase);
      }
      out[off + i] = v * adsr(t, lenSec, a, d, s, r);
    }

    // Filter: RBJ biquad low-pass / high-pass (Q = 0.707)
    if (L.filterType !== 'none') {
      var fc = Math.min(L.cutoff, sr * 0.45);
      var w0 = TWO_PI * fc / sr;
      var cw = Math.cos(w0), sw = Math.sin(w0);
      var alpha = sw / (2 * 0.7071067811865476);
      var b0, b1, b2;
      if (L.filterType === 'lowpass') { b0 = (1 - cw) / 2; b1 = 1 - cw; b2 = (1 - cw) / 2; }
      else { b0 = (1 + cw) / 2; b1 = -(1 + cw); b2 = (1 + cw) / 2; }
      var a0 = 1 + alpha, a1 = -2 * cw, a2 = 1 - alpha;
      b0 /= a0; b1 /= a0; b2 /= a0; a1 /= a0; a2 /= a0;
      var x1 = 0, x2 = 0, y1 = 0, y2 = 0;
      for (var k = 0; k < total; k++) {
        var x0 = out[k];
        var y0 = b0 * x0 + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
        x2 = x1; x1 = x0; y2 = y1; y1 = y0;
        out[k] = y0;
      }
    }

    // Bitcrusher: bit depth + sample-rate reduction (sample & hold)
    if (L.bitDepth < 16 || L.sampleRateReduction > 1) {
      var levels = Math.pow(2, L.bitDepth - 1);
      var hold = L.sampleRateReduction;
      var held = 0;
      for (var m = 0; m < total; m++) {
        if (m % hold === 0) held = out[m];
        var q = held;
        if (L.bitDepth < 16) {
          q = Math.round(q * levels) / levels;
          if (q > 1) q = 1; else if (q < -1) q = -1;
        }
        out[m] = q;
      }
    }

    // Delay / slapback echo
    if (L.delayTime > 0 && L.delayMix > 0) {
      var D = Math.max(1, Math.round(L.delayTime * sr));
      var wet = new Float64Array(total);
      for (var n = 0; n < total; n++) {
        var fb = n - D >= 0 ? wet[n - D] * L.delayFeedback : 0;
        wet[n] = out[n] + fb;
      }
      for (var e = 0; e < total; e++) {
        var delayed = e - D >= 0 ? wet[e - D] : 0;
        out[e] = out[e] * (1 - L.delayMix) + delayed * L.delayMix;
      }
    }
    return out;
  }

  function synthesize(preset) {
    var p = sanitizePreset(preset);
    var sr = p.sampleRate;
    var total = Math.max(1, Math.round(p.duration * sr));
    var mix = new Float64Array(total);
    var anySolo = p.layers.some(function (L) { return L.enabled && L.solo; });
    var layerOuts = [];
    for (var li = 0; li < p.layers.length; li++) {
      var L = p.layers[li];
      var audible = L.enabled && !L.mute && (!anySolo || L.solo);
      var lo = renderLayer(L, li, p.seed, sr, total);
      layerOuts.push(lo);
      if (!audible) continue;
      for (var i = 0; i < total; i++) mix[i] += lo[i] * L.gain;
    }

    for (var g = 0; g < total; g++) mix[g] *= p.masterGain;

    if (p.softClip) {
      var th = Math.tanh(1.5);
      for (var c = 0; c < total; c++) mix[c] = Math.tanh(mix[c] * 1.5) / th;
    }

    var n = total;
    if (p.loop && p.loopCrossfade > 0 && total > 4) {
      var xf = Math.round(p.loopCrossfade * sr);
      xf = Math.min(xf, Math.floor(total / 2));
      if (xf > 0) {
        var looped = new Float64Array(total - xf);
        for (var q = 0; q < total - xf; q++) looped[q] = mix[q];
        for (var x = 0; x < xf; x++) {
          var w = x / xf;
          looped[x] = mix[x] * w + mix[total - xf + x] * (1 - w);
        }
        mix = looped;
        n = looped.length;
      }
    }

    if (p.normalize) {
      var peak = 0;
      for (var pk = 0; pk < n; pk++) { var av = Math.abs(mix[pk]); if (av > peak) peak = av; }
      if (peak > 1e-9) {
        var target = Math.pow(10, -1 / 20);
        var scale = target / peak;
        for (var sN = 0; sN < n; sN++) mix[sN] *= scale;
      }
    }

    if (!p.loop) {
      var fi = Math.min(Math.round(p.fadeIn * sr), n);
      var fo = Math.min(Math.round(p.fadeOut * sr), n);
      for (var a1 = 0; a1 < fi; a1++) mix[a1] *= a1 / fi;
      for (var a2 = 0; a2 < fo; a2++) mix[n - 1 - a2] *= a2 / fo;
    }

    var pcm = new Int16Array(n);
    for (var z = 0; z < n; z++) {
      var val = mix[z];
      if (!isFinite(val)) val = 0;
      if (val > 1) val = 1; else if (val < -1) val = -1;
      pcm[z] = Math.round(val * 32767);
    }
    return { samples: pcm, sampleRate: sr, preset: p, layerOutputs: layerOuts };
  }

  // ---- Variation generation (deterministic) ----
  // Variation k (1..5) of a preset; same base seed + spread => identical results.
  function makeVariation(preset, k, spread) {
    var p = sanitizePreset(preset);
    spread = num(spread, p.variationSpread, 0, 100) / 100;
    var r = new Mulberry32(hash32((p.seed >>> 0) ^ Math.imul(k, 0x27D4EB2F) ^ 0x5BD1E995));
    var u = function () { return r.next() * 2 - 1; };
    var v = clone(p);
    v.name = p.name + ' Var ' + k;
    // small deterministic duration jitter (timing)
    var f32 = Math.fround; // C# stores preset fields as 32-bit floats
    v.duration = f32(Math.max(0.02, p.duration * (1 + u() * spread * 0.12)));
    for (var i = 0; i < v.layers.length; i++) {
      var L = v.layers[i];
      var pitchSemis = u() * spread * 2.5;          // up to ±2.5 semitones at 100%
      L.startFreq = f32(Math.min(20000, Math.max(10, L.startFreq * pow2(pitchSemis / 12))));
      L.pitchSlide = f32(L.pitchSlide + u() * spread * 4); // ±4 semitones slide change
      L.cutoff = f32(Math.min(20000, Math.max(20, L.cutoff * (1 + u() * spread * 0.6))));
      L.decay = f32(Math.max(0, L.decay * (1 + u() * spread * 0.3)));
      L.delayOffset = f32(Math.max(0, L.delayOffset + u() * spread * 0.01));
      L.dutyCycle = f32(Math.min(0.9, Math.max(0.1, L.dutyCycle + u() * spread * 0.08)));
    }
    // consume one more value so seed changes noise character subtly but deterministically
    v.seed = hash32((p.seed >>> 0) + Math.imul(k, 0x165667B1));
    v.variationSpread = p.variationSpread;
    return sanitizePreset(v);
  }

  function mutate(preset, mutationIndex, spread) {
    var p = sanitizePreset(preset);
    var idx = mutationIndex || 1;
    var v = makeVariation(p, idx, spread);
    v.name = p.name;
    return v;
  }

  var api = {
    VERSION: VERSION, WAVEFORMS: WAVEFORMS, FILTERS: FILTERS, MAX_LAYERS: MAX_LAYERS,
    Mulberry32: Mulberry32, hash32: hash32,
    defaultLayer: defaultLayer, defaultPreset: defaultPreset,
    sanitizeLayer: sanitizeLayer, sanitizePreset: sanitizePreset, clone: clone,
    synthesize: synthesize, makeVariation: makeVariation, mutate: mutate
  };
  global.ChipForgeSynth = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : window);
