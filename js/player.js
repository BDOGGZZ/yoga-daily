/* The routine player: an optional breathing start, each pose with a timer, then the finish screen. */
(() => {
const $ = (s, r = document) => r.querySelector(s), S = () => Store.S.set;
let ac;
const chime = (f = 528, v = .16, len = 1.8) => { if (!S().sound) return; try { ac ||= new (window.AudioContext || webkitAudioContext)(); ac.resume(); const t = ac.currentTime;
  [1, 2.01, 3.02].forEach((m, i) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f * m; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v / (i * 2 + 1), t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + len / (i + 1)); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len) }) } catch (e) {} };
const speak = t => { try { speechSynthesis.cancel(); if (!S().voice) return; const u = new SpeechSynthesisUtterance(t); u.rate = .92; u.lang = "en-US"; speechSynthesis.speak(u) } catch (e) {} };
/* rain, waves or a low hum, made on the spot so there is nothing to download */
const Amb = window.Amb = { on: null, start(k) { this.stop(); if (!k || k === "off") return; try { ac ||= new (window.AudioContext || webkitAudioContext)(); ac.resume(); const out = ac.createGain(), stop = []; out.gain.setValueAtTime(0, ac.currentTime); out.gain.linearRampToValueAtTime(k === "hum" ? .06 : .16, ac.currentTime + 3); out.connect(ac.destination);
    if (k === "hum") [110, 165, 220.7].forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; g.gain.value = [1, .5, .3][i]; o.connect(g).connect(out); o.start(); stop.push(o) });
    else { const n = ac.sampleRate * 4, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; l = k === "ocean" ? (l + .02 * w) / 1.02 : l * .6 + w * .4; d[i] = k === "ocean" ? l * 3.5 : l } const m = ac.sampleRate / 4 | 0; for (let i = 0; i < m; i++) d[i] = d[i] * (i / m) + d[n - m + i] * (1 - i / m); const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; s.loop = true; s.loopEnd = (n - m) / ac.sampleRate; f.type = "lowpass"; f.frequency.value = k === "ocean" ? 700 : 5200; s.connect(f).connect(g).connect(out); s.start(); stop.push(s);
      if (k === "ocean") { const o = ac.createOscillator(), h = ac.createGain(); o.frequency.value = .1; h.gain.value = .45; g.gain.value = .55; o.connect(h).connect(g.gain); o.start(); stop.push(o) } }
    this.on = { out, stop } } catch (e) {} },
  stop() { const a = this.on; if (!a) return; this.on = null; try { const t = ac.currentTime; a.out.gain.cancelScheduledValues(t); a.out.gain.setValueAtTime(a.out.gain.value, t); a.out.gain.linearRampToValueAtTime(0, t + 1.2); a.stop.forEach(s => s.stop(t + 1.3)) } catch (e) {} } };
const buzz = n => { try { navigator.vibrate?.(n) } catch (e) {} };
const I = window.ICON = {
  wind: '<svg viewBox="0 0 24 24"><path d="M3 9h11a3 3 0 10-3-3M3 13h15a3 3 0 11-3 3M3 17h7a2.3 2.3 0 11-2.3 2.3"/></svg>', spark: '<svg viewBox="0 0 24 24"><path d="M12 3l1.9 6.1L20 11l-6.1 1.9L12 19l-1.9-6.1L4 11l6.1-1.9zM19 17v4M17 19h4"/></svg>', steps: '<svg viewBox="0 0 24 24"><path d="M4 19h4v-5h4V9h4V4h4"/></svg>',
  heart: '<svg viewBox="0 0 24 24"><path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0112 7a4.3 4.3 0 017.5 2.8C19.5 15.4 12 20 12 20z"/></svg>',
  x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>', pause: '<svg viewBox="0 0 24 24"><path d="M9 6v12M15 6v12"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>', next: '<svg viewBox="0 0 24 24"><path d="M6 6l8 6-8 6zM18 6v12"/></svg>',
  prev: '<svg viewBox="0 0 24 24"><path d="M18 6l-8 6 8 6zM6 6v12"/></svg>', check: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  voice: '<svg viewBox="0 0 24 24"><path d="M4 10v4h3.5L12 18V6L7.5 10zM15.5 9.5a4 4 0 010 5M18 7a7.5 7.5 0 010 10"/></svg>', mute: '<svg viewBox="0 0 24 24"><path d="M4 10v4h3.5L12 18V6L7.5 10zM16 10l5 5M21 10l-5 5"/></svg>',
  flame: '<svg viewBox="0 0 24 24"><path fill="currentColor" stroke="none" d="M12.500 2c.6 3.5 5.800 5.800 5.800 11.500A6.300 6.300 0 0112 20.500a6.300 6.300 0 01-6.300-6.800c0-2.700 1.500-4.500 2.600-5.700.2 1.700 1 2.700 2 3.200C10 8 10.500 4.500 12.500 2z"/></svg>',
  clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
  mat: '<svg viewBox="0 0 24 24"><path d="M9.3 10.5L9.5 10.2L9.9 10.0L10.4 9.8L10.9 9.8L11.4 10.0L11.9 10.4L12.4 10.9L12.6 11.6L12.6 12.4L12.4 13.1L12.0 13.9L11.3 14.5L10.5 14.9L9.5 15.1L8.4 15.0L7.4 14.6L6.5 13.8L5.9 12.8L5.5 11.7L5.4 10.4L5.8 9.1L6.5 7.9L7.5 6.9L8.9 6.2L10.4 5.9L12.0 6.1L13.5 6.7L14.8 7.7L15.8 9.1L16.4 10.8L16.5 12.7L16.1 14.5L15.2 16.2L13.8 17.6L12.0 18.5L10.0 19.0H22"/></svg>',
  pose: '<svg viewBox="0 0 24 24"><circle cx="12" cy="4.800" r="2.300"/><path d="M12 9v5.5M12 10l-5 3.5M12 10l5 3.5M12 14.500c-3 0-6 1-7.5 4h15c-1.500-3-4.500-4-7.5-4"/></svg>',
  you: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4.500 20c.8-4 3.700-6 7.5-6s6.700 2 7.5 6"/></svg>',
  down: '<svg viewBox="0 0 24 24"><path d="M12 4v11M7 11l5 5 5-5M5 20h14"/></svg>' };
window.info = (rt, k = S().len) => { if (rt.only) return { ...rt, steps: [], ids: [], min: Math.max(1, Math.round((rt.only === "sit" ? rt.sec : rt.pat.reduce((a, b) => a + b) * rt.rounds) / 60)) }; const steps = rt.seq.flatMap(([id, s]) => { const h = Math.max(8, Math.round(s * k)); return POSES[id].side ? [{ t: "pose", id, s: h, side: 1 }, { t: "pose", id, s: h, side: 2 }] : [{ t: "pose", id, s: h }] });
  const sec = (S().breath ? rt.pat.reduce((a, b) => a + b) * rt.rounds + 3 : 0) + steps.reduce((a, x) => a + x.s + (x.side === 2 ? 4 : 6), 0);
  return { ...rt, steps, min: Math.max(1, Math.round(sec / 60)), ids: [...new Set(rt.seq.map(x => x[0]))] } };

let P = null;
const box = $("#play");
const Player = window.Player = {
  open(rt) { const inf = info(rt), path = rt.p; this.close(true);
    P = { path, info: inf, steps: rt.only ? [{ t: rt.only, s: rt.sec }] : [...(S().breath ? [{ t: "breath" }] : []), ...inf.steps], at: -1, paused: false, active: 0, from: document.activeElement };
    P.total = P.steps.length; box.hidden = false; box.className = "p-" + path.id; $("#app").inert = true; document.body.classList.add("playing");
    paint(path, box); history.pushState({ play: 1 }, "");
    box.innerHTML = `<div class="pbar"><button class="ib" data-a="quit" aria-label="Leave routine">${I.x}</button><div class="prog" role="progressbar" aria-label="Routine progress" aria-valuemin="0" aria-valuemax="100">${P.steps.map(() => "<i><b></b></i>").join("")}</div><button class="ib" data-a="voice"></button></div><div class="stage"></div>`;
    voiceBtn(); lock(); Amb.start(S().amb); P.last = Date.now(); P.tm = setInterval(tick, 100); go(0) },
  close(quiet) { if (!P) return; clearInterval(P.tm); Amb.stop(); try { speechSynthesis.cancel() } catch (e) {} P.wl?.release?.().catch(() => {}); const f = P.from; P = null;
    box.hidden = true; box.innerHTML = ""; $("#app").inert = false; document.body.classList.remove("playing"); if (!quiet) { App.draw(); f?.isConnected && f.focus() } },
  quit() { if (!P) return; if (P.over) { this.close(); return true }
    const was = P.paused; pause(true); App.sheet(`<h2>Leave this routine?</h2><p>It will not count toward your streak yet. You can start again any time.</p><button class="btn" data-x="stay">Keep going</button><button class="btn flat" data-x="leave">Leave</button>`,
      x => { if (x === "leave") { App.closeSheet(); Player.close(); if (history.state?.play) history.back() } else { App.closeSheet(); if (!was) pause(false) } }) },
  get on() { return !!P }
};
const lock = async () => { try { if (navigator.wakeLock && P) P.wl = await navigator.wakeLock.request("screen") } catch (e) {} };
document.addEventListener("visibilitychange", () => { if (!P) return; if (document.hidden) { if (P.cur && !P.over) pause(true) } else lock() });
const voiceBtn = () => { const b = $('[data-a="voice"]', box); if (!b) return; b.innerHTML = S().voice ? I.voice : I.mute; b.setAttribute("aria-label", S().voice ? "Turn voice off" : "Turn voice on"); b.setAttribute("aria-pressed", S().voice) };
const pause = v => { if (!P || P.over) return; P.paused = v; const b = $('[data-a="pause"]', box); if (b) { b.innerHTML = v ? I.play : I.pause; b.setAttribute("aria-label", v ? "Resume" : "Pause") } box.classList.toggle("paused", v); if (v) Amb.stop(); else if (!Amb.on) Amb.start(S().amb); if (v) try { speechSynthesis.cancel() } catch (e) {} };
const stage = () => $(".stage", box);
const controls = () => `<div class="ctl"><button class="ib big" data-a="prev" aria-label="Go back a step">${I.prev}</button><button class="play" data-a="pause" aria-label="Pause">${I.pause}</button><button class="ib big" data-a="next" aria-label="Skip this step">${I.next}</button></div>`;

const go = n => { if (!P) return; n = Math.max(0, n); if (n >= P.steps.length) return finish();
  const st = P.cur = P.steps[n]; const fwd = n > P.at; P.at = n; P.t = 0; P.said = ""; if (P.paused) pause(false);
  const pc = Math.round(n / P.total * 100), b = $(".prog", box); [...b.children].forEach((x, i) => x.firstChild.style.width = i < n ? "100%" : "0"); b.setAttribute("aria-valuenow", pc);
  st.t === "breath" ? breath() : st.t === "sit" ? sit(st) : pose(st) };

const breath = () => { const { pat, rounds } = P.info; P.fig = null; P.lead = 3;
  stage().className = "stage s-breath";
  stage().innerHTML = `<h2>${P.info.only ? P.info.n : "First, breathe"}</h2><p class="sub">Follow the circle for ${rounds} breaths.</p><div class="orb"><i></i><i></i><i></i><b aria-live="off">Get ready</b></div><p class="cnt" id="cnt"></p>${controls()}`;
  speak((P.info.only ? "" : "First, breathe. ") + (pat[2] > pat[0] ? "Let each breath out be longer than the breath in." : "Follow the circle.")) };

/* a quiet sit: words come and go, the rest is silence */
const sit = st => { P.fig = null; P.lead = 4; P.line = -1; P.bells = 0; const s = stage(); s.className = "stage s-pose s-sit"; s.innerHTML = `<div class="view"><div class="disc"></div><div class="figbox"></div></div><div class="info"><div class="ring" role="timer"><b></b></div><p class="say" aria-live="off">Get comfortable</p></div>${controls()}`; P.fig = new Figure($(".figbox", s), POSES[P.info.id === "quiet-scan" || P.info.id === "quiet-thanks" ? "rest" : "easyseat"]); chime(396, .14, 3) };
const pose = st => { const p = POSES[st.id], flip = st.side === 2; P.lead = flip ? 4 : 6; const s = stage(), nx = P.steps[P.at + 1];
  if (!P.fig || !P.fig.svg.isConnected) { s.className = "stage s-pose"; s.innerHTML = `<div class="view"><div class="disc"></div><div class="figbox"></div></div><div class="info"></div>${controls()}`; const f0 = $(".figbox", s); P.fig = new Figure(f0, POSES[P.path.id === "fire" || P.path.id === "wake" ? "mountain" : "easyseat"]) }
  P.fig.to(p, 1300, flip);
  $(".info", s).innerHTML = `<div class="ring" role="timer"><b></b><span class="br"></span></div><h2>${p.n}</h2><p class="side">${st.side ? (flip ? "Now the other side" : "First side") : ""}</p><p class="do">${p.do}</p><p class="easy" hidden>${p.easy}</p>
   <button class="link" data-a="easy" aria-expanded="false">Make it easier</button><p class="nx">${nx ? (nx.side === 2 ? "Next, the other side" : "Next, " + POSES[nx.id].n) : "Last pose"}</p>`;
  speak(flip ? "Now the other side." : p.n + ". " + p.do) };

const tick = () => { if (!P || P.over) return; const now = Date.now(), dt = Math.min(1000, now - P.last) / 1000; P.last = now; if (P.paused || !P.cur || $("#sheet").open) return;
  P.t += dt; const st = P.cur, t = P.t - P.lead, whole = st.t === "breath" ? P.info.pat.reduce((a, b) => a + b) * P.info.rounds : st.s, seg = $(".prog", box).children[P.at]; if (t > 0) seg.firstChild.style.width = Math.min(100, t / whole * 100) + "%"; const pat = P.info.pat, cyc = pat.reduce((a, b) => a + b);
  const phase = x => { let r = x % cyc; for (let i = 0; i < 4; i++) { if (r < pat[i]) return [["Breathe in", "Hold", "Breathe out", "Hold"][i], pat[i] - r, r / pat[i], i]; r -= pat[i] } return ["Breathe in", pat[0], 0, 0] };
  if (st.t === "breath") { const orb = $(".orb", box); if (t < 0) return; P.active += dt;
    if (t >= cyc * P.info.rounds) { chime(); return go(P.at + 1) }
    const [w, left, f, i] = phase(t); const e = i === 0 ? f : i === 1 ? 1 : i === 2 ? 1 - f : 0; orb.style.setProperty("--b", (e * e * (3 - 2 * e)).toFixed(3));
    $("b", orb).innerHTML = `${w}<em>${Math.ceil(left)}</em>`; $("#cnt").textContent = `Breath ${Math.floor(t / cyc) + 1} of ${P.info.rounds}`;
    const id = Math.floor(t / cyc) + "" + i; if (P.said !== id) { P.said = id; if (t < cyc) speak(w); if (i === 0 || i === 2) buzz(12) } return }
  if (st.t === "sit") { const n = $(".ring b", box), L = P.info.lines; if (t < 0) return; P.active += dt; const left = st.s - t; if (left <= 0) { chime(396, .16, 4); buzz(40); return go(P.at + 1) }
    const x = Math.ceil(left), c = Math.floor(x / 60) + ":" + String(x % 60).padStart(2, "0"); if (n.textContent !== c) n.textContent = c; if (P.info.bell && Math.floor(t / P.info.bell) > P.bells) { P.bells = Math.floor(t / P.info.bell); chime(528, .1, 2.5) }
    /* the last stretch is always quiet */
    const i = Math.min(L.length - 1, Math.floor(t / (st.s * .9 / L.length))); if (i !== P.line) { P.line = i; const e = $(".say", box); e.textContent = L[i]; e.classList.remove("in"); void e.offsetWidth; e.classList.add("in"); speak(L[i]) } const e = (1 - Math.cos(t / 10 * Math.PI * 2)) / 2; $(".disc", box).style.transform = `scale(${(1 + e * .06).toFixed(3)})`; return }
  const ring = $(".ring", box), n = $("b", ring), br = $(".br", box);
  if (t < 0) { ring.classList.add("lead"); const x = Math.ceil(-t); if (n.textContent !== x + "") n.textContent = x; br.textContent = "Get into position"; return }
  if (ring.classList.contains("lead")) { ring.classList.remove("lead"); chime(396, .12) } P.active += dt;
  const left = st.s - t; if (left <= 0) { chime(528, .12); buzz(30); return go(P.at + 1) }
  const x = Math.ceil(left), c = x >= 60 ? Math.floor(x / 60) + ":" + String(x % 60).padStart(2, "0") : x + ""; if (n.textContent !== c) n.textContent = c; const [w, , f, i] = phase(t); if (br.textContent !== w) br.textContent = w;
  const e = i === 0 ? f : i === 1 ? 1 : i === 2 ? 1 - f : 0; $(".disc", box).style.transform = `scale(${(1 + e * .07).toFixed(3)})` };

const finish = () => { P.over = true; setTimeout(() => P?.over && Amb.stop(), 6000); const min = Math.max(1, Math.round(P.active / 60)), first = !Store.on(Store.day()); Store.finish(P.info.id, min); const k = Store.streak();
  [...$(".prog", box).children].forEach(x => x.firstChild.style.width = "100%"); const s = stage(); s.className = "stage s-end";
  s.innerHTML = `<div class="view"><div class="disc"></div><div class="figbox"></div></div><h2>Nicely done</h2><p class="sub">${P.info.n}, ${min} ${min === 1 ? "minute" : "minutes"}</p>${App.week()}
   ${Store.moved ? `<p class="stk">${Store.moved.at >= Store.moved.of ? "You finished " + Store.moved.n + "." : Store.moved.n + ", day " + Store.moved.at + " of " + Store.moved.of + " done."}</p>` : ""}<p class="stk">${first ? (k === 1 ? "Day 1 of a new streak." : "That makes " + k + " days in a row.") : "You already practiced today. This one is a bonus."}</p><div class="end"><button class="btn" data-a="done">Done</button>${Store.user ? "" : `<button class="btn flat" data-a="gsave">Save my streak with Google</button>`}</div>`;
  const f = new Figure($(".figbox", s), POSES.easyseat); setTimeout(() => f.to(POSES.heart, 1200), 400); chime(528); speak("Nicely done."); P.wl?.release?.().catch(() => {}); $('[data-a="done"]', s).focus({ preventScroll: true }) };

box.addEventListener("click", e => { const b = e.target.closest("button"); if (!b || !P) return; const a = b.dataset.a;
  if (a === "quit") { if (Player.quit() && history.state?.play) history.back() }
  if (a === "voice") { Store.setting("voice", !S().voice); voiceBtn(); if (!S().voice) try { speechSynthesis.cancel() } catch (e) {} }
  if (a === "pause") pause(!P.paused); if (a === "next") go(P.at + 1); if (a === "prev") go(P.at - 1);
  if (a === "easy") { const x = $(".easy", box), o = x.hidden; x.hidden = !o; $(".do", box).hidden = o; b.textContent = o ? "Show full pose" : "Make it easier"; b.setAttribute("aria-expanded", o); if (o) speak(x.textContent) }
  if (a === "done" || a === "gsave") { Player.close(); if (history.state?.play) history.back(); if (a === "gsave") { App.go("you"); Store.signIn() } } });
document.addEventListener("keydown", e => { if (!P || $("#sheet").open) return; if (e.key === "Escape") { e.preventDefault(); $('[data-a="quit"]', box).click() } if (e.key === " " && !e.target.closest("button")) { e.preventDefault(); $('[data-a="pause"]', box)?.click() } });
addEventListener("popstate", () => { if (P) { if (P.over) Player.close(); else { history.pushState({ play: 1 }, ""); Player.quit() } } });
window.paint = (p, el = document.body) => { for (const [k, v] of Object.entries({ c: p.c, d: p.d, ink: p.ink, t: p.t || p.d })) el.style.setProperty("--" + k, v) };
})();
