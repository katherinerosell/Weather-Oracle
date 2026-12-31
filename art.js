// Original placeholder line work, shared with the home screen widget.
const GROUND = "#F3E9D0";
const BLUE = "#1D3A86", RED = BLUE, INK = BLUE, FAINT = "rgba(29,58,134,0.45)", PAPER = "#F3E9D0"; // two colors only: parchment and blue ink
const TAU = Math.PI * 2;
function paper(c, w, h) {
  c.seed(7);
  c.fillStyle = PAPER; c.fillRect(-14, -2, w + 28, h + 4);
  const g = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.75);
  g.addColorStop(0, "rgba(150,110,50,0)"); g.addColorStop(1, "rgba(150,110,50,0.22)");
  c.fillStyle = g; c.fillRect(-14, -2, w + 28, h + 4);
  c.beginPath();
  for (let i = 0; i < w * h / 190; i++) { const x = c.random() * w, y = c.random() * h, r = c.random() * 0.7 + 0.2; c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); }
  c.fillStyle = "rgba(110,75,30,0.22)"; c.fill();
}
function leaf(c, x, y, a, l) {
  c.save(); c.translate(x, y); c.rotate(a);
  c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(l * 0.5, -l * 0.45, l, 0); c.quadraticCurveTo(l * 0.5, l * 0.45, 0, 0); c.fill();
  c.strokeStyle = PAPER; c.lineWidth = 0.5; c.beginPath(); c.moveTo(1, 0); c.lineTo(l * 0.8, 0); c.stroke();
  c.restore();
}
function corner(c, x, y, sx, sy, s) {
  c.save(); c.translate(x, y); c.scale(sx * s, sy * s);
  c.strokeStyle = BLUE; c.fillStyle = BLUE; c.lineWidth = 1.1; c.lineCap = "round";
  c.beginPath();
  c.moveTo(2, 2); c.bezierCurveTo(16, 8, 24, -1, 38, 3); c.bezierCurveTo(46, 5, 45, 12, 39, 11);
  c.moveTo(2, 2); c.bezierCurveTo(8, 16, -1, 24, 3, 38); c.bezierCurveTo(5, 46, 12, 45, 11, 39);
  c.moveTo(3, 3); c.quadraticCurveTo(15, 12, 14, 19); c.stroke();
  leaf(c, 12, 5, 0.6, 8); leaf(c, 23, 3, 0.8, 7); leaf(c, 30, 2, -0.3, 6);
  leaf(c, 5, 12, 0.95, 8); leaf(c, 3, 23, 0.75, 7); leaf(c, 2, 30, 1.9, 6);
  for (const [bx, by] of [[14, 20], [17, 17], [18, 22]]) { c.beginPath(); c.arc(bx, by, 1.8, 0, TAU); c.fillStyle = RED; c.fill(); }
  c.restore();
}
function frame(c, w, h, s, bare) {
  c.strokeStyle = INK; c.lineWidth = 1.4; c.beginPath(); c.roundRect(7, 7, w - 14, h - 14, 15); c.stroke();
  c.lineWidth = 0.5; c.beginPath(); c.roundRect(10, 10, w - 20, h - 20, 12); c.stroke();
  corner(c, 12, 12, 1, 1, s); if (!bare) corner(c, w - 12, 12, -1, 1, s); 
}
function words(c, text, x, y, size, face, color, align, max) {
  c.font = face.replace("#", size + "px"); c.fillStyle = color; c.textAlign = align || "center"; c.textBaseline = "alphabetic";
  c.fillText(text, x, y, max);
}
const NAME = "italic 700 # 'Hoefler Text'", CAPS = "700 # Copperplate", FIG = "700 # Baskerville", HAND = "italic 600 # Baskerville";
function fleuron(c, x, y, len, color) {
  c.strokeStyle = color; c.fillStyle = color; c.lineWidth = 0.8;
  c.beginPath(); c.moveTo(x - len, y); c.lineTo(x - 9, y); c.moveTo(x + 9, y); c.lineTo(x + len, y); c.stroke();
  c.beginPath(); c.moveTo(x, y - 4); c.lineTo(x + 4, y); c.lineTo(x, y + 4); c.lineTo(x - 4, y); c.closePath(); c.fill();
  c.beginPath(); c.arc(x - 7, y, 1.3, 0, TAU); c.arc(x + 7, y, 1.3, 0, TAU); c.fill();
}
// Placeholder woodcuts, all original, to be replaced by the owner's drawings.
const GOLD = "#F3E9D0", LINEN = "#F3E9D0";
function stroke(c, w, color) { c.strokeStyle = color || INK; c.lineWidth = w; c.lineCap = "round"; c.lineJoin = "round"; c.stroke(); }
function sun(c, x, y, r) {
  c.save(); c.translate(x, y); const k = r / 40; c.scale(k, k);
  for (let i = 0; i < 24; i++) {
    c.save(); c.rotate(i * TAU / 24); c.beginPath();
    if (i % 2) { c.moveTo(-3, -22); c.lineTo(0, -34); c.lineTo(3, -22); }
    else { c.moveTo(-4, -22); c.bezierCurveTo(-8, -30, 4, -32, 0, -43); c.bezierCurveTo(9, -33, -1, -29, 4, -22); }
    c.closePath(); c.fillStyle = i % 2 ? RED : GOLD; c.fill(); stroke(c, 1.2); c.restore();
  }
  c.beginPath(); c.arc(0, 0, 23, 0, TAU); c.fillStyle = "#F3E9D0"; c.fill(); stroke(c, 2);
  if (r >= 14) {
    c.beginPath(); for (let i = 0; i < 9; i++) { c.moveTo(21 * Math.cos(0.25 + i * 0.13), 21 * Math.sin(0.25 + i * 0.13)); c.lineTo(15 * Math.cos(0.3 + i * 0.13), 15 * Math.sin(0.3 + i * 0.13)); } stroke(c, 0.8);
    c.beginPath(); c.moveTo(-15, -8); c.quadraticCurveTo(-9, -13, -3, -8); c.moveTo(3, -8); c.quadraticCurveTo(9, -13, 15, -8);
    c.moveTo(-13, -4); c.quadraticCurveTo(-9, -1, -5, -4); c.moveTo(5, -4); c.quadraticCurveTo(9, -1, 13, -4);
    c.moveTo(-1, -8); c.lineTo(-2, 5); c.quadraticCurveTo(0, 7, 3, 5);
    c.moveTo(-8, 11); c.quadraticCurveTo(0, 15, 8, 11); c.moveTo(-3, 16); c.lineTo(3, 16); stroke(c, 1.5);
  }
  c.restore();
}
function moon(c, x, y, r) {
  c.save(); c.translate(x, y); const k = r / 40; c.scale(k, k);
  const path = () => { c.beginPath(); c.moveTo(-10, -34); c.bezierCurveTo(42, -40, 46, 38, -12, 34); c.bezierCurveTo(6, 29, 13, 22, 13, 15); c.lineTo(7, 12); c.lineTo(11, 9); c.lineTo(8, 6); c.lineTo(1, 3); c.quadraticCurveTo(9, -5, 11, -11); c.bezierCurveTo(12, -23, 3, -31, -10, -34); c.closePath(); };
  path(); c.fillStyle = "#F3E9D0"; c.fill();
  c.save(); path(); c.clip(); c.beginPath(); for (let i = -7; i < 9; i++) { c.moveTo(40, i * 5); c.quadraticCurveTo(30, i * 5 + 1, 23 + Math.abs(i), i * 4.4 + 4); } stroke(c, 0.9); c.restore();
  path(); stroke(c, 2.2);
  if (r >= 11) { c.beginPath(); c.moveTo(9, -12); c.quadraticCurveTo(15, -16, 21, -11); c.moveTo(11, -7); c.quadraticCurveTo(15, -4, 20, -7); c.moveTo(12, 9); c.quadraticCurveTo(17, 10, 20, 7); c.moveTo(14, 17); c.quadraticCurveTo(14, 25, 6, 29); c.moveTo(19, 16); c.quadraticCurveTo(20, 24, 13, 29); stroke(c, 1.6); }
  c.restore();
}
// A wind-blower: a round head in a cloud, cheek puffed, breathing to the right.
function wind(c, x, y, r) {
  cloud(c, x - r * 0.36, y + r * 0.18, r * 0.66);
  c.save(); c.translate(x, y); const k = r / 40; c.scale(k, k);
  c.beginPath(); c.arc(-12, -6, 19, 0, TAU); c.fillStyle = LINEN; c.fill(); stroke(c, 2);
  c.beginPath(); c.moveTo(-28, -16); c.bezierCurveTo(-38, -28, -22, -34, -18, -24); c.bezierCurveTo(-16, -36, 2, -34, -4, -22); c.bezierCurveTo(6, -30, 14, -18, 2, -16); stroke(c, 2);
  c.beginPath(); c.arc(-3, 2, 8, 0, TAU); c.fillStyle = "#F3E9D0"; c.fill(); stroke(c, 1.4);
  c.beginPath(); c.moveTo(-10, -13); c.lineTo(-2, -10); c.moveTo(-9, -7); c.quadraticCurveTo(-6, -5, -3, -7); c.moveTo(4, -7); c.lineTo(9, -1); c.lineTo(4, 0); c.moveTo(10, 4); c.arc(8, 6, 2.5, 0, TAU); stroke(c, 1.5);
  c.beginPath(); c.moveTo(14, 4); c.bezierCurveTo(26, 0, 34, 0, 42, -4); c.moveTo(14, 9); c.bezierCurveTo(24, 10, 30, 8, 38, 10); c.bezierCurveTo(44, 12, 41, 19, 36, 15); c.moveTo(12, 14); c.quadraticCurveTo(20, 20, 30, 22); stroke(c, 2, BLUE);
  c.restore();
}
// A closed helm with a sprig of laurel.
function helm(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const dome = () => { c.beginPath(); c.moveTo(-12, 10); c.bezierCurveTo(-15, -16, 15, -16, 12, 10); c.lineTo(7, 17); c.lineTo(-7, 17); c.closePath(); };
  dome(); c.fillStyle = "#F3E9D0"; c.fill(); stroke(c, 1.6);
  c.beginPath(); c.moveTo(0, -10); c.lineTo(0, 17); c.moveTo(-11, -1); c.lineTo(11, -1); c.moveTo(-10, 3); c.lineTo(10, 3); for (let i = 0; i < 3; i++) { c.moveTo(3 + i * 2.5, 7); c.lineTo(3 + i * 2.5, 12); c.moveTo(-3 - i * 2.5, 7); c.lineTo(-3 - i * 2.5, 12); } stroke(c, 1);
  c.beginPath(); c.moveTo(-10, 18); c.quadraticCurveTo(0, 23, 10, 18); stroke(c, 2.6);
  c.beginPath(); c.moveTo(0, -11); c.bezierCurveTo(4, -22, 12, -24, 19, -20); stroke(c, 1.2, BLUE); c.fillStyle = BLUE;
  leaf(c, 3, -17, -2.2, 9); leaf(c, 7, -21, -1.3, 9); leaf(c, 12, -22, -0.3, 9); leaf(c, 10, -20, 0.8, 8);
  c.restore();
}
// An upright sword wound with a flowering vine.
function sword(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.beginPath(); c.moveTo(-3, -8); c.lineTo(-3, 18); c.lineTo(0, 25); c.lineTo(3, 18); c.lineTo(3, -8); c.closePath(); c.fillStyle = "#F3E9D0"; c.fill(); stroke(c, 1.3);
  c.beginPath(); c.moveTo(0, -6); c.lineTo(0, 17); stroke(c, 0.8);
  c.beginPath(); c.moveTo(-10, -9); c.quadraticCurveTo(0, -6, 10, -9); c.moveTo(0, -9); c.lineTo(0, -18); stroke(c, 2.6);
  c.beginPath(); c.arc(0, -21, 3, 0, TAU); stroke(c, 1.6);
  c.beginPath(); c.moveTo(-7, 16); c.bezierCurveTo(10, 12, -12, 2, 6, -2); stroke(c, 1.2, BLUE); c.fillStyle = BLUE; leaf(c, -3, 12, 3.4, 8); leaf(c, 0, 5, -0.4, 8);
  c.fillStyle = RED; for (let i = 0; i < 5; i++) { const a = i * TAU / 5; c.beginPath(); c.arc(7 + 3 * Math.cos(a), -2 + 3 * Math.sin(a), 2.2, 0, TAU); c.fill(); }
  c.fillStyle = GOLD; c.beginPath(); c.arc(7, -2, 1.7, 0, TAU); c.fill();
  c.restore();
}
function cloud(c, x, y, r) {
  const path = () => {
    c.beginPath(); c.moveTo(x - r * 0.7, y + r * 0.42);
    c.bezierCurveTo(x - r * 1.12, y + r * 0.42, x - r * 1.08, y - r * 0.18, x - r * 0.62, y - r * 0.14);
    c.bezierCurveTo(x - r * 0.66, y - r * 0.68, x + r * 0.04, y - r * 0.82, x + r * 0.22, y - r * 0.34);
    c.bezierCurveTo(x + r * 0.62, y - r * 0.62, x + r * 0.98, y - r * 0.24, x + r * 0.78, y + r * 0.02);
    c.bezierCurveTo(x + r * 1.16, y + r * 0.06, x + r * 1.08, y + r * 0.46, x + r * 0.7, y + r * 0.42); c.closePath();
  };
  path(); c.fillStyle = "#F3E9D0"; c.fill();
  c.save(); path(); c.clip(); c.strokeStyle = BLUE; c.lineWidth = Math.max(0.5, r / 45); c.beginPath();
  for (let k = 0; k < 6; k++) { const yy = y + r * 0.08 + k * r * 0.07; c.moveTo(x - r * 1.1, yy); c.quadraticCurveTo(x, yy + r * 0.12, x + r * 1.1, yy - r * 0.04); }
  c.stroke(); c.restore();
  path(); c.strokeStyle = INK; c.lineWidth = Math.max(0.8, r / 18); c.stroke();
  c.lineWidth = Math.max(0.5, r / 36); c.beginPath(); c.arc(x - r * 0.24, y - r * 0.2, r * 0.22, 3.3, 5.6); c.moveTo(x + r * 0.62, y - r * 0.12); c.arc(x + r * 0.5, y - r * 0.08, r * 0.14, 5.4, 7); c.stroke();
}
function emblem(c, kind, night, x, y, r) {
  const orb = night ? moon : sun;
  if (kind === "clear") return orb(c, x, y, r);
  if (kind === "wind") return wind(c, x, y, r);
  if (kind === "partly") { orb(c, x + r * 0.3, y - r * 0.28, r * 0.72); return cloud(c, x - r * 0.12, y + r * 0.22, r * 0.72); }
  const wet = kind === "rain" || kind === "snow" || kind === "storm" || kind === "fog";
  cloud(c, x, wet ? y - r * 0.22 : y, r * 0.9);
  c.strokeStyle = BLUE; c.fillStyle = BLUE; c.lineWidth = Math.max(1, r / 14); c.lineCap = "round";
  if (kind === "rain") { c.beginPath(); for (let i = -2; i <= 2; i++) { c.moveTo(x + i * r * 0.3, y + r * 0.38); c.lineTo(x + i * r * 0.3 - r * 0.14, y + r * (i % 2 ? 0.86 : 0.68)); } c.stroke(); }
  if (kind === "snow") { c.lineWidth = Math.max(0.8, r / 24); c.beginPath(); for (let i = -1; i <= 1; i++) { const sx = x + i * r * 0.44, sy = y + r * (i ? 0.52 : 0.74); for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; c.moveTo(sx - Math.cos(a) * r * 0.16, sy - Math.sin(a) * r * 0.16); c.lineTo(sx + Math.cos(a) * r * 0.16, sy + Math.sin(a) * r * 0.16); } } c.stroke(); }
  if (kind === "storm") { c.fillStyle = RED; c.beginPath(); c.moveTo(x + r * 0.1, y + r * 0.22); c.lineTo(x - r * 0.25, y + r * 0.65); c.lineTo(x, y + r * 0.62); c.lineTo(x - r * 0.12, y + r * 0.98); c.lineTo(x + r * 0.32, y + r * 0.48); c.lineTo(x + r * 0.05, y + r * 0.5); c.closePath(); c.fill(); }
  if (kind === "fog") { c.beginPath(); for (let i = 0; i < 3; i++) { c.moveTo(x - r * (0.8 - i * 0.14), y + r * (0.42 + i * 0.2)); c.lineTo(x + r * (0.55 + i * 0.1), y + r * (0.42 + i * 0.2)); } c.stroke(); }
}
const known = v => v !== "—";
function arcText(c, text, x, y, rx, ry, mid, span, under) {
  c.font = "700 13px Copperplate"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = PAPER;
  const n = text.length;
  for (let i = 0; i < n; i++) {
    const a = mid + (under ? -1 : 1) * span * (i / (n - 1) - 0.5);
    const px = x + rx * Math.cos(a), py = y + ry * Math.sin(a);
    const turn = Math.atan2(ry * Math.cos(a), -rx * Math.sin(a)) + (under ? Math.PI : 0);
    c.save(); c.translate(px, py); c.rotate(turn); c.fillText(text[i], 0, 0); c.restore();
  }
}
function seer(c, x, y) {
  c.save(); c.translate(x, y); c.lineJoin = "round"; c.lineCap = "round";
  const oval = (rx, ry) => { c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, TAU); };
  const shape = (fill, draw) => { c.beginPath(); draw(); c.closePath(); c.fillStyle = fill; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.1; c.stroke(); };
  c.fillStyle = "#1D3A8640"; c.beginPath(); c.ellipse(2.5, 3.5, 43, 57, 0, 0, TAU); c.fill();
  oval(43, 57); c.fillStyle = RED; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.6; c.stroke();
  oval(30, 43); c.fillStyle = PAPER; c.fill(); c.lineWidth = 1.2; c.stroke();
  c.save(); oval(29, 42); c.clip();
  c.strokeStyle = BLUE; c.lineWidth = 0.7; c.beginPath();
  for (let i = 0; i < 28; i++) { const a = i * TAU / 28; c.moveTo(Math.cos(a) * 17, -12 + Math.sin(a) * 17); c.lineTo(Math.cos(a) * 50, -12 + Math.sin(a) * 50); }
  c.stroke();
  [[-19, -21, 6], [20, -15, 5], [-22, 0, 3.5], [22, 8, 4], [13, -33, 4], [-10, -35, 3]].forEach(([sx, sy, r]) => shape("#F3E9D0", () => {
    c.moveTo(sx, sy - r); c.quadraticCurveTo(sx, sy, sx + r, sy); c.quadraticCurveTo(sx, sy, sx, sy + r); c.quadraticCurveTo(sx, sy, sx - r, sy); c.quadraticCurveTo(sx, sy, sx, sy - r);
  }));
  shape(BLUE, () => { c.moveTo(-27, 44); c.bezierCurveTo(-24, 12, -20, -30, 0, -32); c.bezierCurveTo(20, -30, 24, 12, 27, 44); });
  shape(PAPER, () => { c.moveTo(0, -24); c.bezierCurveTo(14, -22, 13, 4, 0, 8); c.bezierCurveTo(-13, 4, -14, -22, 0, -24); });
  c.strokeStyle = INK; c.lineWidth = 1; c.beginPath();
  c.moveTo(0, -8); c.lineTo(-1.5, -2); c.lineTo(0.5, -1.5); c.moveTo(-3, 3); c.quadraticCurveTo(0, 4.5, 3, 3);
  c.stroke();
  c.fillStyle = RED; c.beginPath(); c.moveTo(0, -23); c.lineTo(1.8, -20.5); c.lineTo(0, -18); c.lineTo(-1.8, -20.5); c.closePath(); c.fill();
  c.strokeStyle = INK; c.lineWidth = 1; c.beginPath();
  c.moveTo(-8, -9); c.quadraticCurveTo(-5, -6, -2, -9); c.moveTo(2, -9); c.quadraticCurveTo(5, -6, 8, -9); c.stroke();
  // a sheer veil from the brow, over the eyes, falling past the cheeks
  c.beginPath(); c.moveTo(-10, -19); c.quadraticCurveTo(0, -24, 10, -19);
  c.bezierCurveTo(14, -12, 14, -2, 17, 7); c.quadraticCurveTo(12, 6, 10, 0);
  c.quadraticCurveTo(7.5, -1, 5, -3.5); c.quadraticCurveTo(2.5, 0, 0, -3); c.quadraticCurveTo(-2.5, 0, -5, -3.5); c.quadraticCurveTo(-7.5, -1, -10, 0);
  c.quadraticCurveTo(-12, 6, -17, 7); c.bezierCurveTo(-14, -2, -14, -12, -10, -19); c.closePath();
  c.fillStyle = "#1D3A8626"; c.fill(); c.strokeStyle = BLUE; c.lineWidth = 0.9; c.stroke();
  c.strokeStyle = BLUE; c.lineWidth = 0.7; c.beginPath();
  [-6, 0, 6].forEach(k => { c.moveTo(k * 0.7, -20); c.quadraticCurveTo(k * 1.1, -12, k * 1.3, -5); }); c.stroke();
  c.fillStyle = BLUE; [-8, -4, 0, 4, 8].forEach(bx => { c.beginPath(); c.arc(bx, -15 - (8 - Math.abs(bx)) * 0.2, 1, 0, TAU); c.fill(); });
  shape("#F3E9D0", () => c.arc(0, 23, 11, 0, TAU));
  c.strokeStyle = BLUE; c.lineWidth = 1.4; c.beginPath(); c.arc(0, 23, 7, Math.PI * 1.05, Math.PI * 1.5); c.stroke();
  [-1, 1].forEach(k => shape(PAPER, () => { c.moveTo(k * 22, 30); c.quadraticCurveTo(k * 13, 26, k * 9, 30); c.quadraticCurveTo(k * 3, 36, k * 1, 35); c.quadraticCurveTo(k * 7, 41, k * 20, 39); }));
  c.restore();
  arcText(c, "ASK THE", 0, 0, 36.5, 50, -Math.PI / 2, 1.9, false);
  arcText(c, "ORACLE", 0, 0, 36.5, 50, Math.PI / 2, 1.75, true);
  c.fillStyle = PAPER; [-1, 1].forEach(k => { c.beginPath(); c.moveTo(k * 36.5, -4); c.lineTo(k * 39, 0); c.lineTo(k * 36.5, 4); c.lineTo(k * 34, 0); c.closePath(); c.fill(); });
  c.restore();
}
const RHYMES = {
  clear: [["Fair Sol doth shine with golden cheer,", "yet trust him not to warm thine ear."], ["No cloud doth trouble heaven's dome;", "hath man no cause to stay at home?"]],
  stars: [["The Moon doth keep her silver watch;", "go bar thy door and drop the latch."], ["The stars are out, the hearth burns low;", "to bed, good squire, to bed thou go."]],
  cloud: [["The sky hath donned a woollen hood,", "and sulketh, as a Monday would."], ["Lo, Sol hath fled behind the grey;", "he oweth us a brighter day."]],
  chill: [["The heavens frown, the air doth bite;", "don two good cloaks and lace them tight."], ["So grey the sky, so sharp the air,", "e'en knights now long for underwear."]],
  rain: [["The clouds do weep upon thy head;", "take oilskin, else go back to bed."], ["It raineth hard on lord and knave,", "and no man's boots shall it now save."]],
  snow: [["The snow doth fall on keep and lane;", "thy noble steed shall slip again."], ["White flakes descend on field and moat;", "forsake thy pride and wear a coat."]],
  storm: [["Hark! Thunder rolleth o'er the keep;", "no soul within these walls shall sleep."], ["The sky doth quarrel, loud and bright;", "wave not thy sword at it tonight."]],
  wind: [["The wind doth huff with all his might;", "hold fast thy hat and hose full tight."], ["A gale! A gale! The banners fly,", "and so doth yonder peasant's pie."]],
  fog: [["A murk hath swallowed road and tree;", "walk slow, lest thou a ditch shouldst see."], ["So thick the mist, so dim the way,", "yon dragon may be but a dray."]],
  none: [["The herald tarries on the road;", "his tidings soon shall be bestowed."]],
};
