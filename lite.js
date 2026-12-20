/*!
 * ChipForge Studio Lite v1.0.0 (Free Browser Edition) — UI controller, visualizers, playback & exports
 * Copyright (c) 2026 Zhang Jun Wen
 */
(function () {
  'use strict';
  var S = window.ChipForgeSynth, W = window.ChipForgeWav, Z = window.ChipForgeZip;
  var PRESETS = window.ChipForgePresets.PRESETS;
  var CATS = window.ChipForgePresets.CATEGORIES;

  var state = {
    preset: S.sanitizePreset(PRESETS[0]),
    presetIndex: 0,
    layer: 0,
    render: null,
    variations: [],
    mutationCount: 0,
    baseForMutation: null,
    playhead: -1
  };

  var $ = function (id) { return document.getElementById(id); };
  function setStatus(msg) { $('statusBar').textContent = msg; }

  // ---------------- downloads ----------------
  function download(bytes, filename, mime) {
    var blob = new Blob([bytes], { type: mime || 'application/octet-stream' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click();
    setTimeout(function () { document.body.removeChild(a); URL.revokeObjectURL(url); }, 1500);
  }
  function safeName(s) { return String(s).replace(/[^A-Za-z0-9]+/g, '_').replace(/^_+|_+$/g, '') || 'sfx'; }
  function presetJson(p) { return JSON.stringify(S.sanitizePreset(p), null, 2) + '\n'; }

  // ---------------- render ----------------
  function rerender() {
    state.render = S.synthesize(state.preset);
    renderVariations();
    drawWave();
    drawSpectrum();
    updateStats();
    updateHeader();
  }

  function updateHeader() {
    $('sfxName').textContent = state.preset.name;
    var L = state.preset.layers.length;
    $('sfxMeta').textContent = state.preset.category + ' • ' + L + ' layer' + (L > 1 ? 's' : '') + ' • seed ' + state.preset.seed + (state.preset.loop ? ' • seamless loop' : '');
  }

  function db(x) { return x > 1e-9 ? (20 * Math.log10(x)).toFixed(1) : '-∞'; }

  function updateStats() {
    var s = state.render.samples, peak = 0, sum = 0;
    for (var i = 0; i < s.length; i++) { var v = Math.abs(s[i]) / 32768; if (v > peak) peak = v; sum += v * v; }
    $('statDur').textContent = (s.length / state.render.sampleRate).toFixed(2) + ' s';
    $('statPeak').textContent = db(peak) + ' dB';
    $('statRms').textContent = db(Math.sqrt(sum / s.length)) + ' dB';
    $('statSamples').textContent = s.length.toLocaleString('en-US') + ' @ ' + (state.render.sampleRate / 1000).toFixed(state.render.sampleRate % 1000 ? 2 : 1) + ' kHz';
  }

  function fitCanvas(c) {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = Math.max(10, Math.round(c.clientWidth * dpr)), h = Math.max(10, Math.round(c.clientHeight * dpr));
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    return { w: w, h: h, dpr: dpr };
  }

  var LAYER_COLORS = ['#22d3ee', '#a78bfa', '#fb923c', '#34d399'];

  function drawWave() {
    var c = $('waveCanvas'), g = c.getContext('2d'), d = fitCanvas(c), w = d.w, h = d.h;
    g.fillStyle = '#070a13'; g.fillRect(0, 0, w, h);
    // grid
    g.strokeStyle = '#16203a'; g.lineWidth = 1;
    for (var gx = 0; gx <= 10; gx++) { var x = Math.round(gx * w / 10) + 0.5; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    g.strokeStyle = '#22304f'; g.beginPath(); g.moveTo(0, h / 2 + 0.5); g.lineTo(w, h / 2 + 0.5); g.stroke();
    var s = state.render.samples, n = s.length;
    // faint per-layer traces
    var outs = state.render.layerOutputs || [];
    for (var li = 0; li < outs.length && li < state.preset.layers.length; li++) {
      var L = state.preset.layers[li];
      if (!L.enabled || L.mute) continue;
      g.strokeStyle = LAYER_COLORS[li % 4] + '55'; g.lineWidth = 1 * d.dpr;
      g.beginPath();
      for (var px = 0; px < w; px++) {
        var a0 = Math.floor(px * n / w), a1 = Math.max(a0 + 1, Math.floor((px + 1) * n / w));
        var mx = 0; for (var k = a0; k < a1 && k < outs[li].length; k++) if (Math.abs(outs[li][k]) > Math.abs(mx)) mx = outs[li][k];
        var y = h / 2 - mx * L.gain * (h / 2 - 6 * d.dpr) * 0.9;
        if (px === 0) g.moveTo(px, y); else g.lineTo(px, y);
      }
      g.stroke();
    }
    // master min/max envelope
    var grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#67e8f9'); grad.addColorStop(0.5, '#22d3ee'); grad.addColorStop(1, '#8b5cf6');
    g.fillStyle = grad;
    for (var x2 = 0; x2 < w; x2++) {
      var i0 = Math.floor(x2 * n / w), i1 = Math.max(i0 + 1, Math.floor((x2 + 1) * n / w));
      var mn = 1, mxx = -1;
      for (var j = i0; j < i1 && j < n; j++) { var sv = s[j] / 32768; if (sv < mn) mn = sv; if (sv > mxx) mxx = sv; }
      if (mn > mxx) { mn = 0; mxx = 0; }
      var yt = h / 2 - mxx * (h / 2 - 6 * d.dpr), yb = h / 2 - mn * (h / 2 - 6 * d.dpr);
      g.fillRect(x2, yt, 1, Math.max(1 * d.dpr, yb - yt));
    }
    // time ticks
    g.fillStyle = '#6b7a9c'; g.font = (10 * d.dpr) + 'px sans-serif';
    var dur = n / state.render.sampleRate;
    for (var t = 1; t < 10; t++) g.fillText((dur * t / 10 * 1000).toFixed(0) + ' ms', t * w / 10 + 3 * d.dpr, h - 5 * d.dpr);
    if (state.playhead >= 0) {
      g.strokeStyle = '#fde68a'; g.lineWidth = 2 * d.dpr;
      var xp = state.playhead * w; g.beginPath(); g.moveTo(xp, 0); g.lineTo(xp, h); g.stroke();
    }
  }

  // iterative radix-2 FFT
  function fft(re, im) {
    var n = re.length, i, j = 0, bit, len;
    for (i = 1; i < n; i++) {
      bit = n >> 1;
      for (; j & bit; bit >>= 1) j ^= bit;
      j ^= bit;
      if (i < j) { var tr = re[i]; re[i] = re[j]; re[j] = tr; var ti = im[i]; im[i] = im[j]; im[j] = ti; }
    }
    for (len = 2; len <= n; len <<= 1) {
      var ang = -2 * Math.PI / len, wr = Math.cos(ang), wi = Math.sin(ang);
      for (i = 0; i < n; i += len) {
        var cr = 1, ci = 0;
        for (j = 0; j < len / 2; j++) {
          var ur = re[i + j], ui = im[i + j];
          var vr = re[i + j + len / 2] * cr - im[i + j + len / 2] * ci;
          var vi = re[i + j + len / 2] * ci + im[i + j + len / 2] * cr;
          re[i + j] = ur + vr; im[i + j] = ui + vi;
          re[i + j + len / 2] = ur - vr; im[i + j + len / 2] = ui - vi;
          var ncr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = ncr;
        }
      }
    }
  }

  function spectrum() {
    var s = state.render.samples, N = 2048;
    var avg = new Float64Array(N / 2);
    var hop = Math.max(N / 2, Math.floor(s.length / 24));
    var frames = 0;
    for (var start = 0; start < Math.max(1, s.length - N / 4); start += hop) {
      var re = new Float64Array(N), im = new Float64Array(N);
      for (var i = 0; i < N; i++) {
        var v = start + i < s.length ? s[start + i] / 32768 : 0;
        re[i] = v * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / (N - 1)));
      }
      fft(re, im);
      for (var b = 0; b < N / 2; b++) avg[b] += Math.sqrt(re[b] * re[b] + im[b] * im[b]);
      frames++;
      if (frames > 48) break;
    }
    for (var q = 0; q < avg.length; q++) avg[q] /= Math.max(1, frames);
    return avg;
  }

  function drawSpectrum() {
    var c = $('specCanvas'), g = c.getContext('2d'), d = fitCanvas(c), w = d.w, h = d.h;
    g.fillStyle = '#070a13'; g.fillRect(0, 0, w, h);
    var mag = spectrum(), sr = state.render.sampleRate, N = mag.length * 2;
    var fMin = 20, fMax = sr / 2;
    var top = 18 * d.dpr, bottom = h - 14 * d.dpr;
    var dbMax = -10, dbMin = -90;
    function fx(f) { return (Math.log(f / fMin) / Math.log(fMax / fMin)) * w; }
    // grid lines at 100, 1k, 10k
    g.font = (10 * d.dpr) + 'px sans-serif';
    [50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000].forEach(function (f) {
      if (f >= fMax) return;
      var x = Math.round(fx(f)) + 0.5;
      g.strokeStyle = '#16203a'; g.beginPath(); g.moveTo(x, top); g.lineTo(x, bottom); g.stroke();
      g.fillStyle = '#6b7a9c'; g.fillText(f >= 1000 ? (f / 1000) + 'k' : String(f), x + 3 * d.dpr, h - 3 * d.dpr);
    });
    var bars = Math.floor(w / (3 * d.dpr));
    var grad = g.createLinearGradient(0, top, 0, bottom);
    grad.addColorStop(0, '#fb923c'); grad.addColorStop(0.5, '#a78bfa'); grad.addColorStop(1, '#22d3ee');
    g.fillStyle = grad;
    var ref = N / 4;
    for (var bx = 0; bx < bars; bx++) {
      var f0 = fMin * Math.pow(fMax / fMin, bx / bars), f1 = fMin * Math.pow(fMax / fMin, (bx + 1) / bars);
      var b0 = Math.floor(f0 * N / sr), b1 = Math.max(b0 + 1, Math.ceil(f1 * N / sr));
      var m = 0; for (var b = b0; b < b1 && b < mag.length; b++) if (mag[b] > m) m = mag[b];
      var dbv = 20 * Math.log10(m / ref + 1e-12);
      var tnorm = Math.max(0, Math.min(1, (dbv - dbMin) / (dbMax - dbMin)));
      var bh = tnorm * (bottom - top);
      var x = bx * w / bars;
      g.fillRect(x, bottom - bh, Math.max(1, w / bars - 1 * d.dpr), bh);
    }
  }

  function drawMini(c, samples) {
    var g = c.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = Math.max(10, Math.round(c.clientWidth * dpr)); c.height = Math.max(10, Math.round(c.clientHeight * dpr));
    var w = c.width, h = c.height;
    g.fillStyle = '#070a13'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#a78bfa';
    var n = samples.length;
    for (var x = 0; x < w; x++) {
      var i0 = Math.floor(x * n / w), i1 = Math.max(i0 + 1, Math.floor((x + 1) * n / w));
      var mn = 1, mx = -1;
      for (var j = i0; j < i1 && j < n; j++) { var v = samples[j] / 32768; if (v < mn) mn = v; if (v > mx) mx = v; }
      if (mn > mx) { mn = 0; mx = 0; }
      var yt = h / 2 - mx * (h / 2 - 2), yb = h / 2 - mn * (h / 2 - 2);
      g.fillRect(x, yt, 1, Math.max(1, yb - yt));
    }
  }

  // ---------------- variations ----------------
  function renderVariations() {
    state.variations = [];
    var grid = $('varGrid'); grid.innerHTML = '';
    for (var k = 1; k <= 5; k++) {
      var vp = S.makeVariation(state.preset, k, state.preset.variationSpread);
      var vr = S.synthesize(vp);
      state.variations.push({ preset: vp, render: vr });
      var card = document.createElement('div');
      card.className = 'var-card'; card.dataset.var = String(k);
      card.title = 'Play variation ' + k;
      var cv = document.createElement('canvas');
      var lab = document.createElement('div'); lab.className = 'vn'; lab.textContent = 'sfx_0' + k;
      card.appendChild(cv); card.appendChild(lab);
      (function (idx) { card.addEventListener('click', function () { play(state.variations[idx].render); }); })(k - 1);
      grid.appendChild(card);
      drawMini(cv, vr.samples);
    }
  }

  function buildPackZip() {
    var base = safeName(state.preset.name).toLowerCase();
    var entries = [];
    var manifest = {
      generator: 'ChipForge Studio ' + S.VERSION,
      name: state.preset.name,
      baseSeed: state.preset.seed,
      variationSpread: state.preset.variationSpread,
      sampleRate: state.preset.sampleRate,
      files: []
    };
    for (var k = 0; k < 5; k++) {
      var v = state.variations[k];
      var fn = 'sfx_0' + (k + 1) + '.wav';
      entries.push({ name: fn, data: W.encodeWav(v.render.samples, v.render.sampleRate) });
      manifest.files.push({ file: fn, variation: k + 1, seed: v.preset.seed, duration: +(v.render.samples.length / v.render.sampleRate).toFixed(4) });
    }
    entries.push({ name: base + '.chipforge.json', data: presetJson(state.preset) });
    entries.push({ name: 'manifest.json', data: JSON.stringify(manifest, null, 2) + '\n' });
    entries.push({ name: 'README.txt', data: packReadme(base) });
    return { bytes: Z.createZip(entries), filename: base + '_5x_variation_pack.zip' };
  }

  function packReadme(base) {
    return [
      'ChipForge Studio v1.0.0 — 5x Variation Pack',
      'Copyright (c) 2026 Zhang Jun Wen',
      '',
      'Contents:',
      '  sfx_01.wav .. sfx_05.wav   16-bit PCM mono variations (subtle pitch / timing / filter changes)',
      '  ' + base + '.chipforge.json  Source preset (compatible with the ChipForge Studio Unity Editor package)',
      '  manifest.json              Seeds and durations of each variation',
      '',
      'Engine usage:',
      '  Unity   — drag the .wav files into Assets; pick a random variation per play (Random.Range) to avoid repetition.',
      '  Godot 4 — import the .wav files; use AudioStreamRandomizer to cycle through the 5 variations.',
      '  Unreal  — import the .wav files as Sound Waves (16-bit PCM) and use a Sound Cue Random node.',
      '',
      'All generated WAV files are 100% owned by you: royalty-free, commercial use allowed, no attribution required.',
      ''
    ].join('\n');
  }

  // ---------------- playback ----------------
  var audioCtx = null, currentSrc = null, rafId = 0;
  function getCtx() {
    if (audioCtx) return audioCtx;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { audioCtx = new AC(); } catch (e) { audioCtx = null; }
    return audioCtx;
  }
  function stopPlayback() {
    if (currentSrc) { try { currentSrc.stop(); } catch (e) {} currentSrc = null; }
    if (rafId) cancelAnimationFrame(rafId);
    state.playhead = -1; drawWave();
  }
  function play(render) {
    render = render || state.render;
    stopPlayback();
    var ctx = getCtx();
    if (!ctx) { setStatus('Audio device unavailable — waveform preview and exports still work.'); return; }
    try {
      if (ctx.state === 'suspended') ctx.resume();
      var buf = ctx.createBuffer(1, render.samples.length, render.sampleRate);
      var ch = buf.getChannelData(0);
      for (var i = 0; i < render.samples.length; i++) ch[i] = render.samples[i] / 32768;
      var src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = $('chkAutoLoop').checked || false;
      src.connect(ctx.destination);
      var t0 = ctx.currentTime;
      src.start();
      currentSrc = src;
      var dur = render.samples.length / render.sampleRate;
      src.onended = function () { if (currentSrc === src) { currentSrc = null; state.playhead = -1; drawWave(); } };
      if (render === state.render) {
        var tick = function () {
          if (currentSrc !== src) return;
          var el = ctx.currentTime - t0;
          state.playhead = src.loop ? (el % dur) / dur : Math.min(1, el / dur);
          drawWave();
          rafId = requestAnimationFrame(tick);
        };
        rafId = requestAnimationFrame(tick);
      }
    } catch (e) {
      setStatus('Playback unavailable (' + e.message + ') — exports still work.');
    }
  }

  // ---------------- Lite gating ----------------
  var FREE_PRESETS = ['Laser Shot', 'Heavy Explosion', 'Crisp Jump', 'Coin Chime', 'Soft Click', 'Confirm Chime', 'Portal Hum (Loop)', 'Electric Zap'];
  var PRO_URL = 'https://wuyoung.gumroad.com/l/xarptr';
  function showProModal(reason) {
    $('proModalReason').textContent = reason || '';
    $('proModal').classList.remove('hidden');
    setStatus('Pro feature — ' + (reason || ''));
  }
  function hideProModal() { $('proModal').classList.add('hidden'); }
  function bindModal() {
    $('proModalClose').addEventListener('click', hideProModal);
    $('proModalDismiss').addEventListener('click', hideProModal);
    $('proModal').addEventListener('click', function (e) { if (e.target === $('proModal')) hideProModal(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') hideProModal(); });
  }

  // ---------------- preset list ----------------
  function buildPresetList() {
    var list = $('presetList'), q = ($('presetSearch').value || '').toLowerCase();
    list.innerHTML = '';
    CATS.forEach(function (cat) {
      var items = PRESETS.map(function (p, i) { return { p: p, i: i }; }).filter(function (o) { return o.p.category === cat && o.p.name.toLowerCase().indexOf(q) >= 0; });
      if (!items.length) return;
      var t = document.createElement('div'); t.className = 'cat-title'; t.textContent = cat; list.appendChild(t);
      items.forEach(function (o) {
        var b = document.createElement('button');
        var free = FREE_PRESETS.indexOf(o.p.name) >= 0;
        b.className = 'preset-item' + (o.p.name === state.preset.name ? ' active' : '') + (free ? '' : ' pro-locked');
        b.dataset.preset = String(o.i);
        b.dataset.free = free ? '1' : '0';
        b.innerHTML = '<span></span><span class="mini"></span>';
        b.children[0].textContent = o.p.name;
        if (free) { b.children[1].textContent = o.p.duration.toFixed(2) + 's'; }
        else { b.children[1].className = 'pro-badge'; b.children[1].textContent = 'Pro'; }
        b.addEventListener('click', function () {
          if (!free) { showProModal('The "' + o.p.name + '" preset is part of ChipForge Studio Pro. Lite includes 8 free presets.'); return; }
          loadPreset(o.i); play();
        });
        list.appendChild(b);
      });
    });
  }

  function loadPreset(i) {
    if (FREE_PRESETS.indexOf(PRESETS[i].name) < 0) { showProModal('The "' + PRESETS[i].name + '" preset is part of ChipForge Studio Pro.'); return false; }
    state.presetIndex = i;
    state.preset = S.clone(PRESETS[i]);
    state.preset.sampleRate = 22050;
    state.layer = 0; state.mutationCount = 0;
    syncAll();
    setStatus('Loaded preset: ' + state.preset.name);
    return true;
  }

  // ---------------- master controls ----------------
  function syncMaster() {
    var p = state.preset;
    $('mName').value = p.name;
    $('mSeed').value = p.seed;
    $('mDuration').value = +p.duration.toFixed(3);
    $('mSampleRate').value = String(p.sampleRate);
    $('mMasterGain').value = p.masterGain; $('vMasterGain').textContent = p.masterGain.toFixed(2);
    $('mFadeIn').value = Math.round(p.fadeIn * 1000);
    $('mFadeOut').value = Math.round(p.fadeOut * 1000);
    $('mLoopXf').value = Math.round(p.loopCrossfade * 1000);
    $('mSoftClip').checked = p.softClip;
    $('mNormalize').checked = p.normalize;
    $('mLoop').checked = p.loop;
    $('mSpread').value = p.variationSpread; $('vSpread').textContent = Math.round(p.variationSpread) + '%';
  }

  function bindMaster() {
    var upd = function (fn) { return function (e) { fn(e.target); state.preset = S.sanitizePreset(state.preset); syncMaster(); rerender(); }; };
    $('mName').addEventListener('change', upd(function (t) { state.preset.name = t.value || 'Untitled'; buildPresetList(); }));
    $('mSeed').addEventListener('change', upd(function (t) { state.preset.seed = parseInt(t.value, 10) || 0; }));
    $('mDuration').addEventListener('change', upd(function (t) { state.preset.duration = parseFloat(t.value); }));
    $('mSampleRate').addEventListener('change', function (e) {
      if (e.target.value === '44100') showProModal('44,100 Hz HD rendering & export is a Pro feature. Lite uses 22,050 Hz.');
      state.preset.sampleRate = 22050; syncMaster(); rerender();
    });
    $('mMasterGain').addEventListener('input', upd(function (t) { state.preset.masterGain = parseFloat(t.value); }));
    $('mFadeIn').addEventListener('change', upd(function (t) { state.preset.fadeIn = (parseFloat(t.value) || 0) / 1000; }));
    $('mFadeOut').addEventListener('change', upd(function (t) { state.preset.fadeOut = (parseFloat(t.value) || 0) / 1000; }));
    $('mLoopXf').addEventListener('change', upd(function (t) { state.preset.loopCrossfade = (parseFloat(t.value) || 0) / 1000; }));
    $('mSoftClip').addEventListener('change', upd(function (t) { state.preset.softClip = t.checked; }));
    $('mNormalize').addEventListener('change', upd(function (t) { state.preset.normalize = t.checked; }));
    $('mLoop').addEventListener('change', upd(function (t) { state.preset.loop = t.checked; }));
    $('mSpread').addEventListener('input', function (e) { state.preset.variationSpread = parseFloat(e.target.value); $('vSpread').textContent = Math.round(state.preset.variationSpread) + '%'; renderVariations(); });
  }

  // ---------------- layer editor ----------------
  var WF_LABELS = { square: 'Square (Duty)', pulse: 'Pulse', sawtooth: 'Sawtooth', triangle: 'Triangle', sine: 'Sine', noise: 'White Noise', lfsr: 'Retro LFSR / Metallic Noise' };

  function buildLayerTabs() {
    var tabs = $('layerTabs'); tabs.innerHTML = '';
    state.preset.layers.forEach(function (L, i) {
      var row = document.createElement('div');
      row.className = 'layer-tab' + (i === state.layer ? ' active' : '');
      row.dataset.layer = String(i);
      var dot = document.createElement('span'); dot.style.cssText = 'width:9px;height:9px;border-radius:50%;background:' + LAYER_COLORS[i % 4] + (L.enabled ? '' : ';opacity:.3');
      var nm = document.createElement('span'); nm.className = 'lname'; nm.textContent = (i + 1) + '. ' + L.name;
      var wv = document.createElement('span'); wv.className = 'lwave'; wv.textContent = L.waveform;
      var m = document.createElement('button'); m.className = 'ms' + (L.mute ? ' on-m' : ''); m.textContent = 'M'; m.title = 'Mute';
      var so = document.createElement('button'); so.className = 'ms' + (L.solo ? ' on-s' : ''); so.textContent = 'S'; so.title = 'Solo';
      m.addEventListener('click', function (e) { e.stopPropagation(); L.mute = !L.mute; buildLayerTabs(); rerender(); });
      so.addEventListener('click', function (e) { e.stopPropagation(); L.solo = !L.solo; buildLayerTabs(); rerender(); });
      row.addEventListener('click', function () { state.layer = i; buildLayerTabs(); buildLayerEditor(); });
      row.appendChild(dot); row.appendChild(nm); row.appendChild(wv); row.appendChild(m); row.appendChild(so);
      tabs.appendChild(row);
    });
    $('btnLayerAdd').disabled = state.preset.layers.length >= 4;
    $('btnLayerDup').disabled = state.preset.layers.length >= 4;
    $('btnLayerDel').disabled = state.preset.layers.length <= 1;
  }

  function ctlRange(label, key, min, max, step, fmt, full) {
    var L = state.preset.layers[state.layer];
    var wrap = document.createElement('label'); wrap.className = 'ctl' + (full ? ' full' : '');
    var sp = document.createElement('span');
    var b = document.createElement('b');
    var f = fmt || function (v) { return String(v); };
    b.textContent = f(L[key]);
    sp.textContent = label + ' '; sp.appendChild(b);
    var inp = document.createElement('input'); inp.type = 'range'; inp.min = min; inp.max = max; inp.step = step; inp.value = L[key];
    inp.dataset.key = key;
    inp.addEventListener('input', function () {
      var LL = state.preset.layers[state.layer];
      LL[key] = parseFloat(inp.value);
      state.preset.layers[state.layer] = S.sanitizeLayer(LL);
      b.textContent = f(state.preset.layers[state.layer][key]);
      buildLayerTabs(); rerender();
    });
    wrap.appendChild(sp); wrap.appendChild(inp);
    return wrap;
  }
  function ctlSelect(label, key, options, labels) {
    var L = state.preset.layers[state.layer];
    var wrap = document.createElement('label'); wrap.className = 'ctl';
    var sp = document.createElement('span'); sp.textContent = label;
    var sel = document.createElement('select'); sel.dataset.key = key;
    options.forEach(function (o, i) { var op = document.createElement('option'); op.value = o; op.textContent = labels ? labels[i] : o; sel.appendChild(op); });
    sel.value = L[key];
    sel.addEventListener('change', function () { state.preset.layers[state.layer][key] = sel.value; buildLayerTabs(); buildLayerEditor(); rerender(); });
    wrap.appendChild(sp); wrap.appendChild(sel);
    return wrap;
  }
  function groupTitle(t) { var d = document.createElement('div'); d.className = 'group-title'; d.textContent = t; return d; }
  var ms = function (v) { return Math.round(v * 1000) + ' ms'; };
  var hz = function (v) { return Math.round(v) + ' Hz'; };
  var st = function (v) { return (v > 0 ? '+' : '') + (+v).toFixed(1) + ' st'; };

  function buildLayerEditor() {
    var ed = $('layerEditor'); ed.innerHTML = '';
    var L = state.preset.layers[state.layer];
    $('layerTitle').textContent = 'Layer ' + (state.layer + 1) + ' — ' + L.name;
    var nameWrap = document.createElement('label'); nameWrap.className = 'ctl';
    nameWrap.innerHTML = '<span>Layer Name</span>';
    var ni = document.createElement('input'); ni.type = 'text'; ni.id = 'lName'; ni.value = L.name; ni.maxLength = 32;
    ni.addEventListener('change', function () { L.name = ni.value || 'Layer'; buildLayerTabs(); buildLayerEditor(); });
    nameWrap.appendChild(ni);
    ed.appendChild(nameWrap);
    ed.appendChild(ctlSelect('Waveform', 'waveform', S.WAVEFORMS, S.WAVEFORMS.map(function (w) { return WF_LABELS[w]; })));
    ed.appendChild(ctlRange('Duty Cycle', 'dutyCycle', 0.1, 0.9, 0.01, function (v) { return Math.round(v * 100) + '%'; }));
    ed.appendChild(ctlRange('Gain', 'gain', 0, 2, 0.01, function (v) { return (+v).toFixed(2); }));
    ed.appendChild(groupTitle('Envelope (ADSR)'));
    ed.appendChild(ctlRange('Attack', 'attack', 0, 2, 0.001, ms));
    ed.appendChild(ctlRange('Decay', 'decay', 0, 3, 0.001, ms));
    ed.appendChild(ctlRange('Sustain', 'sustain', 0, 1, 0.01, function (v) { return (+v).toFixed(2); }));
    ed.appendChild(ctlRange('Release', 'release', 0, 3, 0.001, ms));
    ed.appendChild(groupTitle('Pitch'));
    ed.appendChild(ctlRange('Start Frequency', 'startFreq', 20, 12000, 1, hz, true));
    ed.appendChild(ctlRange('Pitch Slide', 'pitchSlide', -48, 48, 0.5, st));
    ed.appendChild(ctlRange('Pitch Acceleration', 'pitchAcceleration', -96, 96, 0.5, st));
    ed.appendChild(ctlRange('Vibrato Depth', 'vibratoDepth', 0, 12, 0.05, st));
    ed.appendChild(ctlRange('Vibrato Rate', 'vibratoRate', 0, 60, 0.5, hz));
    ed.appendChild(ctlRange('Arpeggio Step', 'arpSemitones', -24, 24, 1, function (v) { return v + ' st'; }));
    ed.appendChild(ctlRange('Arpeggio Rate', 'arpRate', 0, 60, 0.5, hz));
    ed.appendChild(groupTitle('Filter & Bitcrusher'));
    ed.appendChild(ctlSelect('Filter', 'filterType', S.FILTERS, ['None', 'Low-Pass', 'High-Pass']));
    ed.appendChild(ctlRange('Cutoff', 'cutoff', 20, 20000, 10, hz));
    ed.appendChild(ctlRange('Bit Depth', 'bitDepth', 1, 16, 1, function (v) { return v + '-bit'; }));
    ed.appendChild(ctlRange('Sample-Rate Reduction', 'sampleRateReduction', 1, 32, 1, function (v) { return '÷' + v; }));
    ed.appendChild(groupTitle('Delay / Echo & Timing'));
    ed.appendChild(ctlRange('Delay Time', 'delayTime', 0, 0.6, 0.005, ms));
    ed.appendChild(ctlRange('Delay Feedback', 'delayFeedback', 0, 0.9, 0.01, function (v) { return (+v).toFixed(2); }));
    ed.appendChild(ctlRange('Delay Mix', 'delayMix', 0, 1, 0.01, function (v) { return (+v).toFixed(2); }));
    ed.appendChild(ctlRange('Layer Delay Offset', 'delayOffset', 0, 2, 0.005, ms));
    var en = document.createElement('label'); en.className = 'chk full';
    var cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = L.enabled; cb.id = 'lEnabled';
    cb.addEventListener('change', function () { L.enabled = cb.checked; buildLayerTabs(); rerender(); });
    en.appendChild(cb); en.appendChild(document.createTextNode(' Layer enabled'));
    ed.appendChild(en);
  }

  function bindLayers() {
    $('btnLayerAdd').addEventListener('click', function () {
      if (state.preset.layers.length >= 4) return;
      var nl = S.defaultLayer(); nl.name = 'Layer ' + (state.preset.layers.length + 1);
      state.preset.layers.push(nl); state.layer = state.preset.layers.length - 1;
      buildLayerTabs(); buildLayerEditor(); rerender();
    });
    $('btnLayerDup').addEventListener('click', function () {
      if (state.preset.layers.length >= 4) return;
      var c = S.clone(state.preset.layers[state.layer]); c.name = c.name + ' Copy';
      state.preset.layers.splice(state.layer + 1, 0, c); state.layer++;
      buildLayerTabs(); buildLayerEditor(); rerender();
    });
    $('btnLayerDel').addEventListener('click', function () {
      if (state.preset.layers.length <= 1) return;
      state.preset.layers.splice(state.layer, 1); state.layer = Math.max(0, state.layer - 1);
      buildLayerTabs(); buildLayerEditor(); rerender();
    });
  }

  // ---------------- import ----------------
  function importJsonText(txt) {
    var obj = JSON.parse(txt);
    if (!obj || typeof obj !== 'object' || !Array.isArray(obj.layers)) throw new Error('Not a ChipForge preset');
    state.preset = S.sanitizePreset(obj); state.layer = 0;
    syncAll();
  }

  function syncAll() {
    syncMaster(); buildPresetList(); buildLayerTabs(); buildLayerEditor(); rerender();
  }

  // ---------------- exports ----------------
  function exportWavBytesLite() {
    var p = S.clone(state.preset); p.sampleRate = 22050;
    var r = S.synthesize(p);
    return W.encodeWav(r.samples, r.sampleRate);
  }
  function exportWav() {
    var bytes = exportWavBytesLite();
    download(bytes, safeName(state.preset.name) + '_22050.wav', 'audio/wav');
    setStatus('Exported ' + safeName(state.preset.name) + '_22050.wav (22,050 Hz, 16-bit PCM mono) — Lite edition');
    return bytes;
  }
  function exportJson() {
    download(presetJson(state.preset), safeName(state.preset.name) + '.chipforge.json', 'application/json');
    setStatus('Exported preset ' + safeName(state.preset.name) + '.chipforge.json');
  }
  function exportPack() {
    var pk = buildPackZip();
    download(pk.bytes, pk.filename, 'application/zip');
    setStatus('Exported ' + pk.filename + ' — 5 variations + manifest.json + preset');
    return pk;
  }
  function mutate() {
    state.mutationCount++;
    var m = S.mutate(state.preset, state.mutationCount * 7 + 3, state.preset.variationSpread);
    state.preset = m;
    syncAll(); play();
    setStatus('Mutated (spread ' + Math.round(state.preset.variationSpread) + '%) — seed ' + state.preset.seed);
  }

  function bindTop() {
    $('btnPlay').addEventListener('click', function () { play(); });
    $('btnStop').addEventListener('click', stopPlayback);
    $('btnRandomSeed').addEventListener('click', function () {
      state.preset.seed = Math.floor(Math.random() * 4294967295) >>> 0; syncMaster(); rerender();
    });
    $('btnExportWav').addEventListener('click', exportWav);
    $('btnExportJson').addEventListener('click', function () { showProModal('.chipforge.json preset export is a Pro feature (shared with the Unity Editor package).'); });
    $('btnExportPack').addEventListener('click', function () { showProModal('The 5x Batch Variation Pack ZIP is a Pro feature.'); });
    $('btnExportPack2').addEventListener('click', function () { showProModal('The 5x Batch Variation Pack ZIP is a Pro feature.'); });
    $('btnExportWavHd').addEventListener('click', function () { showProModal('44,100 Hz HD WAV export is a Pro feature. Lite exports 22,050 Hz 16-bit WAV for free.'); });
    $('btnUnityPro').addEventListener('click', function () { showProModal('The Unity Editor package (One-click Bake WAV + 5x Variations) is included in Pro.'); });
    $('btnMutate').addEventListener('click', mutate);
    $('btnGenVars').addEventListener('click', function () { renderVariations(); setStatus('Rendered 5 deterministic variations at ' + Math.round(state.preset.variationSpread) + '% spread.'); });
    $('presetSearch').addEventListener('input', buildPresetList);
    document.addEventListener('keydown', function (e) {
      if (e.code === 'Space' && !(e.target && /INPUT|SELECT|TEXTAREA/.test(e.target.tagName))) { e.preventDefault(); play(); }
    });
    window.addEventListener('resize', function () { drawWave(); drawSpectrum(); renderVariations(); });
  }

  // Test / automation API
  window.ChipForgeApp = {
    state: state,
    loadPreset: loadPreset,
    rerender: rerender,
    mutate: mutate,
    buildPackZip: buildPackZip,
    presetJson: presetJson,
    exportWavBytes: function () { return W.encodeWav(state.render.samples, state.render.sampleRate); },
    exportWavBytesLite: exportWavBytesLite,
    freePresets: FREE_PRESETS,
    proUrl: PRO_URL,
    showProModal: showProModal,
    importJsonText: importJsonText,
    presets: PRESETS
  };

  bindMaster(); bindLayers(); bindTop(); bindModal();
  loadPreset(0);
})();
