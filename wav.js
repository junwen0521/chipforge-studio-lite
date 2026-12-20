/*!
 * ChipForge Studio — 16-bit PCM mono WAV writer + RIFF parser
 * Copyright (c) 2026 Zhang Jun Wen
 */
(function (global) {
  'use strict';

  function encodeWav(samples, sampleRate) {
    var n = samples.length;
    var buf = new ArrayBuffer(44 + n * 2);
    var dv = new DataView(buf);
    function ws(off, s) { for (var i = 0; i < s.length; i++) dv.setUint8(off + i, s.charCodeAt(i)); }
    ws(0, 'RIFF');
    dv.setUint32(4, 36 + n * 2, true);
    ws(8, 'WAVE');
    ws(12, 'fmt ');
    dv.setUint32(16, 16, true);
    dv.setUint16(20, 1, true);          // PCM
    dv.setUint16(22, 1, true);          // mono
    dv.setUint32(24, sampleRate, true);
    dv.setUint32(28, sampleRate * 2, true);
    dv.setUint16(32, 2, true);
    dv.setUint16(34, 16, true);
    ws(36, 'data');
    dv.setUint32(40, n * 2, true);
    for (var i = 0; i < n; i++) dv.setInt16(44 + i * 2, samples[i], true);
    return new Uint8Array(buf);
  }

  function parseWav(bytes) {
    var b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    var dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
    var tag = function (o) { return String.fromCharCode(b[o], b[o + 1], b[o + 2], b[o + 3]); };
    if (b.length < 44 || tag(0) !== 'RIFF' || tag(8) !== 'WAVE') return { valid: false };
    var info = { valid: true, format: dv.getUint16(20, true), channels: dv.getUint16(22, true),
      sampleRate: dv.getUint32(24, true), bits: dv.getUint16(34, true) };
    var off = 12, dataOff = -1, dataLen = 0;
    while (off + 8 <= b.length) {
      var id = tag(off), len = dv.getUint32(off + 4, true);
      if (id === 'fmt ') { info.format = dv.getUint16(off + 8, true); info.channels = dv.getUint16(off + 10, true); info.sampleRate = dv.getUint32(off + 12, true); info.bits = dv.getUint16(off + 22, true); }
      if (id === 'data') { dataOff = off + 8; dataLen = len; break; }
      off += 8 + len + (len & 1);
    }
    if (dataOff < 0) return { valid: false };
    var count = Math.min(dataLen, b.length - dataOff) >> 1;
    var peak = 0, sum = 0;
    for (var i = 0; i < count; i++) {
      var s = dv.getInt16(dataOff + i * 2, true) / 32768;
      if (Math.abs(s) > peak) peak = Math.abs(s);
      sum += s * s;
    }
    info.samples = count;
    info.peak = peak;
    info.rms = count ? Math.sqrt(sum / count) : 0;
    info.duration = count / info.sampleRate;
    return info;
  }

  var api = { encodeWav: encodeWav, parseWav: parseWav };
  global.ChipForgeWav = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : window);
