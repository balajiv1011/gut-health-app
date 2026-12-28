"use strict";
(() => {
const APP_VERSION = "2.0.0";
const $ = i => document.getElementById(i);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ymd = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const addD = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const fromYmd = k => new Date(k + "T00:00:00");
const dayDiff = (a, b) => Math.round((fromYmd(ymd(a)) - fromYmd(ymd(b))) / 864e5);
const fmtT = t => { let [h, m] = t.split(":").map(Number); const ap = h >= 12 ? "PM" : "AM"; h = h % 12 || 12; return h + ":" + String(m).padStart(2, "0") + " " + ap; };
const mins = t => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
const hhmm = m => { m = ((m % 1440) + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"); };
const fmtD = (d, o) => d.toLocaleDateString("en-IN", o || { day: "numeric", month: "short" });
const DN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const G = window.GUT;
const { HABITS9: H9, SECTIONS: S, NONVEG, VEG, SNACKS, DAILY, SPECIAL, SPECIAL_UNTIL, BREAKFASTS, HABITS, RECIPES, EATOUT, PRICES, WEEK_LEN } = G;

// ---------- storage ----------
const KEY = "gut-app";
const blank = () => ({ days: {}, groc: {}, cfg: {}, veg: {}, remind: false, waist: [], ch: {} });
let state = blank();
try { state = Object.assign(state, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) {}
function fixState() {
  for (const k of ["days", "groc", "cfg", "veg", "ch"]) state[k] = state[k] || {};
  if (!Array.isArray(state.waist)) state.waist = [];
  if (!state.ch.start) state.ch.start = G.DEFAULT_START;
  if (!Array.isArray(state.ch.plan)) state.ch.plan = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  if (!state.cfg.bmode) state.cfg.bmode = "rotate";
}
fixState();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} };
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

let today = ymd(new Date());
const day = k => { const d = state.days[k] || (state.days[k] = { c: Array(9).fill(false), s: {}, steps: "", water: "", sleep: "" }); d.s = d.s || {}; d.h = d.h || {}; return d; };

// ---------- 60-day challenge ----------
// plan = list of habit-weeks in order, e.g. [1,2,2,3,...] when week 2 is repeated.
const planLen = () => state.ch.plan.reduce((a, w) => a + WEEK_LEN[w - 1], 0);
function chInfo(date) {
  const idx = dayDiff(date, fromYmd(state.ch.start)), total = planLen();
  if (idx < 0) return { pre: true, daysTo: -idx, total, week: 9 };
  if (idx >= total) return { done: true, total, week: 9 };
  let acc = 0;
  for (let p = 0; p < state.ch.plan.length; p++) {
    const w = state.ch.plan[p], len = WEEK_LEN[w - 1];
    if (idx < acc + len) return { day: idx + 1, total, week: w, pos: p, dayInWeek: idx - acc + 1, len, repeat: state.ch.plan.indexOf(w) < p };
    acc += len;
  }
}
const unlocked = date => chInfo(date).week;            // first N habits are active
const scoreOf = (k, date) => { const u = unlocked(date), x = state.days[k]; return { n: x ? x.c.slice(0, u).filter(Boolean).length : 0, u }; };

// ---------- veg days + menu ----------
const bmode = () => state.cfg.bmode || "rotate";
function dayInfo(date) {
  const k = ymd(date), dow = date.getDay(), why = [];
  if (dow === 2) why.push("Tuesday");
  if (dow === 6) why.push("Saturday");
  if (SPECIAL[k]) why.push(SPECIAL[k]);
  const fixed = why.length > 0;
  let veg = fixed;
  if (!fixed && state.veg[k]) { veg = true; why.push("your choice"); }
  const base = veg ? VEG[dow] : NONVEG[dow], bf = BREAKFASTS[bmode()];
  const m = { B: bf && bf.meal ? bf.meal : base.B, L: base.L, S: SNACKS[dow], D: base.D };
  return { k, dow, veg, fixed, why, m };
}

// ---------- schedule ----------
// [id, time, title, detail or meal code, habit indexes it belongs to]
const cfg = () => ({ wake: state.cfg.wake || "06:15", b: state.cfg.b || "09:45", l: state.cfg.l || "14:00", d: state.cfg.d || "19:15", bed: state.cfg.bed || "22:30" });
function sched() {
  const c = cfg(), W = mins(c.wake), B = mins(c.b), L = mins(c.l), D = mins(c.d), Z = mins(c.bed);
  return [
    ["wake", c.wake, "Wake up: 500 ml warm water", "", [2]],
    ["work", hhmm(W + 15), "Japanese interval walk (40 min)", "5 min easy, then 5 rounds of 3 min fast + 3 min easy, then 5 min easy", [5]],
    ["med", hhmm(W + 60), "Box breathing (10 rounds) + 10 min meditation", "Use the Breathe tab", [6]],
    ["bf", c.b, "Breakfast", "B", []],
    ["w1", hhmm(B + 30), "10 min walk", "", [0]],
    ["h2o", hhmm(Math.round((B + L) / 2 / 15) * 15), "Water check", "Aim for 1 L done by now", [2]],
    ["nocaf", "12:00", "Last tea or coffee of the day", "After noon: water, chaas or lemon water, no sugar", []],
    ["lu", c.l, "Lunch", "L", []],
    ["w2", hhmm(L + 30), "10 min walk", "", [0]],
    ["tea", hhmm(Math.round((L + D) / 2 / 15) * 15), "Snack + caffeine-free tea", "S", []],
    ["di", c.d, "Dinner", "D", []],
    ["w3", hhmm(D + 30), "10 min walk", "Kitchen closed: nothing to eat until breakfast", [0, 1]],
    ["br", hhmm(D + 75), "Evening box breathing (10 rounds)", "", [6]],
    ["off", hhmm(Z - 30), "Phone away, wind down", "Charge the phone outside the bedroom", [3]],
    ["bed", c.bed, "Sleep", "Same bedtime every night, weekends too", [3]]
  ].sort((a, b) => mins(a[1]) - mins(b[1]));
}
// Only steps for habits you've unlocked (meals and the noon tea step always show)
const schedFor = date => { const u = unlocked(date); return sched().filter(s => !s[4].length || s[4].some(i => i < u)); };
const mealName = (s, info) => s[3].length === 1 ? info.m[s[3]].n : s[3];

// ---------- render ----------
const vegTag = info => info.veg ? `<span class="tag veg">Veg · ${esc(info.why.join(", "))}</span>` : `<span class="tag nv">Non-veg</span>`;
const ytLink = q => "https://www.youtube.com/results?search_query=" + encodeURIComponent(q);

function renderHero() {
  const now = new Date(), info = dayInfo(now), ci = chInfo(now), sc = scoreOf(today, now);
  $("score").textContent = sc.n; $("scoreOf").textContent = "of " + sc.u;
  $("ring").style.setProperty("--p", sc.u ? sc.n / sc.u * 100 : 0);
  $("dateline").textContent = (ci.pre ? "Challenge starts in " + ci.daysTo + (ci.daysTo === 1 ? " day" : " days") : ci.done ? "60-day challenge done" : "Day " + ci.day + " of " + ci.total + " · Week " + ci.week)
    + " · " + DN[now.getDay()] + (info.veg ? " · Veg" : "");
  const cur = now.getHours() * 60 + now.getMinutes(), list = schedFor(now);
  let nx = list.find(s => mins(s[1]) >= cur - 10), tom = false;
  if (!nx) { tom = true; nx = schedFor(addD(now, 1))[0]; }
  const inf = tom ? dayInfo(addD(now, 1)) : info;
  $("nextT").textContent = (tom ? "Tomorrow at " : "Up next at ") + fmtT(nx[1]);
  $("nextL").textContent = nx[3].length === 1 ? nx[2] + ": " + inf.m[nx[3]].n : nx[2];
}

function recipeHtml(meal) {
  if (!meal.r.length) return "";
  return `<details><summary>How to make</summary>` + meal.r.map(k => {
    const [t, steps, q] = RECIPES[k];
    return `<div class="rec"><b>${esc(t)}</b><ol class="steps">${steps.map(x => `<li>${esc(x)}</li>`).join("")}</ol><a href="${ytLink(q)}" target="_blank" rel="noopener">▶ Search YouTube for "${esc(q)}"</a></div>`;
  }).join("") + `</details>`;
}
function mealCard(k, label, meal) {
  return `<div class="meal"><div class="k">${esc(label)} <span class="pro">~${meal.p} g protein</span></div><div class="l">${esc(meal.n)}</div>`
    + `<div class="d">Swap: ${esc(meal.s)}</div>${recipeHtml(meal)}</div>`;
}
function eatOutHtml(info) {
  const lab = { B: "Breakfast", L: "Lunch", S: "Snack", D: "Dinner" };
  return Object.entries(EATOUT).map(([k, e]) => {
    const opts = [...e.veg, ...(info.veg ? [] : e.nv)];
    return `<div class="rec"><b>${lab[k]}</b><ul class="steps">${opts.map(o => `<li>${esc(o)}</li>`).join("")}</ul><div class="d">Skip: ${esc(e.skip)}</div></div>`;
  }).join("") + (info.veg ? `<p class="note">Veg day: non-veg options are hidden.</p>` : "");
}

function renderToday() {
  const now = new Date(), info = dayInfo(now), c = cfg(), d = day(today), cur = now.getHours() * 60 + now.getMinutes(), ci = chInfo(now);
  $("chBanner").innerHTML = ci.pre
    ? `<b>Your 60-day challenge starts ${fmtD(fromYmd(state.ch.start), { weekday: "long", day: "numeric", month: "long" })}.</b><div class="d">Until then all 9 habits stay open, like before.</div>`
    : ci.done ? `<b>You finished the 60-day challenge.</b><div class="d">All 9 habits stay on. Keep going.</div>`
    : `<b>Day ${ci.day} of ${ci.total} · Week ${ci.week}${ci.repeat ? " (repeat)" : ""}</b><div class="d">New this week: ${esc(H9[ci.week - 1].t)}</div>`;
  $("dayType").innerHTML = info.veg ? `<b>Veg day</b> · ${esc(info.why.join(", "))}<div class="d">No meat, fish or eggs today.</div>` : `<b>Non-veg day</b>`;
  const vt = $("vegToggle");
  vt.hidden = info.fixed; vt.textContent = state.veg[info.k] ? "Undo veg" : "Make today veg"; vt.onclick = () => toggleVeg(info.k);
  const tot = info.m.B.p + info.m.L.p + info.m.S.p + info.m.D.p;
  $("meals").innerHTML = mealCard("B", "Breakfast · " + fmtT(c.b), info.m.B) + mealCard("L", "Lunch · " + fmtT(c.l), info.m.L)
    + mealCard("S", "Snack · " + fmtT(hhmm(Math.round((mins(c.l) + mins(c.d)) / 2 / 15) * 15)), info.m.S) + mealCard("D", "Dinner · " + fmtT(c.d) + " · no rice or wheat", info.m.D);
  $("protTotal").textContent = `About ${tot} g protein today. Portions: 1 cup = 200 ml, 1 katori = 150 ml.`;
  $("eatout").innerHTML = eatOutHtml(info);
  const list = schedFor(now), ni = list.findIndex(s => mins(s[1]) >= cur - 10);
  $("sched").innerHTML = list.map((s, i) => {
    const on = !!d.s[s[0]], ds = mealName(s, info);
    return `<label class="row${on ? " done" : ""}${i === ni ? " now" : ""}"><input type="checkbox" data-s="${s[0]}"${on ? " checked" : ""}><span class="tm">${fmtT(s[1])}</span><span><span class="l">${esc(s[2])}</span>${ds ? `<div class="d">${esc(ds)}</div>` : ""}</span></label>`;
  }).join("");
}

function renderChal() {
  const now = new Date(), d = day(today), ci = chInfo(now), u = ci.week;
  let head;
  if (ci.pre) head = `<div class="card"><b>Starts ${fmtD(fromYmd(state.ch.start), { weekday: "short", day: "numeric", month: "short" })} (in ${ci.daysTo} ${ci.daysTo === 1 ? "day" : "days"})</b><div class="d">Week 1 begins with: ${esc(H9[0].t)}. Until then, all 9 are open.</div></div>`;
  else if (ci.done) head = `<div class="card"><b>Challenge complete 🎉</b><div class="d">All 9 habits stay on.</div></div>`;
  else {
    const h = H9[ci.week - 1], canUndo = ci.repeat;
    head = `<div class="card"><div class="d">Day ${ci.day} of ${ci.total} · Week ${ci.week}, day ${ci.dayInWeek} of ${ci.len}${ci.repeat ? " (repeat)" : ""}</div>`
      + `<b style="font-size:18px">New this week: ${esc(h.t)}</b><p class="d" style="margin:6px 0 0">Why: ${esc(h.why)}</p>`
      + `<div class="bar"><button class="btn ghost sm" id="repWeek">Repeat this week</button>${canUndo ? `<button class="btn ghost sm" id="undoRep">Undo repeat</button>` : ""}</div>`
      + `<p class="note" style="margin:0">Repeat adds 7 more days of this week's habits before the next one unlocks.</p></div>`;
  }
  $("chHead").innerHTML = head;
  $("chal").innerHTML = H9.map((h, i) => i < u
    ? `<label class="row${d.c[i] ? " done" : ""}"><input type="checkbox" data-c="${i}"${d.c[i] ? " checked" : ""}><span><span class="l">${i + 1}. ${esc(h.t)}</span></span></label>`
    : `<div class="row locked"><span class="lock">🔒</span><span><span class="l">${i + 1}. ${esc(h.t)}</span><div class="d">Unlocks in week ${i + 1}</div></span></div>`).join("");
  $("habits").innerHTML = HABITS.map(([id, t]) => `<label class="row${d.h[id] ? " done" : ""}"><input type="checkbox" data-h="${id}"${d.h[id] ? " checked" : ""}><span><span class="l">${esc(t)}</span></span></label>`).join("");
  for (const f of ["steps", "water", "sleep"]) if (document.activeElement !== $(f)) $(f).value = d[f] ?? "";
  const bars = [], lbls = [];
  for (let i = 13; i >= 0; i--) {
    const dt = addD(now, -i), sc = scoreOf(ymd(dt), dt);
    bars.push(`<div class="${i ? "" : "t"}" style="height:${Math.max(4, sc.n / sc.u * 100)}%" title="${ymd(dt)}: ${sc.n}/${sc.u}"></div>`);
    lbls.push(`<span>${sc.n}</span>`);
  }
  $("hist").innerHTML = bars.join(""); $("histl").innerHTML = lbls.join("");
  renderWaist();
}

function renderWaist() {
  if (document.activeElement !== $("height")) $("height").value = state.height || "";
  const h = +state.height, w = state.waist.slice().sort((a, b) => a.d < b.d ? -1 : 1);
  const ratio = x => (x / h).toFixed(2);
  let html = "";
  if (!h) html = `<p class="note">Enter your height once, then your waist.</p>`;
  else if (!w.length) html = `<p class="note">Measure your waist at the belly button, relaxed, in cm.</p>`;
  else {
    const last = w[w.length - 1], r = last.cm / h, first = w[0], next = addD(fromYmd(last.d), 14);
    html = `<div class="card"><b style="font-size:22px">${ratio(last.cm)}</b> <span class="tag ${r < 0.5 ? "veg" : "nv"}">${r < 0.5 ? "Below 0.5: healthy range" : "Target: below 0.5"}</span>`
      + `<div class="d">Waist ${esc(last.cm)} cm on ${fmtD(fromYmd(last.d))}`
      + (w.length > 1 ? ` · ${(last.cm - first.cm > 0 ? "+" : "") + (last.cm - first.cm).toFixed(1)} cm since ${fmtD(fromYmd(first.d))}` : "")
      + `</div><div class="d">For under 0.5 your waist needs to be under ${(h * 0.5).toFixed(0)} cm. Measure again on ${fmtD(next, { weekday: "short", day: "numeric", month: "short" })}.</div></div>`
      + w.slice(-6).reverse().map(x => `<div class="row" style="cursor:default"><span class="l">${fmtD(fromYmd(x.d), { day: "numeric", month: "short", year: "numeric" })}</span><span class="q">${esc(x.cm)} cm · ${ratio(x.cm)}</span><button class="btn ghost sm" data-wdel="${x.d}" aria-label="Delete">✕</button></div>`).join("");
  }
  $("waistOut").innerHTML = html;
}

let gN = 1;
function groceryItems(n) {
  const tot = new Map(), base = new Date();
  for (let i = 1; i <= n; i++) {
    const m = dayInfo(addD(base, i)).m;
    for (const [nm, q, u, s] of [...m.B.i, ...m.L.i, ...m.S.i, ...m.D.i, ...DAILY]) {
      const k = nm + "|" + u, o = tot.get(k) || { nm, u, s, q: 0 }; o.q += q; tot.set(k, o);
    }
  }
  return [...tot.values()];
}
const qty = o => o.u === "g" ? (o.q >= 1000 ? (o.q / 1000).toFixed(1).replace(/\.0$/, "") + " kg" : o.q + " g") : o.u === "pcs" ? o.q + (o.q > 1 ? " pcs" : " pc") : o.u === "bunch" ? o.q + (o.q > 1 ? " bunches" : " bunch") : o.q + " " + o.u + (o.q > 1 && o.u === "scoop" ? "s" : "");
const price = o => { const p = PRICES[o.nm]; if (p == null) return 0; return Math.max(1, Math.round(o.u === "g" ? o.q / 1000 * p : o.q * p)); };
function groceryText(it, g, days) {
  const left = it.filter(o => !g[o.nm + "|" + o.u]);
  return (gN === 1 ? "Groceries for " + days[0] : "Groceries for " + gN + " days") + "\n" + Object.entries(S).map(([sk, sn]) => {
    const r = left.filter(o => o.s === sk);
    return r.length ? "\n" + sn + "\n" + r.map(o => "- " + o.nm + ": " + qty(o) + " (~₹" + price(o) + ")").join("\n") : "";
  }).join("") + "\n\nAbout ₹" + left.reduce((a, o) => a + price(o), 0);
}
function renderGroc() {
  const days = [];
  for (let i = 1; i <= gN; i++) { const inf = dayInfo(addD(new Date(), i)); days.push(DN[inf.dow] + (inf.veg ? " (veg)" : "")); }
  $("gtitle").textContent = gN === 1 ? "Buy for tomorrow, " + days[0] : "Buy for the next " + gN + " days";
  const it = groceryItems(gN), key = ymd(addD(new Date(), 1)) + "/" + gN, g = state.groc[key] || {};
  const total = it.reduce((a, o) => a + price(o), 0), left = it.filter(o => !g[o.nm + "|" + o.u]).reduce((a, o) => a + price(o), 0);
  $("gtotal").innerHTML = `<b>About ₹${total}</b>${left !== total ? ` · ₹${left} still to buy` : ""}`;
  $("glist").innerHTML = (gN > 1 ? `<p class="note">${esc(days.join(" · "))}</p>` : "") + Object.entries(S).map(([sk, sn]) => {
    const rows = it.filter(o => o.s === sk); if (!rows.length) return "";
    return `<div class="gsec">${esc(sn)}</div>` + rows.map(o => {
      const id = o.nm + "|" + o.u, on = !!g[id];
      return `<label class="row${on ? " done" : ""}"><input type="checkbox" data-g="${esc(id)}"${on ? " checked" : ""}><span class="l">${esc(o.nm)}<div class="d">${esc(qty(o))}</div></span><span class="q">₹${price(o)}</span></label>`;
    }).join("");
  }).join("");
  $("gshare").onclick = async () => {
    const txt = groceryText(it, g, days);
    if (navigator.share) { try { await navigator.share({ text: txt }); return; } catch (e) { if (e.name === "AbortError") return; } }
    try { await navigator.clipboard.writeText(txt); $("gmsg").textContent = "Copied. Paste it into WhatsApp or your notes."; }
    catch (e) { $("gmsg").textContent = "Could not copy. Long-press the list to select it instead."; }
  };
}

function renderWeek() {
  const out = [];
  for (let i = 0; i < 7; i++) {
    const dt = addD(new Date(), i), inf = dayInfo(dt), ci = chInfo(dt);
    const btn = inf.fixed ? "" : `<button class="btn ghost sm" data-veg="${inf.k}">${state.veg[inf.k] ? "Undo veg" : "Make veg"}</button>`;
    const chl = ci.pre || ci.done ? "" : `<div class="d">Day ${ci.day}${ci.dayInWeek === 1 ? ` · <b>Week ${ci.week} starts</b>` : ""}</div>`;
    out.push(`<div class="wd${i ? "" : " today"}"><div class="top"><b>${i ? DN[inf.dow] : "Today"}, ${fmtD(dt)} ${vegTag(inf)}</b>${btn}</div>${chl}`
      + ["B", "L", "S", "D"].map(k => `<div class="d"><strong>${{ B: "Breakfast", L: "Lunch", S: "Snack", D: "Dinner" }[k]}:</strong> ${esc(inf.m[k].n)}</div>`).join("") + `</div>`);
  }
  $("wk").innerHTML = out.join("");
  const t = ymd(new Date()), up = Object.entries(SPECIAL).filter(([k]) => k >= t).sort().slice(0, 6);
  $("special").innerHTML = up.map(([k, n]) => `<div class="row" style="cursor:default"><span class="l">${esc(n)}</span><span class="q">${fmtD(fromYmd(k), { weekday: "short", day: "numeric", month: "short", year: "numeric" })}</span></div>`).join("")
    + (up.length < 3 ? `<p class="note">Amavasai and Kiruthigai dates are loaded only up to ${SPECIAL_UNTIL}. Use "Make veg" for later ones.</p>` : "");
}

function renderSettings() {
  const c = cfg();
  for (const k of ["wake", "B", "L", "D", "bed"]) { const el = $("t-" + k), key = k.length === 1 ? k.toLowerCase() : k; if (document.activeElement !== el) el.value = c[key]; }
  const end = mins(c.d) + 30, fast = (1440 - end + mins(c.b)) / 60, sleepH = ((mins(c.wake) - mins(c.bed) + 1440) % 1440) / 60;
  $("fastmsg").textContent = `Dinner done by ${fmtT(hhmm(end))}, breakfast at ${fmtT(c.b)}: ${fast.toFixed(1).replace(/\.0$/, "")} hours fasting. Sleep window: ${sleepH.toFixed(1).replace(/\.0$/, "")} hours.`;
  if (document.activeElement !== $("chStart")) $("chStart").value = state.ch.start;
  const ci = chInfo(new Date());
  $("chStartMsg").textContent = `Day 1 is ${fmtD(fromYmd(state.ch.start), { weekday: "short", day: "numeric", month: "short", year: "numeric" })}. Last day is ${fmtD(addD(fromYmd(state.ch.start), planLen() - 1), { weekday: "short", day: "numeric", month: "short", year: "numeric" })}` + (state.ch.plan.length > 9 ? ` (includes ${state.ch.plan.length - 9} repeated ${state.ch.plan.length - 9 === 1 ? "week" : "weeks"}).` : ".") + (ci.pre ? "" : "");
  $("bmode").innerHTML = Object.entries(BREAKFASTS).map(([k, b]) => `<button data-b="${k}" aria-pressed="${bmode() === k}">${esc(b.name)}</button>`).join("");
  $("bnote").textContent = BREAKFASTS[bmode()].note || "";
  renderNotifStatus();
  $("ver").textContent = "App version " + APP_VERSION;
}

function renderAll() { renderHero(); renderToday(); renderChal(); renderGroc(); renderWeek(); renderSettings(); renderBreath(); }
function toggleVeg(k) { if (state.veg[k]) delete state.veg[k]; else state.veg[k] = true; save(); renderAll(); scheduleTriggers(); }

// ---------- box breathing + meditation ----------
const PH = ["Breathe in", "Hold", "Breathe out", "Hold"];
let br = null; // { phase, sec, round, timer }
let med = null; // { left, timer }
let wakeLock = null;
const keepAwake = async on => { try { if (on && navigator.wakeLock) wakeLock = await navigator.wakeLock.request("screen"); else if (!on && wakeLock) { await wakeLock.release(); wakeLock = null; } } catch (e) {} };
function renderBreath() {
  const d = day(today), rounds = d.br || 0;
  $("brRounds").textContent = `${Math.min(rounds, 10)} of 10 rounds today` + (d.med ? " · meditation done ✓" : "");
  if (!br) { $("brPhase").textContent = "Ready"; $("brCount").textContent = "4-4-4-4"; $("brBox").className = "box"; $("brStart").textContent = "Start breathing"; }
  if (!med) { $("medTime").textContent = "10:00"; $("medStart").textContent = "Start 10 min meditation"; }
}
function brStep() {
  br.sec--;
  if (br.sec <= 0) {
    br.phase = (br.phase + 1) % 4; br.sec = 4;
    if (br.phase === 0) {
      const d = day(today); d.br = (d.br || 0) + 1; save(); br.round++;
      if (br.round >= 10) { stopBreath(); checkBreathHabit(); if (navigator.vibrate) navigator.vibrate([100, 80, 100]); return; }
    }
    if (navigator.vibrate) navigator.vibrate(40);
  }
  $("brPhase").textContent = PH[br.phase]; $("brCount").textContent = br.sec;
  $("brBox").className = "box p" + br.phase;
  $("brRounds").textContent = `Round ${br.round + 1} of 10`;
}
function stopBreath() { if (br) clearInterval(br.timer); br = null; keepAwake(false); renderBreath(); }
$("brStart").onclick = () => {
  if (br) return stopBreath();
  br = { phase: 0, sec: 5, round: 0 }; $("brStart").textContent = "Stop"; keepAwake(true); brStep();
  br.timer = setInterval(brStep, 1000);
};
function medStep() {
  med.left--;
  $("medTime").textContent = String(Math.floor(med.left / 60)).padStart(2, "0") + ":" + String(med.left % 60).padStart(2, "0");
  if (med.left <= 0) {
    clearInterval(med.timer); med = null; keepAwake(false);
    const d = day(today); d.med = true; save(); checkBreathHabit();
    if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
    notify("Gut-health daily", "10 minutes done. Well done.", "med").catch(() => {});
    renderBreath();
  }
}
$("medStart").onclick = () => {
  if (med) { clearInterval(med.timer); med = null; keepAwake(false); return renderBreath(); }
  med = { left: 601 }; $("medStart").textContent = "Stop"; keepAwake(true); medStep(); med.timer = setInterval(medStep, 1000);
};
// Habit 7 (index 6) gets ticked once 10 rounds and meditation are both done, if unlocked
function checkBreathHabit() {
  const d = day(today);
  if ((d.br || 0) >= 10 && d.med && unlocked(new Date()) > 6) { d.c[6] = true; save(); }
  renderAll();
}

// ---------- events ----------
document.querySelector("nav").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  document.querySelectorAll("nav button").forEach(x => x.setAttribute("aria-selected", x === b));
  document.querySelectorAll("main section").forEach(s => s.classList.toggle("on", s.id === b.dataset.v));
  if (location.hash.slice(1) !== b.dataset.v) history.replaceState(null, "", "#" + b.dataset.v);
  window.scrollTo(0, 0);
});
const hsh = location.hash.slice(1); if (hsh && $(hsh)) document.querySelector(`nav button[data-v="${hsh}"]`)?.click();

document.addEventListener("change", e => {
  const t = e.target, d = day(today);
  if (t.dataset.s != null) {
    const id = t.dataset.s, now = new Date(), sc = schedFor(now), u = unlocked(now); d.s[id] = t.checked;
    if (t.checked) { const it = sc.find(s => s[0] === id); for (const c of it[4]) if (c < u && sc.filter(s => s[4].includes(c)).every(s => d.s[s[0]])) d.c[c] = true; }
    save(); renderToday(); renderChal(); renderHero();
  } else if (t.dataset.h != null) { d.h[t.dataset.h] = t.checked; save(); renderChal(); }
  else if (t.dataset.c != null) { d.c[+t.dataset.c] = t.checked; save(); renderChal(); renderHero(); }
  else if (t.dataset.g != null) {
    const key = ymd(addD(new Date(), 1)) + "/" + gN, g = state.groc[key] || (state.groc[key] = {});
    g[t.dataset.g] = t.checked; save(); renderGroc();
  }
});
$("chHead").addEventListener("click", e => {
  const ci = chInfo(new Date());
  if (e.target.id === "repWeek" && ci.week) { state.ch.plan.splice(ci.pos + 1, 0, ci.week); save(); renderAll(); }
  if (e.target.id === "undoRep" && ci.repeat) { state.ch.plan.splice(ci.pos, 1); save(); renderAll(); }
});
$("chStart").addEventListener("change", e => { if (e.target.value) { state.ch.start = e.target.value; save(); renderAll(); } });
$("chToday").onclick = () => { state.ch.start = ymd(new Date()); state.ch.plan = [1, 2, 3, 4, 5, 6, 7, 8, 9]; save(); renderAll(); };
$("chReset").onclick = () => { state.ch.start = G.DEFAULT_START; state.ch.plan = [1, 2, 3, 4, 5, 6, 7, 8, 9]; save(); renderAll(); };
$("bmode").addEventListener("click", e => { const b = e.target.closest("button[data-b]"); if (!b) return; state.cfg.bmode = b.dataset.b; save(); renderAll(); scheduleTriggers(); });
$("height").addEventListener("change", e => { const v = parseFloat(e.target.value); state.height = v > 100 && v < 230 ? v : ""; save(); renderWaist(); });
$("waistAdd").onclick = () => {
  const v = parseFloat($("waist").value);
  if (!(v > 40 && v < 200)) { $("waistOut").insertAdjacentHTML("afterbegin", `<p class="msg">Enter waist in cm, for example 92.</p>`); return; }
  const k = ymd(new Date()); state.waist = state.waist.filter(x => x.d !== k); state.waist.push({ d: k, cm: v });
  $("waist").value = ""; save(); renderWaist();
};
$("waistOut").addEventListener("click", e => { const b = e.target.closest("button[data-wdel]"); if (!b) return; state.waist = state.waist.filter(x => x.d !== b.dataset.wdel); save(); renderWaist(); });
$("wk").addEventListener("click", e => { const b = e.target.closest("button[data-veg]"); if (b) toggleVeg(b.dataset.veg); });
for (const f of ["steps", "water", "sleep"]) $(f).addEventListener("input", e => { day(today)[f] = e.target.value; save(); });
for (const [k, key, lo, hi] of [["wake", "wake"], ["B", "b", "08:00", "10:00"], ["L", "l", "13:00", "14:30"], ["D", "d", "19:00", "21:00"], ["bed", "bed"]])
  $("t-" + k).addEventListener("change", e => {
    let v = e.target.value; if (!v) return;
    if (lo && v < lo) v = lo; if (hi && v > hi) v = hi;
    state.cfg[key] = v; save(); renderAll(); scheduleTriggers();
  });
$("gdays").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  gN = +b.dataset.n; $("gdays").querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); renderGroc();
});

// ---------- downloads ----------
function download(name, text, type) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
}
function ics() {
  const start = addD(new Date(), 1), ds = ymd(start).replace(/-/g, ""), stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  const q = s => s.replace(/[,;\\]/g, m => "\\" + m);
  const L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//gut-health-daily//EN", "CALSCALE:GREGORIAN",
    "BEGIN:VTIMEZONE", "TZID:Asia/Kolkata", "BEGIN:STANDARD", "DTSTART:19700101T000000", "TZOFFSETFROM:+0530", "TZOFFSETTO:+0530", "TZNAME:IST", "END:STANDARD", "END:VTIMEZONE"];
  sched().forEach(s => {
    const t = s[1].replace(":", "") + "00", d2 = s[3].length === 1 ? "Open the Gut-health daily app for today's menu" : s[3];
    L.push("BEGIN:VEVENT", "UID:gut-" + s[0] + "-" + ds + "@gut-health-daily", "DTSTAMP:" + stamp, "DTSTART;TZID=Asia/Kolkata:" + ds + "T" + t,
      "DURATION:PT10M", "RRULE:FREQ=DAILY", "SUMMARY:" + q(s[2]), "DESCRIPTION:" + q(d2),
      "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + q(s[2]), "TRIGGER:PT0M", "END:VALARM", "END:VEVENT");
  });
  // Evening-before alert for Amavasai and Kiruthigai so you can shop veg
  Object.entries(SPECIAL).filter(([k]) => k > ymd(new Date())).sort().forEach(([k, nm]) => {
    const prev = ymd(addD(new Date(k + "T00:00:00"), -1)).replace(/-/g, "");
    L.push("BEGIN:VEVENT", "UID:veg-" + k + "@gut-health-daily", "DTSTAMP:" + stamp, "DTSTART;TZID=Asia/Kolkata:" + prev + "T180000", "DURATION:PT10M",
      "SUMMARY:" + q("Tomorrow is " + nm + ": veg day"), "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + q("Tomorrow is " + nm + ": veg day"), "TRIGGER:PT0M", "END:VALARM", "END:VEVENT");
  });
  L.push("END:VCALENDAR");
  return L.join("\r\n");
}
$("ics").onclick = () => { download("gut-health-schedule.ics", ics(), "text/calendar"); $("imsg").textContent = "Downloaded. Open it from your notifications or Downloads and choose Google Calendar."; };
$("bexp").onclick = () => { download("gut-health-backup-" + ymd(new Date()) + ".json", JSON.stringify(state), "application/json"); $("bmsg").textContent = "Backup saved to Downloads."; };
$("bimp").addEventListener("change", async e => {
  const f = e.target.files[0]; if (!f) return;
  try {
    const x = JSON.parse(await f.text());
    if (!x || typeof x.days !== "object") throw new Error("bad");
    state = Object.assign(blank(), x); fixState();
    save(); renderAll(); $("bmsg").textContent = "Restored.";
  } catch (err) { $("bmsg").textContent = "That file isn't a Gut-health backup."; }
  e.target.value = "";
});

// ---------- reminders ----------
let swReg = null, sent = {};
try { sent = JSON.parse(localStorage.getItem("gut-sent")) || {}; } catch (e) {}
const canNotify = () => "Notification" in window;
const hasTriggers = () => typeof window.TimestampTrigger === "function";
function notifBody(s, info) { return s[3].length === 1 ? s[2] + ": " + info.m[s[3]].n + (info.veg ? " (veg day)" : "") : s[2] + (s[3] ? ". " + s[3] : ""); }
async function notify(title, body, tag) {
  const opt = { body, tag, icon: "icons/icon-192.png", badge: "icons/icon-192.png" };
  if (swReg) return swReg.showNotification(title, opt);
  return new Notification(title, opt);
}
function renderNotifStatus() {
  const nb = $("nbtn"), nt = $("ntest"), msg = $("nmsg");
  if (!canNotify()) { nb.hidden = true; msg.textContent = "This browser can't show reminders. Use the calendar file below."; return; }
  const p = Notification.permission;
  if (p === "granted" && state.remind) { nb.textContent = "Turn off reminders"; nt.hidden = false; msg.textContent = "Reminders are on." + (hasTriggers() ? " They are scheduled for the next 24 hours." : " Open the app once a day so they keep coming."); }
  else if (p === "denied") { nb.textContent = "Turn on reminders"; nt.hidden = true; msg.textContent = "Notifications are blocked. In Chrome, open Site settings for this app and allow Notifications."; }
  else { nb.textContent = "Turn on reminders"; nt.hidden = true; msg.textContent = ""; }
}
$("nbtn").onclick = async () => {
  if (state.remind && Notification.permission === "granted") { state.remind = false; save(); clearTriggers(); renderNotifStatus(); return; }
  const p = await Notification.requestPermission();
  state.remind = p === "granted"; save(); renderNotifStatus(); scheduleTriggers();
};
$("ntest").onclick = () => notify("Gut-health daily", "Reminders work. You'll get one at each step.", "test").catch(() => {});

// Where the browser supports it, schedule notifications ahead of time so they show even when the app is closed.
async function clearTriggers() {
  if (!swReg || !hasTriggers()) return;
  const list = await swReg.getNotifications({ includeTriggered: false }).catch(() => []);
  list.filter(n => n.tag && n.tag.startsWith("gut-")).forEach(n => n.close());
}
async function scheduleTriggers() {
  if (!swReg || !hasTriggers() || !state.remind || Notification.permission !== "granted") return;
  await clearTriggers();
  const now = Date.now();
  for (let dd = 0; dd < 2; dd++) {
    const base = addD(new Date(), dd), info = dayInfo(base);
    for (const s of schedFor(base)) {
      const [h, m] = s[1].split(":").map(Number), at = new Date(base); at.setHours(h, m, 0, 0);
      if (at.getTime() <= now || at.getTime() > now + 36 * 3600e3) continue;
      swReg.showNotification("Gut-health daily", { body: notifBody(s, info), tag: "gut-" + ymd(at) + "-" + s[0], icon: "icons/icon-192.png",
        showTrigger: new window.TimestampTrigger(at.getTime()) }).catch(() => {});
    }
  }
}
// While the app is open (or recently in the background), fire due steps.
function tick() {
  const now = new Date(), k = ymd(now);
  if (k !== today) { today = k; renderAll(); scheduleTriggers(); } else renderHero();
  if (!state.remind || !canNotify() || Notification.permission !== "granted" || hasTriggers()) return;
  const cur = now.getHours() * 60 + now.getMinutes(), info = dayInfo(now);
  for (const s of schedFor(now)) {
    const m = mins(s[1]), id = k + "#" + s[0];
    if (cur >= m && cur < m + 15 && !sent[id]) {
      sent[id] = 1;
      for (const x of Object.keys(sent)) if (x.slice(0, 10) < ymd(addD(now, -2))) delete sent[x];
      try { localStorage.setItem("gut-sent", JSON.stringify(sent)); } catch (e) {}
      notify("Gut-health daily", notifBody(s, info), "gut-" + id).catch(() => {});
    }
  }
}
setInterval(tick, 20000);
document.addEventListener("visibilitychange", () => { if (!document.hidden) { tick(); renderAll(); } });

// ---------- install + offline ----------
let deferred = null;
window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); deferred = e; $("installBanner").style.display = "block"; });
$("installBtn").onclick = async () => { if (!deferred) return; deferred.prompt(); await deferred.userChoice.catch(() => {}); deferred = null; $("installBanner").style.display = "none"; };
window.addEventListener("appinstalled", () => { $("installBanner").style.display = "none"; });
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js").then(r => navigator.serviceWorker.ready).then(r => { swReg = r; scheduleTriggers(); }).catch(() => {});
}

renderAll();
tick();
})();
