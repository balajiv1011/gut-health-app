"use strict";
(() => {
const APP_VERSION = "1.1.0";
const $ = i => document.getElementById(i);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ymd = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const addD = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const fmtT = t => { let [h, m] = t.split(":").map(Number); const ap = h >= 12 ? "PM" : "AM"; h = h % 12 || 12; return h + ":" + String(m).padStart(2, "0") + " " + ap; };
const mins = t => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
const hhmm = m => { m = ((m % 1440) + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"); };
const DN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const { CHALLENGES: CH, SECTIONS: S, NONVEG, VEG, DAILY, SPECIAL, SPECIAL_UNTIL, BREAKFASTS, HABITS } = window.GUT;

// ---------- storage ----------
const KEY = "gut-app";
let state = { days: {}, groc: {}, cfg: {}, veg: {}, remind: false, waist: [] };
try { state = Object.assign(state, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) {}
for (const k of ["days", "groc", "cfg", "veg"]) state[k] = state[k] || {};
if (!Array.isArray(state.waist)) state.waist = [];
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} };
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

let today = ymd(new Date());
const day = k => { const d = state.days[k] || (state.days[k] = { c: Array(9).fill(false), s: {}, steps: "", water: "", sleep: "" }); d.s = d.s || {}; d.h = d.h || {}; return d; };

// ---------- veg days ----------
function dayInfo(date) {
  const k = ymd(date), dow = date.getDay(), why = [];
  if (dow === 2) why.push("Tuesday");
  if (dow === 6) why.push("Saturday");
  if (SPECIAL[k]) why.push(SPECIAL[k]);
  const fixed = why.length > 0;            // Tue/Sat/Amavasai/Kiruthigai: always veg
  let veg = fixed;
  if (!fixed && state.veg[k]) { veg = true; why.push("your choice"); }
  let m = veg ? VEG[dow] : NONVEG[dow];
  const bf = BREAKFASTS[bmode()];
  if (bf && bf.meal) m = Object.assign({}, m, { B: bf.meal });
  return { k, dow, veg, fixed, why, m };
}

// ---------- schedule ----------
const bmode = () => state.cfg.bmode || "oats";
const cfg = () => ({ wake: state.cfg.wake || "06:15", b: state.cfg.b || "09:45", l: state.cfg.l || "14:00", d: state.cfg.d || "19:15", bed: state.cfg.bed || "22:30" });
function sched() {
  const c = cfg(), W = mins(c.wake), B = mins(c.b), L = mins(c.l), D = mins(c.d), Z = mins(c.bed);
  return [
    ["wake", c.wake, "Wake up: 500 ml warm water + 20 deep breaths", "", [2, 6]],
    ["work", hhmm(W + 15), "Japanese interval walk (40 min)", "5 min easy warm-up, then 5 rounds of 3 min fast + 3 min easy, then 5 min cool-down", [5]],
    ["bf", c.b, "Breakfast", "B", [7]],
    ["w1", hhmm(B + 30), "10 min walk", "", [0]],
    ["h2o", hhmm(Math.round((B + L) / 2 / 15) * 15), "Water check", "Aim for 1 L done by now", [2]],
    ["nocaf", "12:00", "Last tea or coffee of the day", "No tea or coffee after noon. Water, chaas or lemon water (no sugar) only", []],
    ["lu", c.l, "Lunch", "L", [7]],
    ["w2", hhmm(L + 30), "10 min walk", "", [0]],
    ["tea", hhmm(Math.round((L + D) / 2 / 15) * 15), "Herbal tea + fruit", "Caffeine-free: ginger, tulsi or jeera water, no sugar. Guava, papaya or orange", [4]],
    ["di", c.d, "Dinner, no grains", "D", [8]],
    ["w3", hhmm(D + 30), "10 min walk", "Kitchen closed: nothing to eat until breakfast", [0, 1]],
    ["br", hhmm(D + 75), "Evening 20 deep breaths", "", [6]],
    ["off", hhmm(Z - 30), "Phone away, wind down", "Put the phone to charge outside the bedroom", [3]],
    ["bed", c.bed, "20 deep breaths in bed, then sleep", "Same bedtime every night, weekends too", [3, 6]]
  ].sort((a, b) => mins(a[1]) - mins(b[1]));
}
const stepText = (s, info) => s[3].length === 1 ? info.m[s[3]][0] : s[3];

// ---------- render ----------
const vegTag = info => info.veg ? `<span class="tag veg">Veg · ${esc(info.why.join(", "))}</span>` : `<span class="tag nv">Non-veg</span>`;

function renderHero() {
  const d = day(today), n = d.c.filter(Boolean).length, now = new Date(), info = dayInfo(now);
  $("score").textContent = n; $("ring").style.setProperty("--p", n / 9 * 100);
  $("dateline").textContent = DN[now.getDay()] + ", " + now.toLocaleDateString("en-IN", { day: "numeric", month: "long" }) + (info.veg ? " · Veg day" : "");
  const cur = now.getHours() * 60 + now.getMinutes(), sc = sched();
  let nx = sc.find(s => mins(s[1]) >= cur - 10), tom = false;
  if (!nx) { nx = sc[0]; tom = true; }
  const inf = tom ? dayInfo(addD(now, 1)) : info;
  $("nextT").textContent = (tom ? "Tomorrow at " : "Up next at ") + fmtT(nx[1]);
  $("nextL").textContent = nx[3].length === 1 ? nx[2] + ": " + inf.m[nx[3]][0] : nx[2];
}

function renderToday() {
  const now = new Date(), info = dayInfo(now), c = cfg(), d = day(today), cur = now.getHours() * 60 + now.getMinutes(), sc = sched();
  $("dayType").innerHTML = info.veg
    ? `<b>Veg day</b> · ${esc(info.why.join(", "))}<div class="d">No meat, fish or eggs today.</div>`
    : `<b>Non-veg day</b>`;
  const vt = $("vegToggle");
  vt.hidden = info.fixed;
  vt.textContent = state.veg[info.k] ? "Undo veg" : "Make today veg";
  vt.onclick = () => { toggleVeg(info.k); };
  $("meals").innerHTML = [["B", "Breakfast · " + fmtT(c.b)], ["L", "Lunch · " + fmtT(c.l)], ["D", "Dinner · " + fmtT(c.d) + ", no grains"]]
    .map(([k, t]) => `<div class="meal"><div class="k">${esc(t)}</div><div class="l">${esc(info.m[k][0])}</div></div>`).join("");
  const bf = BREAKFASTS[bmode()];
  $("recipe").innerHTML = bf && bf.recipe ? `<details class="card"><summary><b>How to make: ${esc(bf.name.replace(/ \(.*\)/, ""))}</b></summary><ol class="steps">${bf.recipe.map(r => `<li>${esc(r)}</li>`).join("")}</ol><p class="note">${esc(bf.note)}</p></details>` : "";
  const ni = sc.findIndex(s => mins(s[1]) >= cur - 10);
  $("sched").innerHTML = sc.map((s, i) => {
    const on = !!d.s[s[0]], ds = stepText(s, info);
    return `<label class="row${on ? " done" : ""}${i === ni ? " now" : ""}"><input type="checkbox" data-s="${s[0]}"${on ? " checked" : ""}><span class="tm">${fmtT(s[1])}</span><span><span class="l">${esc(s[2])}</span>${ds ? `<div class="d">${esc(ds)}</div>` : ""}</span></label>`;
  }).join("");
}

function renderChal() {
  const d = day(today);
  $("chal").innerHTML = CH.map((c, i) => `<label class="row${d.c[i] ? " done" : ""}"><input type="checkbox" data-c="${i}"${d.c[i] ? " checked" : ""}><span><span class="l">${i + 1}. ${esc(c)}</span></span></label>`).join("");
  $("habits").innerHTML = HABITS.map(([id, t]) => `<label class="row${d.h[id] ? " done" : ""}"><input type="checkbox" data-h="${id}"${d.h[id] ? " checked" : ""}><span><span class="l">${esc(t)}</span></span></label>`).join("");
  for (const f of ["steps", "water", "sleep"]) if (document.activeElement !== $(f)) $(f).value = d[f] ?? "";
  renderWaist();
  const bars = [], lbls = [];
  for (let i = 13; i >= 0; i--) {
    const k = ymd(addD(new Date(), -i)), x = state.days[k], n = x ? x.c.filter(Boolean).length : 0;
    bars.push(`<div class="${i ? "" : "t"}" style="height:${Math.max(4, n / 9 * 100)}%" title="${k}: ${n}/9"></div>`);
    lbls.push(`<span>${n}</span>`);
  }
  $("hist").innerHTML = bars.join(""); $("histl").innerHTML = lbls.join("");
}

let gN = 1;
function groceryItems(n) {
  const tot = new Map(), base = new Date();
  for (let i = 1; i <= n; i++) {
    const m = dayInfo(addD(base, i)).m;
    for (const [nm, q, u, s] of [...m.B[1], ...m.L[1], ...m.D[1], ...DAILY]) {
      const k = nm + "|" + u, o = tot.get(k) || { nm, u, s, q: 0 }; o.q += q; tot.set(k, o);
    }
  }
  return [...tot.values()];
}
const qty = o => o.u === "g" ? (o.q >= 1000 ? (o.q / 1000).toFixed(1).replace(/\.0$/, "") + " kg" : o.q + " g") : o.u === "pcs" ? o.q + (o.q > 1 ? " pcs" : " pc") : o.u === "bunch" ? o.q + (o.q > 1 ? " bunches" : " bunch") : o.q + " " + o.u + (o.q > 1 && o.u === "scoop" ? "s" : "");
function groceryText(it, g, days) {
  return (gN === 1 ? "Groceries for " + days[0] : "Groceries for " + gN + " days") + "\n" + Object.entries(S).map(([sk, sn]) => {
    const r = it.filter(o => o.s === sk && !g[o.nm + "|" + o.u]);
    return r.length ? "\n" + sn + "\n" + r.map(o => "- " + o.nm + ": " + qty(o)).join("\n") : "";
  }).join("");
}
function renderWaist() {
  if (document.activeElement !== $("height")) $("height").value = state.height || "";
  const h = +state.height, w = state.waist.slice().sort((a, b) => a.d < b.d ? -1 : 1);
  const ratio = x => (x / h).toFixed(2);
  let html = "";
  if (!h) html = `<p class="note">Enter your height once, then your waist.</p>`;
  else if (!w.length) html = `<p class="note">Measure your waist at the belly button, relaxed, in cm.</p>`;
  else {
    const last = w[w.length - 1], r = last.cm / h, first = w[0];
    const next = addD(new Date(last.d + "T00:00:00"), 14);
    html = `<div class="card"><b style="font-size:22px">${ratio(last.cm)}</b> <span class="tag ${r < 0.5 ? "veg" : "nv"}">${r < 0.5 ? "Below 0.5: healthy range" : "Target: below 0.5"}</span>`
      + `<div class="d">Waist ${esc(last.cm)} cm on ${new Date(last.d + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short" })}`
      + (w.length > 1 ? ` · ${(last.cm - first.cm > 0 ? "+" : "") + (last.cm - first.cm).toFixed(1)} cm since ${new Date(first.d + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short" })}` : "")
      + `</div><div class="d">For a ratio under 0.5 your waist needs to be under ${(h * 0.5).toFixed(0)} cm. Measure again on ${next.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })}.</div></div>`
      + w.slice(-6).reverse().map(x => `<div class="row" style="cursor:default"><span class="l">${new Date(x.d + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span><span class="q">${esc(x.cm)} cm · ${ratio(x.cm)}</span><button class="btn ghost sm" data-wdel="${x.d}" aria-label="Delete">✕</button></div>`).join("");
  }
  $("waistOut").innerHTML = html;
}
function renderGroc() {
  const days = [];
  for (let i = 1; i <= gN; i++) { const inf = dayInfo(addD(new Date(), i)); days.push(DN[inf.dow] + (inf.veg ? " (veg)" : "")); }
  $("gtitle").textContent = gN === 1 ? "Buy for tomorrow, " + days[0] : "Buy for the next " + gN + " days";
  const it = groceryItems(gN), key = ymd(addD(new Date(), 1)) + "/" + gN, g = state.groc[key] || {};
  $("glist").innerHTML = (gN > 1 ? `<p class="note">${esc(days.join(" · "))}</p>` : "") + Object.entries(S).map(([sk, sn]) => {
    const rows = it.filter(o => o.s === sk); if (!rows.length) return "";
    return `<div class="gsec">${esc(sn)}</div>` + rows.map(o => {
      const id = o.nm + "|" + o.u, on = !!g[id];
      return `<label class="row${on ? " done" : ""}"><input type="checkbox" data-g="${esc(id)}"${on ? " checked" : ""}><span class="l">${esc(o.nm)}</span><span class="q">${esc(qty(o))}</span></label>`;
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
    const dt = addD(new Date(), i), inf = dayInfo(dt);
    const btn = inf.fixed ? "" : `<button class="btn ghost sm" data-veg="${inf.k}">${state.veg[inf.k] ? "Undo veg" : "Make veg"}</button>`;
    out.push(`<div class="wd${i ? "" : " today"}"><div class="top"><b>${i ? DN[inf.dow] : "Today"}, ${dt.toLocaleDateString("en-IN", { day: "numeric", month: "short" })} ${vegTag(inf)}</b>${btn}</div>`
      + `<div class="d"><strong>Breakfast:</strong> ${esc(inf.m.B[0])}</div><div class="d"><strong>Lunch:</strong> ${esc(inf.m.L[0])}</div><div class="d"><strong>Dinner:</strong> ${esc(inf.m.D[0])}</div></div>`);
  }
  $("wk").innerHTML = out.join("");
  const t = ymd(new Date());
  const up = Object.entries(SPECIAL).filter(([k]) => k >= t).sort().slice(0, 6);
  $("special").innerHTML = (up.length
    ? up.map(([k, n]) => { const dt = new Date(k + "T00:00:00"); return `<div class="row" style="cursor:default"><span class="l">${esc(n)}</span><span class="q">${dt.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" })}</span></div>`; }).join("")
    : "") + (t > SPECIAL_UNTIL || up.length < 3 ? `<p class="note">Amavasai and Kiruthigai dates are loaded only up to ${SPECIAL_UNTIL}. Use "Make veg" for later ones until the app is updated.</p>` : "");
}

function renderSettings() {
  const c = cfg();
  for (const k of ["wake", "B", "L", "D", "bed"]) { const el = $("t-" + k), key = k.length === 1 ? k.toLowerCase() : k; if (document.activeElement !== el) el.value = c[key]; }
  const end = mins(c.d) + 30, fast = (1440 - end + mins(c.b)) / 60;
  const sleepH = ((mins(c.wake) - mins(c.bed) + 1440) % 1440) / 60;
  $("fastmsg").textContent = `Dinner done by ${fmtT(hhmm(end))}, breakfast at ${fmtT(c.b)}: ${fast.toFixed(1).replace(/\.0$/, "")} hours fasting`
    + (fast < 14 ? ". That's under 14: move dinner earlier or breakfast later." : ", which meets the 14:10 challenge.")
    + ` Sleep window: ${sleepH.toFixed(1).replace(/\.0$/, "")} hours.`;
  $("bmode").innerHTML = Object.entries(BREAKFASTS).map(([k, b]) => `<button data-b="${k}" aria-pressed="${bmode() === k}">${esc(b.name)}</button>`).join("");
  renderNotifStatus();
  $("ver").textContent = "App version " + APP_VERSION;
}

function renderAll() { renderHero(); renderToday(); renderChal(); renderGroc(); renderWeek(); renderSettings(); }

function toggleVeg(k) { if (state.veg[k]) delete state.veg[k]; else state.veg[k] = true; save(); renderAll(); scheduleTriggers(); }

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
    const id = t.dataset.s, sc = sched(); d.s[id] = t.checked;
    if (t.checked) { const it = sc.find(s => s[0] === id); for (const c of it[4]) if (sc.filter(s => s[4].includes(c)).every(s => d.s[s[0]])) d.c[c] = true; }
    save(); renderToday(); renderChal(); renderHero();
  } else if (t.dataset.h != null) { d.h[t.dataset.h] = t.checked; save(); renderChal(); }
  else if (t.dataset.c != null) { d.c[+t.dataset.c] = t.checked; save(); renderChal(); renderHero(); }
  else if (t.dataset.g != null) {
    const key = ymd(addD(new Date(), 1)) + "/" + gN, g = state.groc[key] || (state.groc[key] = {});
    g[t.dataset.g] = t.checked; save(); renderGroc();
  }
});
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
    state = Object.assign({ days: {}, groc: {}, cfg: {}, veg: {}, remind: false, waist: [] }, x);
    save(); renderAll(); $("bmsg").textContent = "Restored.";
  } catch (err) { $("bmsg").textContent = "That file isn't a Gut-health backup."; }
  e.target.value = "";
});

// ---------- reminders ----------
let swReg = null, sent = {};
try { sent = JSON.parse(localStorage.getItem("gut-sent")) || {}; } catch (e) {}
const canNotify = () => "Notification" in window;
const hasTriggers = () => typeof window.TimestampTrigger === "function";
function notifBody(s, info) { return s[3].length === 1 ? s[2] + ": " + info.m[s[3]][0] + (info.veg ? " (veg day)" : "") : s[2] + (s[3] ? ". " + s[3] : ""); }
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
    for (const s of sched()) {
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
  for (const s of sched()) {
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
