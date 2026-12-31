// Storm alerts setup. The sending key is made on this device and is never part of the code.
{
  const b64 = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const raw = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
  const box = document.createElement("div"); box.id = "alerts";
  const make = (tag, text) => { const n = document.createElement(tag); n.textContent = text; return n; };
  const note = make("p", ""), on = make("button", "Set up storm alerts"), copy = make("button", "Copy alert code"), area = make("textarea", "");
  on.type = copy.type = "button"; copy.hidden = area.hidden = true; area.readOnly = true; area.rows = 4; area.setAttribute("aria-label", "Alert code");
  box.append(on, note, copy, area);
  document.querySelector(".credit").before(box);

  async function keys() {
    const saved = store.get("push", null); if (saved) return saved;
    const pair = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
    const made = { publicKey: b64(await crypto.subtle.exportKey("raw", pair.publicKey)), privateKey: (await crypto.subtle.exportKey("jwk", pair.privateKey)).d };
    store.set("push", made); return made;
  }
  // Made ahead of the tap, because iOS wants the subscription asked for straight from the tap.
  let ready = null, reg = null;
  if ("serviceWorker" in navigator && "PushManager" in window) {
    keys().then(k => { ready = k; });
    navigator.serviceWorker.ready.then(r => { reg = r; });
  }
  on.onclick = async () => {
    if (!ready || !reg) { note.textContent = "Alerts are not ready here. Open the app from thy Home Screen icon and try again."; return; }
    try {
      const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: raw(ready.publicKey) });
      area.value = JSON.stringify({ ...ready, subscription: sub.toJSON(), towns });
      copy.hidden = false;
      note.textContent = "Copy this private code and save it in GitHub as the secret PUSH_CONFIG. Share it with no one.";
    } catch (e) { note.textContent = "It failed: " + e.message; }
  };
  copy.onclick = async () => {
    try { await navigator.clipboard.writeText(area.value); copy.textContent = "Copied"; }
    catch { area.hidden = false; area.select(); note.textContent = "Press and hold the box to copy all of it."; }
  };
}
