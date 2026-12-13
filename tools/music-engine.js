/* Лугаком · весёлый музыкальный движок (WebAudio, без файлов и внешних запросов).
   API: Music.unlock(), Music.play(name), Music.stop(), Music.setMuted(bool),
        Music.setRate(0.4..1.5), Music.sfx(fn(ctx, out)) , Music.ctx() */
(function () {
  var SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function hz(n) {
    var m = /^([A-G])(#|b)?(\d)$/.exec(n);
    if (!m) return 0;
    var s = SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
    return 440 * Math.pow(2, (12 * (+m[3] + 1) + s - 69) / 12);
  }
  function bar(chord, bass, mel, arp) {
    return { chord: chord.split(' '), bass: bass, mel: mel.split(' ') };
  }

  var TRACKS = {
    /* Игровой трек: бодрый, до мажор */
    play: {
      bpm: 134, drums: 'full', lead: 'square',
      bars: [
        bar('C4 E4 G4', 'C2', 'E5 G5 E5 C5 E5 G5 C6 G5'),
        bar('C4 E4 A4', 'A1', 'A5 E5 A5 C6 A5 E5 C5 E5'),
        bar('C4 F4 A4', 'F2', 'F5 A5 F5 C5 F5 A5 C6 A5'),
        bar('B3 D4 G4', 'G1', 'G5 B5 D6 B5 G5 D5 G5 -'),
        bar('C4 E4 G4', 'C2', 'C6 - B5 C6 E6 - C6 -'),
        bar('C4 E4 A4', 'A1', 'A5 - G5 A5 C6 - A5 -'),
        bar('C4 F4 A4', 'F2', 'A5 C6 F6 E6 D6 C6 A5 F5'),
        bar('B3 D4 G4', 'G1', 'G5 - B5 - D6 - G5 -')
      ]
    },
    /* Карта уровней: прыгучий, соль мажор */
    map: {
      bpm: 112, drums: 'full', lead: 'triangle',
      bars: [
        bar('B3 D4 G4', 'G1', 'B4 D5 G5 D5 B4 D5 G5 -'),
        bar('B3 E4 G4', 'E2', 'G5 E5 B4 E5 G5 B5 G5 -'),
        bar('C4 E4 G4', 'C2', 'E5 G5 C6 G5 E5 G5 C6 B5'),
        bar('A3 D4 F#4', 'D2', 'A5 F#5 D5 F#5 A5 F#5 D5 -'),
        bar('B3 D4 G4', 'G1', 'D6 B5 G5 B5 D6 B5 G5 B5'),
        bar('B3 E4 G4', 'E2', 'E6 B5 G5 B5 E6 D6 B5 -'),
        bar('C4 E4 G4', 'C2', 'C6 B5 G5 E5 G5 B5 C6 -'),
        bar('A3 D4 F#4', 'D2', 'A5 F#5 A5 D6 C6 A5 F#5 D5')
      ]
    },
    /* Мастер обжима: мягкий, ре мажор */
    crimp: {
      bpm: 116, drums: 'soft', lead: 'triangle',
      bars: [
        bar('D4 F#4 A4', 'D2', 'F#5 - A5 F#5 D5 - F#5 A5'),
        bar('D4 F#4 B4', 'B1', 'B5 - F#5 D5 F#5 - B5 -'),
        bar('D4 G4 B4', 'G2', 'G5 B5 D6 B5 G5 B5 D5 -'),
        bar('C#4 E4 A4', 'A1', 'E5 A5 C#6 A5 E5 C#5 E5 -'),
        bar('D4 F#4 A4', 'D2', 'A5 A5 F#5 D5 F#5 A5 D6 -'),
        bar('D4 F#4 B4', 'B1', 'D6 B5 F#5 B5 D6 F#6 D6 -'),
        bar('D4 G4 B4', 'G2', 'B5 G5 D5 G5 B5 D6 B5 G5'),
        bar('C#4 E4 A4', 'A1', 'A5 C#6 E6 C#6 A5 E5 A5 -')
      ]
    }
  };

  var ctx = null, master = null, comp = null, noiseBuf = null;
  var muted = false, cur = null, timer = null, step = 0, next = 0, rate = 1, lpf = null;
  var wantTrack = null;

  function ensure() {
    if (ctx) return ctx;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { ctx = new AC(); } catch (e) { return null; }
    comp = ctx.createDynamicsCompressor();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.5;
    lpf = ctx.createBiquadFilter();
    lpf.type = 'lowpass'; lpf.frequency.value = 18000;
    master.connect(lpf); lpf.connect(comp); comp.connect(ctx.destination);
    var len = ctx.sampleRate;
    noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    var d = noiseBuf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return ctx;
  }

  function osc(type, f, t, dur, vol, filt) {
    var o = ctx.createOscillator(), g = ctx.createGain(), out = master;
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    if (filt) {
      var bq = ctx.createBiquadFilter(); bq.type = 'lowpass'; bq.frequency.value = filt;
      g.connect(bq); bq.connect(out);
    } else g.connect(out);
    o.start(t); o.stop(t + dur + 0.03);
  }
  function noise(t, dur, vol, hp) {
    var s = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    s.buffer = noiseBuf; f.type = 'highpass'; f.frequency.value = hp;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(master);
    s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
  }
  function kick(t, vol) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(160, t);
    o.frequency.exponentialRampToValueAtTime(42, t + 0.13);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.2);
  }

  function playStep(tr, i, t, sd) {
    var b = tr.bars[Math.floor(i / 8) % tr.bars.length], s = i % 8;
    var m = b.mel[s];
    if (m && m !== '-') {
      var f = hz(m);
      osc(tr.lead, f, t, sd * 1.7, tr.lead === 'square' ? 0.05 : 0.07, 3200);
      osc('triangle', f * 2, t, sd * 0.9, 0.02, 4000);
    }
    /* бас: корень — квинта — октава */
    var root = hz(b.bass);
    if (s === 0 || s === 4) osc('triangle', root, t, sd * 1.8, 0.2);
    else if (s === 2 || s === 6) osc('triangle', root * 2, t, sd * 0.9, 0.12);
    else if (s === 5 && tr.drums === 'full') osc('triangle', root * 1.5, t, sd * 0.8, 0.09);
    /* «ум-па» аккорды на слабых долях */
    if (s % 2 === 1) {
      for (var k = 0; k < b.chord.length; k++) osc('square', hz(b.chord[k]), t, sd * 0.6, 0.011, 1800);
    }
    /* ударные */
    if (tr.drums === 'full') {
      if (s === 0 || s === 4 || (s === 6 && i % 16 > 7)) kick(t, 0.32);
      if (s === 2 || s === 6) noise(t, 0.09, 0.1, 1600);
      noise(t, s % 2 ? 0.02 : 0.035, s % 2 ? 0.025 : 0.05, 7500);
    } else {
      if (s === 0 || s === 4) kick(t, 0.2);
      if (s === 6) noise(t, 0.06, 0.05, 2200);
      if (s % 2 === 0) noise(t, 0.025, 0.03, 8000);
    }
  }

  function tick() {
    if (!cur || !ctx) return;
    var tr = TRACKS[cur];
    while (next < ctx.currentTime + 0.18) {
      var sd = 60 / tr.bpm / 2 / rate;
      playStep(tr, step, next, sd);
      next += sd; step++;
    }
  }

  var Music = {
    ctx: function () { return ensure(); },
    out: function () { ensure(); return master; },
    unlock: function () {
      var c = ensure();
      if (c && c.state === 'suspended') c.resume();
      if (wantTrack && !cur) Music.play(wantTrack);
    },
    play: function (name) {
      wantTrack = name;
      if (!TRACKS[name]) return;
      var c = ensure();
      if (!c) return;
      if (c.state === 'suspended') c.resume();
      if (cur === name) return;
      cur = name; step = 0; next = c.currentTime + 0.06;
      if (timer) clearInterval(timer);
      timer = setInterval(tick, 40);
      tick();
    },
    stop: function () {
      cur = null; wantTrack = null;
      if (timer) { clearInterval(timer); timer = null; }
    },
    setMuted: function (m) {
      muted = !!m;
      if (master) master.gain.setTargetAtTime(muted ? 0 : 0.5, ctx.currentTime, 0.05);
    },
    isMuted: function () { return muted; },
    /* замедление: музыка играет медленнее и «глуше» */
    setRate: function (r) {
      rate = r;
      if (lpf && ctx) lpf.frequency.setTargetAtTime(r < 0.9 ? 1800 : 18000, ctx.currentTime, 0.08);
    },
    pause: function () { if (ctx && ctx.state === 'running') ctx.suspend(); },
    resume: function () { if (ctx && ctx.state === 'suspended') ctx.resume(); },
    /* короткая нота / джингл через общий выход */
    tone: function (type, f, dur, vol, delay, slide) {
      if (muted) return;
      var c = ensure(); if (!c) return;
      var t = c.currentTime + (delay || 0);
      var o = c.createOscillator(), g = c.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t);
      if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, f + slide), t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol || 0.12, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.03);
    },
    noiseHit: function (dur, vol, hp, delay) {
      if (muted) return;
      var c = ensure(); if (!c) return;
      noise(c.currentTime + (delay || 0), dur, vol, hp || 1000);
    },
    hz: hz
  };
  window.Music = Music;
})();
