"use strict";
const $ = s => document.querySelector(s);
const DEFAULTS = [["Pelham", 40.91, -73.81], ["Rye", 40.98, -73.68], ["Holmes", 41.52, -73.65], ["NYC", 40.71, -74.01]].map(([name, lat, lon]) => ({ name, lat, lon }));
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem("oracle." + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem("oracle." + k, JSON.stringify(v)); } catch {} },
};
let towns = store.get("towns", DEFAULTS), picked = store.get("picked", 0), data = store.get("data", {});
const keyOf = t => t.lat + "," + t.lon;
const snowy = c => (c >= 71 && c <= 77) || c === 85 || c === 86;
const skyWord = c => c === 0 ? "Clear" : c === 1 ? "Mostly clear" : c === 2 ? "Partly cloudy" : c === 3 ? "Overcast" : c <= 48 ? "Fog" : c <= 57 ? "Drizzle" : c <= 67 ? "Rain" : c <= 77 ? "Snow" : c <= 82 ? "Showers" : c <= 86 ? "Snow showers" : "Storms";
const kind = c => c <= 1 ? "clear" : c === 2 ? "partly" : c === 3 ? "cloud" : c <= 48 ? "fog" : snowy(c) ? "snow" : c >= 95 ? "storm" : "rain";
const deg = v => typeof v === "number" ? Math.round(v) + "°" : "—";
const pct = v => typeof v === "number" ? Math.round(v) + "%" : "—";
const el = (tag, text, cls) => { const n = document.createElement(tag); if (text != null) n.textContent = text; if (cls) n.className = cls; return n; };
const fmt = (s, zone, opts) => new Intl.DateTimeFormat("en-US", { timeZone: zone, ...opts }).format(new Date(s * 1000));

function draw(canvas, fn) {
  const c = canvas.getContext("2d");
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, canvas.width, canvas.height); fn(c);
}
function mini(k, night, size) {
  const cv = el("canvas", null, "mini"); cv.width = cv.height = size * 3;
  draw(cv, c => { c.scale(3, 3); emblem(c, k, night, size / 2, size / 2, size * 0.4); });
  return cv;
}

async function load() {
  if (!towns.length) return render();
  const list = towns.slice();
  const url = "https://api.open-meteo.com/v1/forecast?latitude=" + list.map(t => t.lat).join(",") + "&longitude=" + list.map(t => t.lon).join(",")
    + "&current=temperature_2m,apparent_temperature,weather_code,is_day,wind_speed_10m,wind_gusts_10m&hourly=temperature_2m,precipitation_probability,weather_code,is_day"
    + "&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max,apparent_temperature_max,apparent_temperature_min"
    + "&temperature_unit=fahrenheit&wind_speed_unit=mph&timeformat=unixtime&timezone=auto&forecast_days=8";
  try {
    const r = await fetch(url);
    if (!r.ok) throw new Error(r.status);
    let j = await r.json();
    if (!Array.isArray(j)) j = [j];
    j.forEach((w, i) => { if (list[i]) data[keyOf(list[i])] = { ...w, at: Date.now() }; });
    store.set("data", data);
    $("#status").textContent = "";
  } catch {
    $("#status").textContent = list.some(t => data[keyOf(t)])
      ? "The skies could not be reached. Showing the last forecast saved."
      : "The skies could not be reached. Try again in a few minutes.";
  }
  render();
}

function select(i) { picked = i; store.set("picked", i); render(); }
function remove(i) {
  const [town] = towns.splice(i, 1), before = picked;
  if (picked >= i && picked > 0) picked--;
  store.set("towns", towns); store.set("picked", picked); render();
  const toast = $("#toast"); toast.hidden = false; toast.querySelector("span").textContent = town.name + " removed";
  clearTimeout(remove.timer); remove.timer = setTimeout(() => (toast.hidden = true), 6000);
  toast.querySelector("button").onclick = () => { towns.splice(i, 0, town); picked = before; store.set("towns", towns); store.set("picked", picked); toast.hidden = true; load(); };
}

function townRow(t, i) {
  const li = el("li", null, "town" + (i === picked ? " picked" : "")), row = el("button", null, "row"), w = data[keyOf(t)];
  row.append(el("span", t.name), el("span", w ? deg(w.current.temperature_2m) : "—"));
  li.append(el("div", "Remove", "under"), row);
  let x0 = null, y0 = 0, dx = 0, moved = false;
  row.addEventListener("pointerdown", e => { x0 = e.clientX; y0 = e.clientY; dx = 0; moved = false; });
  row.addEventListener("pointermove", e => {
    if (x0 === null) return;
    dx = Math.min(0, e.clientX - x0);
    if (!moved && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(e.clientY - y0)) { moved = true; row.setPointerCapture(e.pointerId); li.classList.add("swiping"); }
    if (moved) row.style.transform = "translateX(" + dx + "px)";
  });
  const end = cancelled => {
    if (x0 === null) return;
    x0 = null;
    if (moved && !cancelled && dx < -row.offsetWidth * 0.35) return remove(i);
    row.style.transform = ""; li.classList.remove("swiping");
  };
  row.addEventListener("pointerup", () => end(false));
  row.addEventListener("pointercancel", () => end(true));
  row.addEventListener("click", () => { if (!moved) select(i); });
  row.addEventListener("keydown", e => { if (e.key === "Delete" || e.key === "Backspace") remove(i); });
  return li;
}

const current = () => { const t = towns[picked]; return t && data[keyOf(t)] ? { town: t, w: data[keyOf(t)] } : null; };
const hoursFrom = w => w.hourly.time.map((at, i) => ({ at, temp: w.hourly.temperature_2m[i], rain: w.hourly.precipitation_probability[i], code: w.hourly.weather_code[i], day: w.hourly.is_day[i] }));

function render() {
  $("#towns").replaceChildren(...towns.map(townRow));
  const now = current();
  $("#forecast").hidden = !now;
  setWeather(now);
  if (!towns.length) $("#status").textContent = "No towns yet. Add one above.";
  if (!now) return;
  const { town, w } = now, cur = w.current, zone = w.timezone, t = Date.now() / 1000;
  const today = Math.max(0, w.daily.time.findLastIndex(d => d <= t));
  $("#name").textContent = town.name;
  $("#temp").textContent = deg(cur.temperature_2m) + "F";
  $("#sky-word").textContent = skyWord(cur.weather_code) + (cur.wind_speed_10m >= 20 ? " and windy" : "");
  $("#detail").textContent = "feels " + deg(cur.apparent_temperature) + " · high " + deg(w.daily.temperature_2m_max[today]) + " · low " + deg(w.daily.temperature_2m_min[today]);
  draw($("#emblem"), c => { c.scale(2, 2); emblem(c, kind(cur.weather_code), !cur.is_day, 30, 30, 25); });
  $("#emblem").style.cssText = "width:96px;height:96px";
  $("#hours").replaceChildren(...hoursFrom(w).filter(h => h.at > t).slice(0, 24).map(h => {
    const li = el("li"); li.append(el("div", fmt(h.at, zone, { hour: "numeric" })), mini(kind(h.code), !h.day, 36), el("div", deg(h.temp)), el("div", pct(h.rain))); return li;
  }));
  $("#days").replaceChildren(...w.daily.time.slice(today, today + 7).map((d, n) => {
    const i = today + n, li = el("li");
    li.append(el("span", n === 0 ? "Today" : fmt(d + 43200, zone, { weekday: "long" })), mini(kind(w.daily.weather_code[i]), false, 36),
      el("span", pct(w.daily.precipitation_probability_max[i])), el("span", deg(w.daily.temperature_2m_max[i]) + " · " + deg(w.daily.temperature_2m_min[i])));
    return li;
  }));
  draw($("#seer"), c => { c.scale(2, 2); seer(c, 43, 57); });
  rhymeNow();
}

/* ---------- the couplet: a new one at midnight and at noon ---------- */
const MORE = {
  clear: [["The morn is bright, the path is clear;", "go forth and fear no puddle here."], ["Blue reigneth wide from hill to shore;", "what knight could rightly ask for more?"]],
  stars: [["The owl hath clocked upon his shift;", "go seek thy bed, and be thou swift."], ["Cold shine the stars on roof and lane;", "they'll keep till thou dost wake again."]],
  cloud: [["A pewter lid sits on the day;", "it may yet lift. It may yet stay."], ["The clouds hold council, grave and slow,", "and will not say which way they'll go."]],
  chill: [["Thy breath doth smoke like dragon's maw;", "seek broth, and wait upon the thaw."], ["The frost hath bit the gargoyle's nose;", "look well to thine, and guard thy toes."]],
  rain: [["The gutter sings, the moat runs high;", "no hose of thine shall finish dry."], ["Drip drop upon the cobbled street;", "God save thy stockings and thy feet."]],
  snow: [["The world is white from gate to spire;", "go fetch more logs and mind the fire."], ["Soft falleth snow on friend and foe;", "tread gently wheresoe'er thou go."]],
  storm: [["The heavens roar, the shutters clap;", "hie thee within and take a nap."], ["When lightning splits the sky in twain,", "stand not beneath the weathervane."]],
  wind: [["The gust hath snatched the bishop's hat;", "hold thine, or bid farewell to that."], ["The north wind howleth round the keep;", "it careth not that thou wouldst sleep."]],
  fog: [["The mist hath swallowed spire and sign;", "that shape ahead may be a swine."], ["Grey veils are drawn on field and fen;", "count twice thy steps, then count again."]],
};
function rhymeKind(w) {
  const c = w.current, k = kind(c.weather_code);
  if (k === "clear" || k === "partly") return c.is_day ? "clear" : "stars";
  if (c.wind_speed_10m >= 20 && k === "cloud") return "wind";
  return k === "cloud" && c.temperature_2m <= 40 ? "chill" : k;
}
function rhymeNow() {
  const now = current(); if (!now) return;
  const d = new Date(), half = Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 43200000);
  const k = rhymeKind(now.w), list = [...(RHYMES[k] ?? RHYMES.cloud), ...(MORE[k] ?? MORE.cloud)];
  $("#rhyme").textContent = list[half % list.length].join("\n");
}

/* ---------- the Oracle ---------- */
function attire(low, wet, ice) {
  const body = low <= 20 ? "thy thickest cloak and wool, with mittens and hood" : low <= 32 ? "a winter cloak, hat and gloves" : low <= 45 ? "a warm coat and a snug layer beneath"
    : low <= 60 ? "a light jacket and long sleeves" : low <= 75 ? "light garb, with a layer for eve" : "thin linen, and carry water";
  return "Don " + body + (ice ? "; and boots that grip." : wet ? "; and waterproof boots and a hood." : ".");
}
// High wind and extreme heat or cold, from the day's forecast.
function extremes(w, i) {
  const d = w.daily, out = [];
  const gust = d.wind_gusts_10m_max?.[i], wind = d.wind_speed_10m_max[i];
  const hot = d.apparent_temperature_max?.[i] ?? d.temperature_2m_max[i], cold = d.apparent_temperature_min?.[i] ?? d.temperature_2m_min[i];
  if (gust >= 40 || wind >= 25) out.push("High winds! Gusts near " + Math.round(Math.max(gust ?? 0, wind)) + " miles the hour. Secure thy loose goods and grip thy reins.");
  if (hot >= 95) out.push("Fearsome heat, feeling of " + deg(hot) + ". Seek shade and drink deep.");
  if (cold <= 15) out.push("Bitter cold, feeling of " + deg(cold) + ". Cover all skin and linger not without.");
  return out;
}
// Official warnings from the US National Weather Service.
async function alerts(town) {
  try {
    const r = await fetch("https://api.weather.gov/alerts/active?point=" + town.lat.toFixed(4) + "," + town.lon.toFixed(4));
    if (!r.ok) return null;
    return [...new Set((await r.json()).features.map(f => f.properties.event))];
  } catch { return null; }
}
// Live traffic from TomTom. The key stays in this device's storage, never in the code.
const roadKinds = { 1: "Crash", 2: "Fog", 3: "Danger", 4: "Heavy rain", 5: "Ice", 6: "Jam", 7: "Lane closed", 8: "Road closed", 9: "Road works", 10: "High wind", 11: "Flooding", 14: "Broken-down vehicle" };
async function traffic(town, key) {
  const get = async url => { const r = await fetch(url); if (!r.ok) throw new Error(r.status); return r.json(); };
  const base = "https://api.tomtom.com/traffic/services/", k = "key=" + encodeURIComponent(key);
  const box = [town.lon - .07, town.lat - .05, town.lon + .07, town.lat + .05].map(n => n.toFixed(3)).join(",");
  const [flow, list] = await Promise.allSettled([
    get(base + "4/flowSegmentData/absolute/10/json?" + k + "&unit=mph&point=" + town.lat + "," + town.lon),
    get(base + "5/incidentDetails?" + k + "&bbox=" + box + "&language=en-US&timeValidityFilter=present&fields="
      + encodeURIComponent("{incidents{properties{iconCategory,magnitudeOfDelay,from,to,roadNumbers,events{description}}}}"))
  ]);
  if (flow.status === "rejected" && list.status === "rejected") throw list.reason;
  const out = [], f = flow.value?.flowSegmentData;
  if (f) {
    const share = f.currentSpeed / f.freeFlowSpeed;
    out.push(f.roadClosure ? "The road nearest the town square is closed."
      : (share >= .85 ? "Traffic floweth freely" : share >= .6 ? "Traffic moveth slowly" : "Traffic is sorely choked")
      + " near the town square: " + Math.round(f.currentSpeed) + " mph, usually " + Math.round(f.freeFlowSpeed) + " when clear.");
  } else out.push("The flow of traffic could not be read.");
  if (list.status === "fulfilled") {
    const all = (list.value.incidents ?? []).map(i => i.properties).sort((a, b) => (b.iconCategory === 8) - (a.iconCategory === 8) || (b.magnitudeOfDelay ?? 0) - (a.magnitudeOfDelay ?? 0));
    const lines = [...new Set(all.map(p => (roadKinds[p.iconCategory] ?? "Trouble") + ": " + ([p.roadNumbers?.join(", "), p.from && p.to ? p.from + " to " + p.to : p.from].filter(Boolean).join(", ") || p.events?.[0]?.description || "nearby")))];
    out.push(...(lines.length ? lines.slice(0, 5) : ["No incidents are reported within a few miles."]));
    if (lines.length > 5) out.push("And " + (lines.length - 5) + " more.");
  } else out.push("Road incidents could not be read.");
  return out;
}
function roads(town) {
  const box = el("div"), key = store.get("tomtom", "");
  const show = (...nodes) => box.replaceChildren(el("h3", "The roads now"), ...nodes);
  const change = el("button", key ? "Change traffic key" : "Save key");
  const form = () => {
    const f = el("form", null, "keyform"), input = el("input"), save = el("button", "Save");
    input.type = "password"; input.placeholder = "TomTom API key"; input.setAttribute("aria-label", "TomTom API key"); input.autocomplete = "off";
    f.append(input, save);
    f.onsubmit = e => { e.preventDefault(); store.set("tomtom", input.value.trim()); box.replaceWith(roads(town)); };
    show(el("p", "For live traffic, paste thy free TomTom key. It is kept on this device only."), f);
  };
  change.type = "button"; change.onclick = form;
  if (!key) { form(); return box; }
  show(el("p", "Sending a rider to look…"));
  traffic(town, key).then(lines => show(...lines.map(s => el("p", s)), el("p", "Traffic data © TomTom"), change))
    .catch(() => show(el("p", "TomTom could not be reached, or refused the key."), change));
  return box;
}
function omensToday(w) {
  const t = Date.now() / 1000, hours = hoursFrom(w), next = hours.filter(h => h.at > t - 3600 && h.at <= t + 86400);
  if (!next.length) return ["The orb is clouded, for the forecast is too old."];
  const when = h => h.at <= t ? "even now" : "from about " + fmt(h.at, w.timezone, { hour: "numeric" });
  const wet = h => h.code >= 51 || h.rain >= 50;
  const storm = next.find(h => h.code >= 95), frz = next.find(h => [56, 57, 66, 67].includes(h.code)), snow = next.find(h => snowy(h.code));
  const ice = next.find(h => h.temp <= 32 && hours.some(p => p.at <= h.at && p.at > h.at - 43200 && wet(p)));
  const rain = next.find(h => !snowy(h.code) && h.code < 95 && ((h.code >= 51 && h.code <= 82) || h.rain >= 50));
  const out = extremes(w, Math.max(0, w.daily.time.findLastIndex(d => d <= t)));
  if (storm) out.push("Beware! Thunder gathereth " + when(storm) + ". Tarry indoors when it roars.");
  if (frz) out.push("Freezing rain " + when(frz) + "! Every step and road may turn to glass.");
  else if (ice) out.push("Ice may form " + when(ice) + ". Tread softly and drive thy steed slow.");
  if (snow) out.push("Snow cometh " + when(snow) + ". Allow more time upon the road.");
  if (rain && !frz && !storm) out.push("Rain is foretold " + when(rain) + ". The heavens shall weep.");
  if (!out.length) out.push("No storm, snow nor rain do I foresee this day and night.");
  out.push(ice || frz ? "The roads: likely icy and treacherous." : snow ? "The roads: snow may cover them; go slow." : rain || storm ? "The roads: wet; leave room to halt." : "The roads: no ill weather upon them that I foresee.");
  out.push(attire(Math.min(w.current.apparent_temperature, ...next.slice(0, 13).map(h => h.temp)), rain || storm, ice || frz || snow));
  return out;
}
function omenDay(w, i) {
  const d = w.daily, c = d.weather_code[i], low = d.temperature_2m_min[i];
  const say = c >= 95 ? "Thunder stalketh the land." : [56, 57, 66, 67].includes(c) ? "Freezing rain; the ways turn to glass." : snowy(c) ? "Snow shall fall."
    : c >= 51 ? "Rain shall come." : c >= 45 ? "Mists shall creep." : d.wind_speed_10m_max[i] >= 25 ? "Great winds shall blow." : low <= 20 ? "A bitter cold." : c <= 1 ? "Fair skies." : "Grey but gentle.";
  return [say, ...extremes(w, i)].join(" ") + " " + deg(d.temperature_2m_max[i]) + " by day, " + deg(low) + " at its coldest.";
}
function reveal() {
  const now = current(); if (!now || !$("#omens").hidden) return;
  stopListening();
  const { town, w } = now, today = Math.max(0, w.daily.time.findLastIndex(d => d <= Date.now() / 1000));
  const box = $("#omens"), herald = el("div");
  herald.append(el("h3", "Official warnings"), el("p", "Consulting the royal heralds…"));
  const link = el("p"), a = el("a", "Check live road reports at 511NY"); a.href = "https://511ny.org/"; a.target = "_blank"; a.rel = "noopener"; link.append(a);
  alerts(town).then(list => herald.replaceChildren(el("h3", "Official warnings"), ...(list === null ? [el("p", "The National Weather Service could not be reached. Check it thyself.")]
    : list.length ? list.map(e => el("p", e + " is in force.")) : [el("p", "No National Weather Service warnings are in force.")])));
  box.replaceChildren(herald, el("h3", "This day in " + town.name), ...omensToday(w).map(s => el("p", s)), roads(town), link, el("h3", "Days to come"),
    ...w.daily.time.slice(today + 1, today + 7).map((d, n) => el("p", fmt(d + 43200, w.timezone, { weekday: "long" }) + ": " + omenDay(w, today + 1 + n))),
    el("p", "Forecast read " + new Date(w.at).toLocaleString("en-US", { weekday: "short", hour: "numeric", minute: "2-digit" }) + ". The road line under this day is a guess from the weather."));
  box.hidden = false; $("#shake").hidden = true; $("#tap").hidden = true;
  navigator.vibrate?.(60);
}
let last = null, jolts = [], heard = false, fallback;
function onMotion(e) {
  const a = e.accelerationIncludingGravity; if (!a || a.x === null) return;
  heard = true;
  if (last && Math.abs(a.x - last.x) + Math.abs(a.y - last.y) + Math.abs(a.z - last.z) > 18) {
    const t = Date.now(); jolts = [...jolts.filter(j => t - j < 900), t];
    if (jolts.length >= 3) reveal();
  }
  last = { x: a.x, y: a.y, z: a.z };
}
function stopListening() { removeEventListener("devicemotion", onMotion); clearTimeout(fallback); }
async function ask() {
  $("#oracle").hidden = false; $("#omens").hidden = true; $("#shake").hidden = false; $("#tap").hidden = true;
  last = null; jolts = []; heard = false;
  const M = window.DeviceMotionEvent;
  let allowed = !!M;
  // iOS only grants motion from a tap, so ask here.
  if (M && typeof M.requestPermission === "function") { try { allowed = (await M.requestPermission()) === "granted"; } catch { allowed = false; } }
  if ($("#oracle").hidden) return;
  if (!allowed) { $("#tap").hidden = false; return; }
  addEventListener("devicemotion", onMotion);
  fallback = setTimeout(() => { if (!heard) $("#tap").hidden = false; }, 1500);
}
$("#ask").onclick = ask;
$("#tap").onclick = reveal;
$("#close").onclick = () => { stopListening(); $("#oracle").hidden = true; };

/* ---------- adding towns ---------- */
$("#add").onsubmit = async e => {
  e.preventDefault();
  const q = $("#query").value.trim(), box = $("#found"); if (!q) return;
  box.replaceChildren(el("li", "Searching…"));
  try {
    const r = await fetch("https://geocoding-api.open-meteo.com/v1/search?count=5&language=en&name=" + encodeURIComponent(q));
    if (!r.ok) throw new Error(r.status);
    const found = (await r.json()).results ?? [];
    if (!found.length) return box.replaceChildren(el("li", "No such town found. Try the town name alone."));
    box.replaceChildren(...found.map(f => {
      const li = el("li"), b = el("button", [f.name, f.admin1, f.country_code].filter(Boolean).join(", "));
      b.onclick = () => {
        const town = { name: f.name, lat: +f.latitude.toFixed(2), lon: +f.longitude.toFixed(2) };
        let i = towns.findIndex(t => keyOf(t) === keyOf(town));
        if (i < 0) i = towns.push(town) - 1;
        store.set("towns", towns); box.replaceChildren(); $("#query").value = ""; select(i); load();
      };
      li.append(b); return li;
    }));
  } catch { box.replaceChildren(el("li", "Search needs an internet connection.")); }
};

/* ---------- weather in the air and the grass below ---------- */
const sky = $("#sky"), grass = $("#grass"), still = matchMedia("(prefers-reduced-motion: reduce)");
let air = { kind: "cloud", wind: 5 }, W = 0, H = 0, raf = 0;
const rnd = (i, k) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
function size() {
  const r = Math.min(devicePixelRatio || 1, 2);
  for (const [cv, h] of [[sky, innerHeight], [grass, 60]]) { cv.width = innerWidth * r; cv.height = h * r; cv.getContext("2d").setTransform(r, 0, 0, r, 0, 0); }
  W = innerWidth; H = innerHeight;
}
function setWeather(now) {
  air = now ? { kind: kind(now.w.current.weather_code), wind: now.w.current.wind_speed_10m ?? 5 } : { kind: "cloud", wind: 5 };
  if (still.matches) paint(0);
}
function paint(ms) {
  const s = ms / 1000, c = sky.getContext("2d"), g = grass.getContext("2d"), k = air.kind, gust = Math.min(air.wind, 40);
  c.clearRect(0, 0, W, H); c.strokeStyle = "#1D3A86"; c.fillStyle = "#1D3A86"; c.lineCap = "round";
  if (k === "rain" || k === "storm") {
    const storm = k === "storm", n = storm ? 110 : 70, len = storm ? 22 : 14, lean = storm ? 0.45 : 0.18;
    c.globalAlpha = 0.25; c.lineWidth = storm ? 1.4 : 1; c.beginPath();
    for (let i = 0; i < n; i++) { const y = (rnd(i, 2) * H + s * (storm ? 620 : 430) * (0.7 + rnd(i, 3) * 0.6)) % (H + 40) - 20, x = (rnd(i, 1) * (W + 200) - y * lean + 200) % (W + 200) - 40; c.moveTo(x, y); c.lineTo(x - len * lean, y + len); }
    c.stroke();
    const beat = s % 9;
    if (storm && !still.matches && beat < 0.5) { c.globalAlpha = 0.35 * (1 - beat * 2); c.lineWidth = 2.5; const x = rnd(Math.floor(s / 9), 5) * W * 0.8 + W * 0.1; c.beginPath(); c.moveTo(x, 0); c.lineTo(x - 18, 70); c.lineTo(x + 4, 76); c.lineTo(x - 26, 170); c.stroke(); }
  } else if (k === "snow") {
    c.globalAlpha = 0.35; c.lineWidth = 1; c.beginPath();
    for (let i = 0; i < 55; i++) {
      const y = (rnd(i, 2) * H + s * (22 + rnd(i, 3) * 30)) % (H + 20) - 10, x = (rnd(i, 1) * W + Math.sin(s * 0.8 + i) * 14 + s * gust) % W, r = 2.5 + rnd(i, 4) * 3;
      for (let a = 0; a < 3; a++) { const t = a * Math.PI / 3 + s * 0.3 + i; c.moveTo(x - Math.cos(t) * r, y - Math.sin(t) * r); c.lineTo(x + Math.cos(t) * r, y + Math.sin(t) * r); }
    }
    c.stroke();
  } else if (k === "fog") {
    c.lineWidth = 26; c.globalAlpha = 0.05;
    for (let i = 0; i < 9; i++) { const y = H * (i + 0.5) / 9, x = Math.sin(s * (0.08 + rnd(i, 1) * 0.08) + i * 2) * W * 0.3; c.beginPath(); c.moveTo(x - 20, y); c.bezierCurveTo(x + W * 0.3, y - 30, x + W * 0.6, y + 30, x + W + 20, y); c.stroke(); }
  }
  if (gust >= 15) {
    c.globalAlpha = 0.18; c.lineWidth = 1.2; c.beginPath();
    for (let i = 0; i < 6; i++) { const x = (rnd(i, 7) * W + s * gust * 9) % (W + 240) - 160, y = rnd(i, 8) * H; c.moveTo(x, y); c.bezierCurveTo(x + 40, y - 10, x + 80, y + 10, x + 120, y - 2); }
    c.stroke();
  }
  c.globalAlpha = 1;
  g.clearRect(0, 0, W, 60); g.strokeStyle = "#1D3A86"; g.lineCap = "round"; g.lineWidth = 1.3; g.beginPath();
  for (let i = 0, n = Math.ceil(W / 5); i < n; i++) {
    const x = i * 5 + rnd(i, 1) * 5, h = 12 + rnd(i, 2) * 28, lean = (rnd(i, 3) - 0.5) * 16 + gust * 0.6 + Math.sin(s * (1.1 + gust / 20) - x / 60) * (3 + gust * 0.35);
    g.moveTo(x, 62); g.quadraticCurveTo(x + lean * 0.2, 60 - h * 0.6, x + lean, 60 - h);
  }
  g.stroke();
}
function loop(ms) { paint(ms); raf = requestAnimationFrame(loop); }
function animate() { cancelAnimationFrame(raf); if (still.matches || document.hidden) paint(0); else raf = requestAnimationFrame(loop); }

addEventListener("resize", () => { size(); animate(); });
still.addEventListener("change", animate);
document.addEventListener("visibilitychange", () => { animate(); if (!document.hidden) load(); });
setInterval(() => { if (!document.hidden) load(); }, 30 * 60000);
setInterval(rhymeNow, 60000);
size(); render(); animate(); load();
document.fonts?.ready.then(render);
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
