// All art is drawn in code: glass dome, gardener-knight, plant beasts,
// card illustrations. No image files, everything renders from this file.
export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
export function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
}
function leaf(ctx, x, y, len, ang, color) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  ctx.fillStyle = color; ctx.beginPath();
  ctx.moveTo(0, 0); ctx.quadraticCurveTo(len * 0.5, -len * 0.32, len, 0);
  ctx.quadraticCurveTo(len * 0.5, len * 0.32, 0, 0); ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,0.25)"; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(len, 0); ctx.stroke();
  ctx.restore();
}
function vine(ctx, x, y, len, sway, color, leaves = 5) {
  ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + sway, y + len * 0.5, x + sway * 0.4, y + len); ctx.stroke();
  for (let i = 1; i <= leaves; i++) {
    const t = i / (leaves + 1);
    leaf(ctx, x + sway * Math.sin(t * Math.PI) * 0.8, y + len * t, 22, (i % 2 ? -0.5 : 2.6), color);
  }
}
const ZONE_SKY = [
  ["#bfe8d8", "#5fae8b", "#1d4a38"],
  ["#ffe3b3", "#e09a52", "#5a3418"],
  ["#cdd8ff", "#5a6bb8", "#1c2348"],
];
export function drawBackground(ctx, W, H, zone, time, dim = 0) {
  const sky = ZONE_SKY[zone] || ZONE_SKY[0];
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, sky[0]); g.addColorStop(0.55, sky[1]); g.addColorStop(1, sky[2]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // sun / moon glow behind the dome
  const sx = W * 0.72, sy = 118;
  const glow = ctx.createRadialGradient(sx, sy, 8, sx, sy, 260);
  glow.addColorStop(0, zone === 2 ? "rgba(230,238,255,0.95)" : "rgba(255,244,190,0.95)");
  glow.addColorStop(0.25, zone === 2 ? "rgba(170,190,255,0.35)" : "rgba(255,214,120,0.4)");
  glow.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
  ellipse(ctx, sx, sy, zone === 2 ? 34 : 44, zone === 2 ? 34 : 44, zone === 2 ? "#eef2ff" : "#fff3c4");
  // distant spire silhouettes
  ctx.fillStyle = "rgba(10,30,24,0.28)";
  for (const [x, w, h] of [[60, 90, 300], [210, 60, 210], [1020, 80, 270], [1150, 110, 340]]) {
    ctx.beginPath(); ctx.moveTo(x, 470); ctx.lineTo(x + w / 2, 470 - h); ctx.lineTo(x + w, 470); ctx.closePath(); ctx.fill();
    ellipse(ctx, x + w / 2, 470 - h + 26, w * 0.34, 30, "rgba(10,30,24,0.28)");
  }
  // glass dome arches
  ctx.strokeStyle = "rgba(240,255,248,0.5)"; ctx.lineWidth = 5;
  for (let i = -1; i <= 4; i++) {
    ctx.beginPath(); ctx.ellipse(W / 2, 560, 300 + i * 190, 520, 0, Math.PI, Math.PI * 2); ctx.stroke();
  }
  ctx.strokeStyle = "rgba(240,255,248,0.28)"; ctx.lineWidth = 3;
  for (const y of [90, 190, 300]) { ctx.beginPath(); ctx.moveTo(0, y); ctx.quadraticCurveTo(W / 2, y - 46, W, y); ctx.stroke(); }
  // light shafts
  ctx.fillStyle = "rgba(255,250,210,0.10)";
  for (const x of [300, 560, 830]) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 90, 0); ctx.lineTo(x + 230, 520); ctx.lineTo(x + 60, 520); ctx.closePath(); ctx.fill();
  }
  // terrace floor
  const fg = ctx.createLinearGradient(0, 424, 0, H);
  fg.addColorStop(0, zone === 2 ? "#2a3358" : "#3d6b4a"); fg.addColorStop(1, "#12241a");
  ctx.fillStyle = fg; ctx.fillRect(0, 424, W, H - 424);
  ctx.strokeStyle = "rgba(255,255,255,0.10)"; ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(i * 170 - 80, H); ctx.lineTo(430 + i * 55, 424); ctx.stroke(); }
  for (const y of [462, 516, 592]) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ellipse(ctx, W / 2, 466, 470, 36, "rgba(255,246,200,0.13)");
  // hanging vines + foreground plants
  const sway = Math.sin(time * 0.7) * 8;
  vine(ctx, 70, 0, 210, sway, "rgba(24,74,44,0.85)", 6);
  vine(ctx, 180, 0, 140, -sway, "rgba(30,92,54,0.8)", 4);
  vine(ctx, W - 80, 0, 240, -sway, "rgba(24,74,44,0.85)", 6);
  vine(ctx, W - 200, 0, 130, sway, "rgba(30,92,54,0.8)", 4);
  for (const [x, s] of [[36, 1], [120, 0.7], [W - 40, 1.1], [W - 130, 0.75]]) {
    for (let i = 0; i < 6; i++) leaf(ctx, x, H - 6, 74 * s, -Math.PI / 2 + (i - 2.5) * 0.42, i % 2 ? "#1e5a36" : "#2c7a48");
  }
  // drifting spores
  ctx.fillStyle = "rgba(255,252,220,0.55)";
  for (let i = 0; i < 42; i++) {
    const px = ((i * 173 + time * (9 + (i % 5) * 3)) % (W + 40)) - 20;
    const py = 60 + ((i * 97 + Math.sin(time + i) * 16) % 420);
    ctx.beginPath(); ctx.arc(px, py, 1.6 + (i % 3), 0, Math.PI * 2); ctx.fill();
  }
  if (dim > 0) { ctx.fillStyle = `rgba(6,14,10,${dim})`; ctx.fillRect(0, 0, W, H); }
}
export function drawHero(ctx, x, y, s, time, opts = {}) {
  const bob = Math.sin(time * 2.2) * 3;
  const lunge = opts.lunge || 0;
  ctx.save(); ctx.translate(x + lunge * 46, y + bob); ctx.scale(s, s);
  ellipse(ctx, 0, 6 - bob, 52, 12, "rgba(0,0,0,0.3)");
  // cloak
  const cg = ctx.createLinearGradient(0, -150, 0, 0);
  cg.addColorStop(0, "#2e7a52"); cg.addColorStop(1, "#143d29");
  ctx.fillStyle = cg; ctx.beginPath();
  ctx.moveTo(-14, -148); ctx.quadraticCurveTo(-58, -80, -46, 2);
  ctx.quadraticCurveTo(0, 12, 44, 2); ctx.quadraticCurveTo(50, -84, 16, -148);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#d9b45c"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-44, -2); ctx.quadraticCurveTo(0, 10, 42, -2); ctx.stroke();
  // tunic + belt
  ctx.fillStyle = "#e8dcc0"; ctx.beginPath();
  ctx.moveTo(-22, -132); ctx.lineTo(24, -132); ctx.lineTo(28, -40); ctx.lineTo(-24, -40); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#6b4a26"; ctx.fillRect(-21, -66, 46, 11);
  ctx.fillStyle = "#d9b45c"; ctx.fillRect(-5, -66, 12, 11);
  // head + hood
  ellipse(ctx, 2, -152, 21, 24, "#f0c8a0");
  ctx.fillStyle = "#2e7a52"; ctx.beginPath();
  ctx.moveTo(-26, -140); ctx.quadraticCurveTo(-24, -188, 4, -190);
  ctx.quadraticCurveTo(34, -186, 30, -138); ctx.quadraticCurveTo(16, -162, 2, -163);
  ctx.quadraticCurveTo(-14, -162, -26, -140); ctx.closePath(); ctx.fill();
  leaf(ctx, 24, -182, 26, -0.7, "#57b06a");
  ctx.fillStyle = "#26302a";
  ctx.beginPath(); ctx.arc(9, -152, 3.2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(-6, -152, 3.2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#9a6a4a"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(8, -140, 6, 0.15 * Math.PI, 0.75 * Math.PI); ctx.stroke();
  // scarf
  ctx.fillStyle = "#e0a83c"; rr(ctx, -16, -134, 38, 12, 6); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-14, -124); ctx.lineTo(-30 - Math.sin(time * 3) * 4, -88); ctx.lineTo(-8, -96); ctx.closePath(); ctx.fill();
  // pruning shears (right arm raised when attacking)
  const armAng = -0.5 - lunge * 1.1 + Math.sin(time * 2.2) * 0.05;
  ctx.save(); ctx.translate(20, -118); ctx.rotate(armAng);
  ctx.strokeStyle = "#e8dcc0"; ctx.lineWidth = 13; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(34, 16); ctx.stroke();
  ctx.translate(38, 18); ctx.rotate(-0.4 - lunge * 0.8);
  ctx.fillStyle = "#c8d2dc";
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(58, -10); ctx.lineTo(62, -2); ctx.lineTo(6, 6); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(0, 4); ctx.lineTo(52, 18); ctx.lineTo(56, 25); ctx.lineTo(4, 11); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#8a5a26"; ctx.beginPath(); ctx.arc(0, 4, 6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // lantern (left hand)
  ctx.save(); ctx.translate(-34, -96 + Math.sin(time * 2.2 + 1) * 3);
  ctx.strokeStyle = "#5a4632"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(8, -22); ctx.lineTo(0, -6); ctx.stroke();
  const lg = ctx.createRadialGradient(0, 8, 2, 0, 8, 42);
  lg.addColorStop(0, "rgba(255,214,110,0.85)"); lg.addColorStop(1, "rgba(255,214,110,0)");
  ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(0, 8, 42, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#3c3428"; rr(ctx, -11, -8, 22, 30, 5); ctx.fill();
  ctx.fillStyle = "#ffd66e"; rr(ctx, -7, -3, 14, 20, 4); ctx.fill();
  ctx.restore();
  // satchel of seeds
  ctx.fillStyle = "#8a5a34"; rr(ctx, -42, -58, 26, 24, 6); ctx.fill();
  ctx.fillStyle = "#a87444"; rr(ctx, -42, -58, 26, 9, 4); ctx.fill();
  ctx.restore();
}
function eye(ctx, x, y, r, color = "#ffe98a") {
  ellipse(ctx, x, y, r * 1.5, r * 1.5, "rgba(255,220,110,0.25)");
  ellipse(ctx, x, y, r, r, color);
  ellipse(ctx, x, y, r * 0.45, r * 0.45, "#1c1410");
}
export function drawEnemy(ctx, e, x, y, time) {
  const s = e.scale * (e.flash > 0 ? 1.04 : 1);
  const bob = Math.sin(time * 2 + x * 0.01) * 4;
  ctx.save(); ctx.translate(x - (e.lunge || 0) * 40, y + bob); ctx.scale(s, s);
  ellipse(ctx, 0, 8 - bob, 62, 13, "rgba(0,0,0,0.32)");
  const flash = e.flash > 0;
  const body = (c) => (flash ? "#ffffff" : c);
  if (e.kind === "snapmaw") {
    ctx.strokeStyle = body("#2c6b3e"); ctx.lineWidth = 17; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-16, -70, 2, -118); ctx.stroke();
    for (let i = 0; i < 5; i++) leaf(ctx, -6, -14 - i * 6, 58, Math.PI + (i - 2) * 0.4, body(i % 2 ? "#2c7a48" : "#3f9a5c"));
    const jaw = 0.34 + Math.sin(time * 3.2) * 0.13;
    for (const dir of [-1, 1]) {
      ctx.save(); ctx.translate(2, -128); ctx.rotate(dir * jaw);
      ctx.fillStyle = body(dir < 0 ? "#c94f6d" : "#e06a86");
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-58, dir * 30, -96, dir * 8);
      ctx.quadraticCurveTo(-52, dir * -8, 0, dir * -6); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#fff6e8";
      for (let i = 0; i < 6; i++) {
        const tx = -18 - i * 13;
        ctx.beginPath(); ctx.moveTo(tx, dir * 2); ctx.lineTo(tx - 5, dir * 15); ctx.lineTo(tx - 10, dir * 1); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }
    ellipse(ctx, 8, -132, 30, 24, body("#a83a58"));
    eye(ctx, 22, -146, 5); eye(ctx, 34, -136, 4);
    for (let i = 0; i < 7; i++) leaf(ctx, 26, -150, 30, -2.4 + i * 0.35, body("#3f9a5c"));
  } else if (e.kind === "thornback") {
    ellipse(ctx, 6, -62, 74, 46, body("#6b4a36"));
    ellipse(ctx, -58, -72, 34, 30, body("#7d5840"));
    ellipse(ctx, -88, -62, 17, 14, body("#a87a5c"));
    eye(ctx, -66, -86, 5, "#ffb35c");
    ctx.fillStyle = "#fff2dc";
    ctx.beginPath(); ctx.moveTo(-92, -50); ctx.quadraticCurveTo(-104, -72, -88, -84); ctx.quadraticCurveTo(-82, -66, -80, -52); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 26; i++) {
      const a = -2.7 + i * 0.11, bx = 6 + Math.cos(a) * 66, by = -66 + Math.sin(a) * 40;
      ctx.strokeStyle = body(i % 3 ? "#3f7a44" : "#c9a44c"); ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(a) * 30, by + Math.sin(a) * 30); ctx.stroke();
    }
    ctx.fillStyle = body("#54382a");
    for (const lx of [-44, 40]) { rr(ctx, lx - 9, -34, 18, 36, 7); ctx.fill(); }
    leaf(ctx, 62, -104, 34, -0.4, body("#57b06a"));
  } else if (e.kind === "moth") {
    const flap = Math.sin(time * 9) * 0.35;
    for (const dir of [-1, 1]) {
      ctx.save(); ctx.translate(0, -104); ctx.rotate(dir * (0.5 + flap)); ctx.scale(dir, 1);
      const wg = ctx.createLinearGradient(0, 0, 110, 0);
      wg.addColorStop(0, body("#b8a6e8")); wg.addColorStop(1, body("#e8dcff"));
      ctx.fillStyle = wg; ctx.beginPath();
      ctx.moveTo(0, 0); ctx.quadraticCurveTo(70, -64, 116, -30); ctx.quadraticCurveTo(84, 22, 8, 18); ctx.closePath(); ctx.fill();
      ellipse(ctx, 74, -26, 17, 13, body("#5a4a9a")); ellipse(ctx, 74, -26, 8, 6, body("#ffd166"));
      ctx.fillStyle = body("#cbbcf2"); ctx.beginPath();
      ctx.moveTo(4, 14); ctx.quadraticCurveTo(64, 8, 82, 52); ctx.quadraticCurveTo(36, 62, 6, 34); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    ellipse(ctx, 0, -88, 19, 46, body("#6a5aa8"));
    ellipse(ctx, 0, -132, 18, 17, body("#7d6cbc"));
    eye(ctx, -8, -136, 5, "#cfe8ff"); eye(ctx, 8, -136, 5, "#cfe8ff");
    ctx.strokeStyle = body("#4a3a7a"); ctx.lineWidth = 3;
    for (const dir of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(dir * 6, -146); ctx.quadraticCurveTo(dir * 30, -178, dir * 46, -170); ctx.stroke();
      ellipse(ctx, dir * 47, -170, 6, 6, body("#ffd166"));
    }
  } else if (e.kind === "golem") {
    ctx.fillStyle = body("#b0653f");
    rr(ctx, -52, -148, 104, 108, 26); ctx.fill();
    ctx.fillStyle = body("#c67a4e"); rr(ctx, -40, -196, 80, 58, 18); ctx.fill();
    ctx.fillStyle = body("#9a5232");
    rr(ctx, -86, -140, 34, 92, 15); ctx.fill(); rr(ctx, 52, -140, 34, 92, 15); ctx.fill();
    rr(ctx, -44, -46, 34, 48, 10); ctx.fill(); rr(ctx, 12, -46, 34, 48, 10); ctx.fill();
    ctx.strokeStyle = "rgba(70,36,18,0.55)"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-40, -120); ctx.lineTo(-8, -92); ctx.lineTo(-26, -58); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(38, -140); ctx.lineTo(16, -104); ctx.lineTo(34, -74); ctx.stroke();
    eye(ctx, -18, -170, 6, "#ffd166"); eye(ctx, 18, -170, 6, "#ffd166");
    ctx.fillStyle = "#4a2c18"; rr(ctx, -18, -146, 36, 7, 3); ctx.fill();
    for (let i = 0; i < 8; i++) leaf(ctx, -34 + i * 10, -196, 30, -Math.PI / 2 + (i - 3.5) * 0.3, body(i % 2 ? "#3f9a5c" : "#57b06a"));
    ellipse(ctx, 0, -96, 15, 19, body("#ffd166"));
    ellipse(ctx, 0, -96, 8, 11, body("#fff0b8"));
  } else if (e.kind === "wisp") {
    const wg = ctx.createRadialGradient(0, -92, 6, 0, -92, 72);
    wg.addColorStop(0, flash ? "#ffffff" : "rgba(190,255,170,0.95)");
    wg.addColorStop(0.5, "rgba(120,220,130,0.5)"); wg.addColorStop(1, "rgba(120,220,130,0)");
    ctx.fillStyle = wg; ctx.beginPath(); ctx.arc(0, -92, 72, 0, Math.PI * 2); ctx.fill();
    ellipse(ctx, 0, -96, 30, 36, body("#a8e88a"));
    eye(ctx, -11, -104, 5, "#eaffd8"); eye(ctx, 11, -104, 5, "#eaffd8");
    ctx.strokeStyle = "#2c5a24"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, -84, 9, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
    for (let i = 0; i < 6; i++) leaf(ctx, 0, -128, 34, -Math.PI / 2 + (i - 2.5) * 0.45, body("#57b06a"));
    ctx.strokeStyle = body("#7ec850"); ctx.lineWidth = 4; ctx.lineCap = "round";
    for (const dir of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(dir * 26, -86);
      ctx.quadraticCurveTo(dir * 52, -72 + Math.sin(time * 5 + dir) * 7, dir * 58, -48); ctx.stroke();
    }
  } else if (e.kind === "spider") {
    ctx.strokeStyle = body("#3c4a34"); ctx.lineWidth = 8; ctx.lineCap = "round";
    for (let i = 0; i < 4; i++) for (const dir of [-1, 1]) {
      const lift = Math.sin(time * 6 + i * 1.7 + dir) * 5;
      ctx.beginPath(); ctx.moveTo(dir * 26, -66 + i * 8);
      ctx.quadraticCurveTo(dir * 86, -96 + i * 16, dir * 104, -18 + i * 7 + lift); ctx.stroke();
    }
    ellipse(ctx, 16, -70, 52, 42, body("#54663f"));
    ellipse(ctx, -34, -76, 30, 28, body("#42522f"));
    eye(ctx, -48, -88, 5, "#ff8a7a"); eye(ctx, -34, -94, 6, "#ff8a7a"); eye(ctx, -22, -86, 4, "#ff8a7a");
    ctx.fillStyle = "#f2ecd8";
    for (const dx of [-52, -38]) { ctx.beginPath(); ctx.moveTo(dx, -58); ctx.lineTo(dx - 4, -38); ctx.lineTo(dx + 7, -56); ctx.closePath(); ctx.fill(); }
    for (let i = 0; i < 12; i++) leaf(ctx, 30, -104, 36, -2.6 + i * 0.22, body(i % 2 ? "#3f7a44" : "#57b06a"));
    ellipse(ctx, 30, -76, 13, 13, body("#e06a86")); ellipse(ctx, 30, -76, 6, 6, body("#ffd166"));
  } else if (e.kind === "knight") {
    ctx.fillStyle = body("#5a6a5e");
    ctx.beginPath(); ctx.moveTo(-34, -150); ctx.lineTo(36, -150); ctx.lineTo(46, 0); ctx.lineTo(-44, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = body("#76887a"); rr(ctx, -38, -152, 76, 74, 16); ctx.fill();
    ctx.strokeStyle = body("#c9a44c"); ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, -152); ctx.lineTo(0, -80); ctx.stroke();
    ellipse(ctx, 0, -176, 27, 30, body("#8a9a8e"));
    ctx.fillStyle = "#141c16"; rr(ctx, -20, -184, 40, 10, 5); ctx.fill();
    eye(ctx, -10, -179, 4, "#b6ff8a"); eye(ctx, 10, -179, 4, "#b6ff8a");
    for (let i = 0; i < 7; i++) leaf(ctx, 0, -202, 40, -Math.PI / 2 + (i - 3) * 0.34, body("#3f7a44"));
    ctx.save(); ctx.translate(-48, -128); ctx.rotate(0.5 + Math.sin(time * 2) * 0.06);
    ctx.fillStyle = body("#a8743c"); ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(52, 0); ctx.lineTo(46, 66); ctx.quadraticCurveTo(26, 92, 6, 66); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = body("#d9b45c"); ctx.lineWidth = 4; ctx.stroke();
    leaf(ctx, 26, 34, 26, -0.6, body("#57b06a"));
    ctx.restore();
    ctx.save(); ctx.translate(42, -132); ctx.rotate(-0.7 - (e.lunge || 0));
    ctx.fillStyle = "#d4dde6"; ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(96, -8); ctx.lineTo(104, 0); ctx.lineTo(8, 9); ctx.closePath(); ctx.fill();
    ctx.fillStyle = body("#8a5a26"); rr(ctx, -8, -4, 16, 14, 3); ctx.fill();
    ctx.restore();
  } else if (e.kind === "witch") {
    const wg = ctx.createLinearGradient(0, -170, 0, 0);
    wg.addColorStop(0, body("#7a3a72")); wg.addColorStop(1, body("#3c1c42"));
    ctx.fillStyle = wg; ctx.beginPath();
    ctx.moveTo(-16, -150); ctx.quadraticCurveTo(-62, -60, -50, 0);
    ctx.quadraticCurveTo(0, 12, 52, 0); ctx.quadraticCurveTo(58, -70, 18, -150); ctx.closePath(); ctx.fill();
    ellipse(ctx, 0, -162, 20, 23, body("#e8c39a"));
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI * 0.95 + i * 0.24;
      ellipse(ctx, Math.cos(a) * 34, -178 + Math.sin(a) * 26, 15, 19, body(i % 2 ? "#e06ab0" : "#f28ac4"));
    }
    ellipse(ctx, 0, -184, 13, 11, body("#ffd166"));
    eye(ctx, -8, -164, 4, "#e8b6ff"); eye(ctx, 9, -164, 4, "#e8b6ff");
    ctx.strokeStyle = "#7a3a4a"; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(1, -148, 7, 0.15 * Math.PI, 0.8 * Math.PI); ctx.stroke();
    ctx.save(); ctx.translate(-46, -118); ctx.rotate(-0.4);
    ctx.strokeStyle = body("#5a4632"); ctx.lineWidth = 7; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(0, 70); ctx.lineTo(0, -84); ctx.stroke();
    ellipse(ctx, 0, -100, 19, 23, body("#e06ab0")); ellipse(ctx, 0, -100, 9, 11, body("#ffd166"));
    ctx.restore();
    ellipse(ctx, 40, -104 + Math.sin(time * 3) * 5, 13, 13, "rgba(230,140,255,0.75)");
  } else if (e.kind === "horror") {
    ctx.strokeStyle = body("#2c5a34"); ctx.lineWidth = 22; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(24, -80, 0, -140); ctx.stroke();
    for (const dir of [-1, 1]) {
      ctx.strokeStyle = body("#35704a"); ctx.lineWidth = 15;
      ctx.beginPath(); ctx.moveTo(dir * 10, -84);
      ctx.quadraticCurveTo(dir * 96, -116 + Math.sin(time * 2.4 + dir) * 12, dir * 118, -52); ctx.stroke();
      ellipse(ctx, dir * 122, -48, 24, 19, body("#c94f6d"));
      ctx.fillStyle = "#fff6e8";
      for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(dir * (106 + i * 8), -58); ctx.lineTo(dir * (110 + i * 8), -42); ctx.lineTo(dir * (114 + i * 8), -58); ctx.closePath(); ctx.fill(); }
    }
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ellipse(ctx, Math.cos(a) * 62, -168 + Math.sin(a) * 52, 30, 20, body(i % 2 ? "#e06a86" : "#f28aa4"));
    }
    ellipse(ctx, 0, -168, 52, 46, body("#8a2c46"));
    eye(ctx, -20, -182, 8, "#ffe98a"); eye(ctx, 20, -182, 8, "#ffe98a"); eye(ctx, 0, -196, 6, "#ffe98a");
    ctx.fillStyle = "#fff6e8";
    for (let i = 0; i < 8; i++) { const tx = -36 + i * 10; ctx.beginPath(); ctx.moveTo(tx, -146); ctx.lineTo(tx + 5, -126); ctx.lineTo(tx + 10, -146); ctx.closePath(); ctx.fill(); }
  } else if (e.kind === "stag") {
    ellipse(ctx, 14, -96, 76, 44, body("#cfe4e2"));
    ellipse(ctx, -62, -142, 30, 26, body("#dcefe c".replace(" ", "")));
    ellipse(ctx, -92, -132, 16, 12, body("#a8c8c4"));
    eye(ctx, -72, -150, 5, "#bfe8ff");
    ctx.strokeStyle = body("#e8f4f2"); ctx.lineWidth = 6; ctx.lineCap = "round";
    for (const dir of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(-58 + dir * 8, -164);
      ctx.quadraticCurveTo(-52 + dir * 30, -226, -24 + dir * 52, -238); ctx.stroke();
      for (let i = 1; i <= 3; i++) {
        ctx.beginPath(); ctx.moveTo(-54 + dir * (10 + i * 11), -182 - i * 17);
        ctx.lineTo(-40 + dir * (22 + i * 13), -214 - i * 16); ctx.stroke();
      }
    }
    ctx.fillStyle = body("#b8d4d0");
    for (const lx of [-44, -16, 46, 70]) { rr(ctx, lx - 7, -66, 14, 68, 6); ctx.fill(); }
    for (let i = 0; i < 14; i++) leaf(ctx, 20, -132, 40, -2.8 + i * 0.2, body(i % 2 ? "#7ec8a8" : "#a8e0c0"));
    ellipse(ctx, 16, -100, 17, 17, body("#ffe98a")); ellipse(ctx, 16, -100, 9, 9, body("#fff8d8"));
  } else if (e.kind === "gardener") {
    // The First Gardener: a walking tree with a lantern heart.
    ctx.strokeStyle = body("#4a3626"); ctx.lineWidth = 30; ctx.lineCap = "round";
    for (const dir of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(dir * 22, -70); ctx.quadraticCurveTo(dir * 52, -34, dir * 64, 2); ctx.stroke();
      ctx.lineWidth = 13;
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(dir * 64, 0); ctx.lineTo(dir * (84 + i * 16), 4 - i * 3); ctx.stroke(); }
      ctx.lineWidth = 30;
    }
    const tg = ctx.createLinearGradient(0, -260, 0, -40);
    tg.addColorStop(0, body("#6b4f36")); tg.addColorStop(1, body("#42301f"));
    ctx.fillStyle = tg; ctx.beginPath();
    ctx.moveTo(-46, -56); ctx.quadraticCurveTo(-56, -190, -30, -252);
    ctx.quadraticCurveTo(0, -272, 32, -252); ctx.quadraticCurveTo(58, -186, 46, -56);
    ctx.quadraticCurveTo(0, -38, -46, -56); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(30,20,12,0.6)"; ctx.lineWidth = 4;
    for (const dx of [-26, -8, 12, 30]) { ctx.beginPath(); ctx.moveTo(dx, -240); ctx.quadraticCurveTo(dx + 8, -160, dx - 4, -70); ctx.stroke(); }
    for (const dir of [-1, 1]) {
      ctx.strokeStyle = body("#543e2a"); ctx.lineWidth = 20;
      ctx.beginPath(); ctx.moveTo(dir * 40, -216);
      ctx.quadraticCurveTo(dir * 118, -196 + Math.sin(time * 1.8 + dir) * 10, dir * 140, -118); ctx.stroke();
      ctx.lineWidth = 9;
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(dir * 140, -118); ctx.lineTo(dir * (156 + i * 9), -84 + i * 12); ctx.stroke(); }
      for (let i = 0; i < 6; i++) leaf(ctx, dir * 96, -204, 42, dir > 0 ? -0.5 + i * 0.24 : Math.PI + 0.5 - i * 0.24, body(i % 2 ? "#3f7a44" : "#57b06a"));
    }
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI * 2;
      leaf(ctx, Math.cos(a) * 62, -282 + Math.sin(a) * 40, 62, a, body(i % 3 ? "#2c6b3e" : "#e06a86"));
    }
    ellipse(ctx, 0, -282, 58, 44, body("#35704a"));
    eye(ctx, -22, -238, 8, "#ffd166"); eye(ctx, 22, -238, 8, "#ffd166");
    ctx.strokeStyle = "#2c1e12"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-16, -206); ctx.quadraticCurveTo(0, -196, 16, -206); ctx.stroke();
    const hg = ctx.createRadialGradient(0, -150, 4, 0, -150, 58);
    hg.addColorStop(0, "rgba(255,220,130,0.95)"); hg.addColorStop(1, "rgba(255,220,130,0)");
    ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(0, -150, 58, 0, Math.PI * 2); ctx.fill();
    ellipse(ctx, 0, -150, 17, 22, body("#ffd66e"));
    for (let i = 0; i < 8; i++) ellipse(ctx, -70 + i * 20, -300 + (i % 3) * 16, 7, 7, body("#f28aa4"));
  }
  ctx.restore();
}
// Small painted illustration inside a card's art window.
export function drawCardArt(ctx, art, x, y, w, h, archColor) {
  ctx.save(); rr(ctx, x, y, w, h, 8); ctx.clip();
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, "#dff2e2"); g.addColorStop(1, archColor);
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  ellipse(ctx, x + w * 0.78, y + h * 0.26, 17, 17, "rgba(255,243,196,0.95)");
  ctx.fillStyle = "rgba(20,50,34,0.35)";
  ctx.beginPath(); ctx.moveTo(x, y + h); ctx.quadraticCurveTo(x + w * 0.4, y + h * 0.55, x + w, y + h); ctx.closePath(); ctx.fill();
  const cx = x + w / 2, cy = y + h / 2 + 4;
  ctx.lineCap = "round";
  const stem = (color = "#2c6b3e") => {
    ctx.strokeStyle = color; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(cx, y + h - 4); ctx.quadraticCurveTo(cx - 8, cy + 14, cx, cy); ctx.stroke();
  };
  if (["sprout", "leaf", "vine", "seeds", "compost", "rain"].includes(art)) {
    stem(); leaf(ctx, cx, cy + 6, 40, -2.6, "#3f9a5c"); leaf(ctx, cx, cy + 2, 44, -0.5, "#57b06a");
    leaf(ctx, cx, cy - 8, 34, -1.5, "#7ec850");
    if (art === "rain") { ctx.strokeStyle = "#6fb7d6"; ctx.lineWidth = 3;
      for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.moveTo(x + 14 + i * 16, y + 8); ctx.lineTo(x + 8 + i * 16, y + 30); ctx.stroke(); } }
    if (art === "seeds") for (let i = 0; i < 8; i++) ellipse(ctx, cx - 42 + i * 12, cy - 26 + (i % 3) * 12, 5, 7, "#e8d9a8");
  } else if (["shears", "lash", "riposte", "graft", "fang", "deadhead", "shard"].includes(art)) {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.5);
    ctx.fillStyle = "#e6edf2";
    ctx.beginPath(); ctx.moveTo(-46, 8); ctx.lineTo(48, -16); ctx.lineTo(54, -6); ctx.lineTo(-38, 16); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-44, 20); ctx.lineTo(40, 26); ctx.lineTo(44, 36); ctx.lineTo(-36, 30); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#8a5a26"; ctx.beginPath(); ctx.arc(-42, 18, 9, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    leaf(ctx, cx - 34, cy + 26, 36, -2.8, "#3f9a5c"); leaf(ctx, cx + 20, cy + 30, 32, -0.3, "#57b06a");
    if (art === "fang" || art === "deadhead") ellipse(ctx, cx + 34, cy - 26, 9, 13, "#b6e34d");
  } else if (["hedge", "bramble", "thicket", "bark", "roots", "oldroot", "crown"].includes(art)) {
    for (let i = 0; i < 16; i++) leaf(ctx, cx - 48 + (i % 6) * 19, cy + 26 - Math.floor(i / 6) * 24, 42, -2.9 + (i % 5) * 0.5, i % 2 ? "#2c7a48" : "#43a05e");
    ctx.strokeStyle = "#d9c98a"; ctx.lineWidth = 3;
    for (let i = 0; i < 9; i++) { const tx = cx - 44 + i * 11; ctx.beginPath(); ctx.moveTo(tx, cy + 18); ctx.lineTo(tx + 5, cy - 4); ctx.stroke(); }
    if (art === "crown") { ctx.fillStyle = "#f2b63c"; ctx.beginPath();
      ctx.moveTo(cx - 26, cy - 30); ctx.lineTo(cx - 26, cy - 50); ctx.lineTo(cx - 9, cy - 36); ctx.lineTo(cx, cy - 56);
      ctx.lineTo(cx + 10, cy - 36); ctx.lineTo(cx + 26, cy - 50); ctx.lineTo(cx + 26, cy - 30); ctx.closePath(); ctx.fill(); }
  } else if (["petals", "pollen", "heartbloom", "catalyst", "plague", "spores"].includes(art)) {
    stem();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ellipse(ctx, cx + Math.cos(a) * 30, cy - 12 + Math.sin(a) * 24, 19, 13,
        art === "plague" || art === "spores" ? "#9ac84d" : i % 2 ? "#f28ac4" : "#e06ab0");
    }
    ellipse(ctx, cx, cy - 12, 16, 14, "#ffd166");
    for (let i = 0; i < 10; i++) ellipse(ctx, cx - 50 + i * 11, cy - 42 + (i % 4) * 9, 3, 3, "rgba(255,240,180,0.9)");
  } else if (["dart", "wither"].includes(art)) {
    stem("#4a6216");
    for (let i = 0; i < 5; i++) ellipse(ctx, cx - 24 + i * 13, cy - 18 + (i % 2) * 16, 11, 14, i % 2 ? "#6a4a9a" : "#4a346e");
    leaf(ctx, cx, cy + 16, 40, -2.7, "#5a7a34"); leaf(ctx, cx, cy + 16, 40, -0.4, "#6f9440");
    ellipse(ctx, cx + 40, cy - 34, 7, 10, "#b6e34d");
  } else { // sun family
    const sg = ctx.createRadialGradient(cx, cy - 8, 4, cx, cy - 8, 62);
    sg.addColorStop(0, "rgba(255,240,180,1)"); sg.addColorStop(0.45, "rgba(255,201,77,0.85)"); sg.addColorStop(1, "rgba(255,201,77,0)");
    ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(cx, cy - 8, 62, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#f2a83c"; ctx.lineWidth = 5;
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * 30, cy - 8 + Math.sin(a) * 30);
      ctx.lineTo(cx + Math.cos(a) * 48, cy - 8 + Math.sin(a) * 48); ctx.stroke();
    }
    ellipse(ctx, cx, cy - 8, 25, 25, "#ffe9a8");
    if (art === "sunblade" || art === "zenith" || art === "ember" || art === "flare") {
      ctx.save(); ctx.translate(cx, cy + 6); ctx.rotate(0.7);
      ctx.fillStyle = "#fff6e0"; ctx.beginPath();
      ctx.moveTo(-4, -52); ctx.lineTo(5, -52); ctx.lineTo(3, 30); ctx.lineTo(-3, 30); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#8a5a26"; rr(ctx, -14, 28, 28, 7, 3); ctx.fill();
      ctx.restore();
    }
    leaf(ctx, cx - 46, cy + 34, 38, -2.7, "#3f9a5c"); leaf(ctx, cx + 16, cy + 36, 38, -0.35, "#57b06a");
  }
  ctx.restore();
  ctx.strokeStyle = "rgba(20,34,24,0.55)"; ctx.lineWidth = 2; rr(ctx, x, y, w, h, 8); ctx.stroke();
}
