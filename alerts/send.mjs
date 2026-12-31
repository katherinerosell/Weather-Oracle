// Checks the weather and pushes new alerts to one phone. Run by .github/workflows/alerts.yml.
import { readFileSync, writeFileSync } from "node:fs";

const WORDS = /storm|tornado|blizzard|hurricane|flood|winter|ice|snow|squall|wind|heat|cold|freez/i;
const get = async url => {
  const r = await fetch(url, { headers: { "User-Agent": "Weather-Oracle (github.com/katherinerosell/Weather-Oracle)" }, signal: AbortSignal.timeout(30000) });
  if (!r.ok) throw new Error(r.status + " " + new URL(url).host);
  return r.json();
};

// Returns the messages to send and what to remember. `old` is the memory of the last run.
export async function check(towns, old = {}, now = new Date()) {
  const active = [], messages = [], fresh = {}, failed = [];
  for (const town of towns) {
    try {
      const { features } = await get(`https://api.weather.gov/alerts/active?point=${town.lat.toFixed(4)},${town.lon.toFixed(4)}`);
      for (const { properties: p } of features) {
        if (p.status !== "Actual" || p.messageType === "Cancel" || !WORDS.test(p.event)) continue;
        const key = p.event + "|" + town.name;
        if (active.includes(key)) continue;
        active.push(key);
        if (!(old.active ?? []).includes(key)) (fresh[p.event] ??= []).push(town.name);
      }
    } catch (e) {
      failed.push(e.message);
      active.push(...(old.active ?? []).filter(k => k.endsWith("|" + town.name)));
    }
  }
  for (const [event, names] of Object.entries(fresh)) messages.push({ title: event, body: "In force for " + names.join(", ") + ". Open the Oracle." });

  // Temperature swings: tomorrow's high against today's, told once each afternoon.
  const zone = "America/New_York";
  const date = now.toLocaleDateString("en-CA", { timeZone: zone });
  const hour = +now.toLocaleString("en-US", { timeZone: zone, hour: "2-digit", hourCycle: "h23" });
  let swing = old.swing;
  if (hour >= 16 && swing !== date && towns.length) {
    try {
      let list = await get("https://api.open-meteo.com/v1/forecast?latitude=" + towns.map(t => t.lat).join(",") + "&longitude=" + towns.map(t => t.lon).join(",")
        + "&daily=temperature_2m_max&temperature_unit=fahrenheit&timezone=America%2FNew_York&forecast_days=2");
      if (!Array.isArray(list)) list = [list];
      const lines = list.flatMap((w, i) => {
        const [today, next] = w.daily.temperature_2m_max, diff = Math.round(next - today);
        return Math.abs(diff) >= 10 ? [`${towns[i].name}: ${diff > 0 ? "up" : "down"} ${Math.abs(diff)}° to ${Math.round(next)}°F`] : [];
      });
      if (lines.length) messages.push({ title: "A great change cometh tomorrow", body: lines.join("; ") });
      swing = date;
    } catch (e) { failed.push(e.message); }
  }
  return { messages, state: { active, swing }, failed };
}

async function main() {
  if (!process.env.PUSH_CONFIG) return console.log("No PUSH_CONFIG secret yet, so there is nothing to do.");
  const webpush = (await import("web-push")).default;
  let config;
  try { config = JSON.parse(process.env.PUSH_CONFIG); } catch { throw new Error("PUSH_CONFIG is not the whole alert code. Copy it again."); }
  webpush.setVapidDetails("https://katherinerosell.github.io/Weather-Oracle/", config.publicKey, config.privateKey);
  let old = {}; try { old = JSON.parse(readFileSync("state.json", "utf8")); } catch {}
  const { messages, state, failed } = await check(config.towns, old);
  if (process.env.TEST === "true") messages.unshift({ title: "The Oracle is connected", body: "Storm alerts will reach thee here." });
  for (const m of messages) await webpush.sendNotification(config.subscription, JSON.stringify(m), { TTL: 6 * 3600, urgency: "high" });
  writeFileSync("state.json", JSON.stringify(state));
  console.log("Sent " + messages.length + " alert(s).");
  if (failed.length) throw new Error("Some weather checks failed: " + failed.join("; "));
}
if (process.argv[1]?.endsWith("send.mjs")) main().catch(e => { console.error(e.statusCode ? "Push refused (" + e.statusCode + "). Set up alerts again in the app." : e.message); process.exit(1); });
