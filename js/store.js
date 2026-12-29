/* Progress, streaks and the optional Google account. Everything works on the device alone. */
(() => {
const KEY = "yoga-daily-v1";
const fresh = () => ({ v: 1, done: {}, days: {}, mine: [], mineAt: 0, fav: [], favAt: 0, plans: {}, plan: "", planAt: 0, set: { voice: true, sound: true, breath: true, amb: "off", len: 1, skin: 2, theme: "auto", at: 0 }, hi: false });
const obj = x => x && typeof x === "object" && !Array.isArray(x) ? x : {};
const num = n => Number.isFinite(+n) ? Math.max(0, +n) : 0;
/* whatever comes back from the device or the account is cleaned before use */
const clean = x => { x = obj(x); const o = fresh(), s = obj(x.set);
  for (const [k, v] of Object.entries(obj(x.done))) if (/^[a-z]+-[a-z0-9]{1,12}$/.test(k)) o.done[k] = num(v);
  for (const [k, v] of Object.entries(obj(x.days))) if (/^\d{4}-\d\d-\d\d$/.test(k)) o.days[k] = { m: num(obj(v).m), l: num(obj(v).l) };
  o.mineAt = num(x.mineAt); o.mine = (Array.isArray(x.mine) ? x.mine : []).slice(0, 30).map(obj).filter(m => /^[a-z0-9]{1,12}$/.test(m.id) && Array.isArray(m.seq)).map(m => ({ id: m.id, n: String(m.n || "My routine").slice(0, 30), s: [20, 30, 45, 60].includes(m.s) ? m.s : 30, seq: m.seq.filter(i => typeof i === "string" && Object.hasOwn(POSES, i)).slice(0, 30) })).filter(m => m.seq.length);
  o.favAt = num(x.favAt); o.fav = (Array.isArray(x.fav) ? x.fav : []).filter(f => /^[a-z]+-[a-z0-9]{1,12}$/.test(f)).slice(0, 60);
  for (const p of PLANS) { const n = Math.min(p.l.length, Math.round(num(obj(x.plans)[p.id]))); if (n) o.plans[p.id] = n } o.plan = PLANS.some(p => p.id === x.plan) ? x.plan : ""; o.planAt = num(x.planAt);
  o.hi = !!x.hi;
  o.set = { voice: s.voice !== false, breath: s.breath !== false, amb: ["off", "rain", "ocean", "hum"].includes(s.amb) ? s.amb : "off", sound: s.sound !== false, len: [.6, 1, 1.5].includes(s.len) ? s.len : 1, skin: [0, 1, 2, 3, 4].includes(s.skin) ? s.skin : 2, theme: ["auto", "light", "dark"].includes(s.theme) ? s.theme : "auto", at: num(s.at) };
  return o };
const merge = (a, b) => { const o = clean(a); b = clean(b);
  for (const k in b.done) o.done[k] = Math.max(o.done[k] || 0, b.done[k]);
  for (const k in b.days) { const p = o.days[k] || { m: 0, l: 0 }, q = b.days[k]; o.days[k] = { m: Math.max(p.m, q.m), l: Math.max(p.l, q.l) } }
  if (b.set.at > o.set.at) o.set = b.set; if (b.favAt > o.favAt) { o.fav = b.fav; o.favAt = b.favAt } if (b.mineAt > o.mineAt) { o.mine = b.mine; o.mineAt = b.mineAt } if (b.planAt > o.planAt) { o.plan = b.plan; o.plans = b.plans; o.planAt = b.planAt } o.hi = o.hi || b.hi; return o };
const day = (d = new Date()) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const back = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - n); return day(d) };
const Store = window.Store = {
  S: fresh(), user: null, ready: false, err: "", busy: false, onChange() {}, day, back, merge, clean,
  load() { try { this.S = clean(JSON.parse(localStorage.getItem(KEY) || "null")) } catch (e) {} },
  save() { try { localStorage.setItem(KEY, JSON.stringify(this.S)) } catch (e) {} this.push() },
  setting(k, v) { this.S.set[k] = v; this.S.set.at = Date.now(); this.save() },
  /* the day a plan is on, and moving it along when that routine is finished */
  usePlan(id, n) { this.S.plan = id; if (id && n !== undefined) this.S.plans[id] = n; this.S.planAt = Date.now(); this.save() },
  finish(id, min) { this.moved = null; const pl = PLANS.find(p => p.id === this.S.plan), at = pl ? this.S.plans[pl.id] || 0 : 0; if (pl && pl.l[at] === id) { this.S.plans[pl.id] = at + 1; this.S.planAt = Date.now(); this.moved = { n: pl.n, at: at + 1, of: pl.l.length }; if (at + 1 >= pl.l.length) this.S.plan = "" }
    const d = this.S.days[day()] ||= { m: 0, l: 0 }; d.m += min; d.l++; this.S.done[id] = (this.S.done[id] || 0) + 1; this.save() },
  heart(id) { const f = this.S.fav; this.S.fav = f.includes(id) ? f.filter(x => x !== id) : [id, ...f]; this.S.favAt = Date.now(); this.save() },
  on(d) { return (this.S.days[d]?.l || 0) > 0 },
  streak() { let n = 0, i = this.on(day()) ? 0 : 1; while (this.on(back(i))) { n++; i++ } return n },
  longest() { let best = 0, run = 0, prev = 0; for (const d of Object.keys(this.S.days).filter(d => this.on(d)).sort()) { const t = Math.round(new Date(d + "T12:00:00") / 864e5); run = t - prev === 1 ? run + 1 : 1; prev = t; best = Math.max(best, run) } return best },
  sum(k) { return Object.values(this.S.days).reduce((a, d) => a + (d[k] || 0), 0) },
  reset() { const k = this.S.set; this.S = fresh(); this.S.set = k; this.S.hi = true; try { localStorage.setItem(KEY, JSON.stringify(this.S)) } catch (e) {} },

  /* ----- account ----- */
  async start() { if (this.auth) return; if (this.loading) return this.loading;
    return this.loading = (async () => { try {
      const add = s => new Promise((ok, no) => { const e = document.createElement("script"); e.src = "lib/firebase-" + s + "-compat.js"; e.onload = ok; e.onerror = no; document.head.append(e) });
      if (!window.firebase) await add("app"); await Promise.all([firebase.auth || add("auth"), firebase.firestore || add("firestore")]);
      const app = firebase.initializeApp(YOGA_FB, "yoga"); this.auth = app.auth(); this.db = app.firestore(); this.ready = true;
      this.auth.getRedirectResult().catch(e => { this.err = this.say(e); this.onChange() });
      this.auth.onAuthStateChanged(u => this.signed(u));
    } catch (e) { this.loading = null; this.err = "Accounts could not load. Check your connection and try again."; } this.onChange() })() },
  ref() { return this.db.collection("progress").doc(this.user.uid) },
  async signed(u) { this.user = u; this.synced = false; this.err = ""; this.onChange(); if (!u) return;
    try { const s = await this.ref().get(); if (this.user !== u) return; const y = s.exists && s.data().yoga;
      if (y) { this.S = merge(this.S, y) } this.S.hi = true; this.synced = true; this.save(); this.onChange()
    } catch (e) { this.err = "Your account could not be reached just now. Your progress is safe on this device."; this.onChange() } },
  async push() { if (!this.user || !this.synced) return; if (this.busy) { this.again = true; return } this.busy = true;
    try { await this.ref().set({ yoga: JSON.parse(JSON.stringify(this.S)) }, { mergeFields: ["yoga"] }); this.err = "" }
    catch (e) { this.err = "Your last change is saved on this device and will sync later." }
    this.busy = false; if (this.again) { this.again = false; this.push() } },
  say(e) { const c = e && e.code || "";
    if (/popup-closed|cancelled-popup/.test(c)) return "";
    if (/network/.test(c)) return "No connection. Check your internet and try again.";
    if (/unauthorized-domain/.test(c)) return "Google sign in is not turned on for this web address yet.";
    return "Google sign in did not finish. Please try again." },
  async signIn() { this.err = ""; if (!this.auth) { await this.start(); if (!this.auth) return }
    const g = new firebase.auth.GoogleAuthProvider(); g.setCustomParameters({ prompt: "select_account" });
    try { await this.auth.signInWithPopup(g) } catch (e) {
      if (/popup-blocked|operation-not-supported/.test(e.code)) { try { await this.auth.signInWithRedirect(g) } catch (x) { this.err = this.say(x) } } else this.err = this.say(e);
      this.onChange() } },
  async signOut() { await this.auth?.signOut() },
  /* removes only the yoga part of the record, since the same Google account may be used in Religion Daily */
  async erase() { await this.ref().update({ yoga: firebase.firestore.FieldValue.delete() }); this.synced = false; await this.auth.signOut(); this.reset(); this.onChange() }
};
Store.load();
})();
