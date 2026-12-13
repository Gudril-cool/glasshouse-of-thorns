// Rendering: HUD, cards, combat scene, intents, piles, mini-map rail.
// Every clickable thing registers a hitbox in G.hits for main.js input.
import { rr, ellipse, drawBackground, drawHero, drawEnemy, drawCardArt } from "./art.js";
import { ARCH, RARITY, cardDef, cardText, cardName } from "./cards.js";
import { RELICS, POTIONS } from "./relics.js";
import { NODE_META, zoneForFloor } from "./map.js";
import { intentLabel } from "./enemies.js";
import { cardCost, canPlay } from "./combat.js";

export const W = 1280, H = 720;
export function text(ctx, str, x, y, size = 16, color = "#f4efe2", align = "left", weight = 600) {
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align; ctx.textBaseline = "middle";
  ctx.fillStyle = "rgba(8,16,12,0.55)";
  ctx.fillText(str, x + 1.5, y + 1.5);
  ctx.fillStyle = color; ctx.fillText(str, x, y);
}
export function wrapText(ctx, str, x, y, maxW, lineH, size, color, align = "center", weight = 600) {
  ctx.font = `${weight} ${size}px Georgia, serif`;
  const words = str.split(" ");
  const lines = []; let line = "";
  for (const w of words) {
    const test = line ? line + " " + w : w;
    if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; }
    else line = test;
  }
  if (line) lines.push(line);
  lines.forEach((l, i) => text(ctx, l, x, y + i * lineH, size, color, align, weight));
  return lines.length;
}
export function panel(ctx, x, y, w, h, fill = "rgba(14,28,20,0.88)", stroke = "rgba(217,180,92,0.65)") {
  ctx.fillStyle = "rgba(0,0,0,0.35)"; rr(ctx, x + 4, y + 6, w, h, 16); ctx.fill();
  ctx.fillStyle = fill; rr(ctx, x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = stroke; ctx.lineWidth = 2; rr(ctx, x, y, w, h, 16); ctx.stroke();
}
export function button(G, ctx, x, y, w, h, label, action, opts = {}) {
  const hover = G.mouse.x >= x && G.mouse.x <= x + w && G.mouse.y >= y && G.mouse.y <= y + h;
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  if (opts.disabled) { grad.addColorStop(0, "#5a665e"); grad.addColorStop(1, "#3c463f"); }
  else if (opts.primary) { grad.addColorStop(0, hover ? "#f2c14e" : "#e0a83c"); grad.addColorStop(1, hover ? "#c98a26" : "#a8741e"); }
  else { grad.addColorStop(0, hover ? "#3d6b4a" : "#2c5238"); grad.addColorStop(1, hover ? "#2c5238" : "#1d3a28"); }
  ctx.fillStyle = grad; rr(ctx, x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = opts.primary ? "#ffe9a8" : "rgba(217,180,92,0.8)"; ctx.lineWidth = 2;
  rr(ctx, x, y, w, h, 12); ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, opts.size || 19, opts.primary ? "#2c1e08" : "#f4efe2", "center", 800);
  if (!opts.disabled) G.hits.push({ x, y, w, h, action, data: opts.data });
  return hover;
}
export function drawCard(G, ctx, inst, x, y, w, h, opts = {}) {
  const def = cardDef(inst);
  const arch = ARCH[def.arch], rar = RARITY[def.rarity];
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate(opts.rot || 0);
  ctx.translate(-w / 2, -h / 2);
  if (opts.lift) ctx.translate(0, -opts.lift);
  const scale = opts.scale || 1;
  if (scale !== 1) { ctx.translate(w / 2, h / 2); ctx.scale(scale, scale); ctx.translate(-w / 2, -h / 2); }
  ctx.fillStyle = "rgba(0,0,0,0.45)"; rr(ctx, 4, 7, w, h, 14); ctx.fill();
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, "#fdf6e0"); bg.addColorStop(0.55, "#f0e2c0"); bg.addColorStop(1, "#dcc794");
  ctx.fillStyle = bg; rr(ctx, 0, 0, w, h, 14); ctx.fill();
  ctx.strokeStyle = opts.glow ? "#ffe98a" : rar.frame;
  ctx.lineWidth = opts.glow ? 5 : 3.5; rr(ctx, 0, 0, w, h, 14); ctx.stroke();
  ctx.strokeStyle = arch.dark; ctx.lineWidth = 2; rr(ctx, 6, 6, w - 12, h - 12, 10); ctx.stroke();
  // name banner
  ctx.fillStyle = arch.dark; rr(ctx, 8, 8, w - 16, 30, 8); ctx.fill();
  const nm = cardName(inst); const nfs = nm.length > 14 ? 12.5 : nm.length > 11 ? 14 : (w > 160 ? 17 : 15.5);
  text(ctx, nm, w / 2 + 13, 24, nfs, "#fff8e6", "center", 800);
  // cost orb
  const cost = opts.cost !== undefined ? opts.cost : def.cost;
  const og = ctx.createRadialGradient(16, 14, 2, 20, 20, 22);
  og.addColorStop(0, "#fff3c4"); og.addColorStop(0.6, "#f2b63c"); og.addColorStop(1, "#b87a1e");
  ctx.fillStyle = og; ctx.beginPath(); ctx.arc(20, 20, 19, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#7a5210"; ctx.lineWidth = 2.5; ctx.stroke();
  text(ctx, String(cost), 20, 21, 22, "#3c2808", "center", 900);
  // art window
  drawCardArt(ctx, def.art, 12, 44, w - 24, h * 0.38, arch.color);
  // type ribbon
  ctx.fillStyle = arch.color; rr(ctx, w / 2 - 52, 44 + h * 0.38 - 11, 104, 22, 11); ctx.fill();
  ctx.strokeStyle = arch.dark; ctx.lineWidth = 1.5; ctx.stroke();
  text(ctx, `${arch.name} ${def.type[0].toUpperCase() + def.type.slice(1)}`, w / 2, 44 + h * 0.38 + 1, 13, "#1c2a1c", "center", 800);
  // rules text
  wrapText(ctx, cardText(inst), w / 2, 44 + h * 0.38 + 30, w - 26, 19, w > 160 ? 15.5 : 14.5, "#2c2416", "center", 700);
  // rarity gem
  ctx.fillStyle = rar.frame;
  ctx.save(); ctx.translate(w / 2, h - 14); ctx.rotate(Math.PI / 4); ctx.fillRect(-6, -6, 12, 12); ctx.restore();
  if (opts.dim) { ctx.fillStyle = "rgba(20,26,20,0.45)"; rr(ctx, 0, 0, w, h, 14); ctx.fill(); }
  ctx.restore();
}
export function drawTopBar(G, ctx) {
  ctx.fillStyle = "rgba(10,22,16,0.92)"; ctx.fillRect(0, 0, W, 52);
  ctx.strokeStyle = "rgba(217,180,92,0.7)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 52); ctx.lineTo(W, 52); ctx.stroke();
  text(ctx, "✿ GLASSHOUSE OF THORNS", 18, 27, 19, "#ffe9a8", "left", 900);
  // HP
  text(ctx, "♥", 318, 27, 24, "#ff6a7a", "center", 900);
  ctx.fillStyle = "rgba(255,255,255,0.16)"; rr(ctx, 336, 16, 150, 22, 11); ctx.fill();
  const hpFrac = Math.max(0, G.hp / G.maxhp);
  ctx.fillStyle = hpFrac > 0.35 ? "#e04a5a" : "#ff8a3c"; rr(ctx, 336, 16, 150 * hpFrac, 22, 11); ctx.fill();
  text(ctx, `${Math.max(0, G.hp)} / ${G.maxhp}`, 411, 28, 16, "#ffffff", "center", 800);
  text(ctx, `◉ ${G.gold}`, 528, 27, 19, "#ffd166", "left", 800);
  text(ctx, `Floor ${G.floor} / 15 · ${zoneForFloor(G.floor).name.split("·")[1].trim().replace(/^The /, "")}`, 606, 27, 16, "#cfe8d8", "left", 700);
  // relics
  G.relics.forEach((id, i) => {
    const x = 916 + i * 40;
    ctx.fillStyle = "rgba(255,233,168,0.14)"; ctx.beginPath(); ctx.arc(x, 26, 17, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(217,180,92,0.8)"; ctx.lineWidth = 1.5; ctx.stroke();
    text(ctx, RELICS[id].icon, x, 27, 17, "#ffe9a8", "center", 800);
    G.hits.push({ x: x - 18, y: 8, w: 36, h: 36, action: "relicTip", data: id, hoverOnly: true });
  });
  // deck button + mute
  button(G, ctx, 1128, 9, 92, 34, `Deck ${G.deck.length}`, "deckView", { size: 15 });
  button(G, ctx, 1230, 9, 38, 34, G.muted ? "✕♪" : "♪", "mute", { size: 15 });
}
export function drawMiniMap(G, ctx) {
  const x = 16, y0 = 76, rowH = 27;
  panel(ctx, x - 6, y0 - 26, 74, 15 * rowH + 40, "rgba(10,24,17,0.78)");
  text(ctx, "SPIRE", x + 31, y0 - 12, 12, "#ffe9a8", "center", 900);
  G.map.forEach((row, r) => {
    const y = y0 + (14 - r) * rowH + 12;
    row.forEach((node) => {
      const nx = x + 8 + node.col * 15;
      const isCur = G.pos && G.pos.row === r && G.pos.idx === row.indexOf(node);
      const meta = NODE_META[node.type];
      if (node.visited) { ctx.strokeStyle = "rgba(255,233,168,0.85)"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(nx, y, 8, 0, Math.PI * 2); ctx.stroke(); }
      ctx.fillStyle = isCur ? "#ffe98a" : node.visited ? meta.color : "rgba(220,230,220,0.4)";
      ctx.beginPath(); ctx.arc(nx, y, isCur ? 7 : 5, 0, Math.PI * 2); ctx.fill();
      if (node.type === "boss" || node.type === "elite") text(ctx, meta.icon, nx, y + 1, 11, "#1c1410", "center", 900);
    });
  });
  text(ctx, `▲ ${G.floor}`, x + 31, y0 + 15 * rowH + 4, 12, "#cfe8d8", "center", 800);
}
function statusPips(ctx, items, x, y) {
  let cx = x;
  for (const [icon, val, color] of items) {
    if (!val) continue;
    const label = `${icon} ${val}`;
    ctx.font = "800 14px Georgia, serif";
    const w = ctx.measureText(label).width + 16;
    ctx.fillStyle = "rgba(10,20,14,0.85)"; rr(ctx, cx, y, w, 24, 12); ctx.fill();
    ctx.strokeStyle = color; ctx.lineWidth = 1.5; rr(ctx, cx, y, w, 24, 12); ctx.stroke();
    text(ctx, label, cx + w / 2, y + 13, 14, color, "center", 800);
    cx += w + 6;
  }
  return cx;
}
export function drawIntent(ctx, e, time) {
  const intent = e.intent;
  if (!intent || e.dead) return;
  const bob = Math.sin(time * 3 + e.x) * 3;
  const dy = { gardener: 338, horror: 288, stag: 302, golem: 248, knight: 258, witch: 248, moth: 218 }[e.kind] || 218 * e.scale;
  const x = e.x, y = e.y - dy + bob;
  const icons = { attack: "⚔", block: "🛡", buff: "⬆", debuff: "☠", summon: "✦" };
  const colors = { attack: "#ff5c4d", block: "#6fb7d6", buff: "#ffb35c", debuff: "#c9a6ff", summon: "#8fe3a8" };
  const label = `${icons[intent.type]} ${intentLabel(intent)}`;
  ctx.font = "900 24px Georgia, serif";
  const w = ctx.measureText(label).width + 30;
  ctx.fillStyle = "rgba(16,10,8,0.9)"; rr(ctx, x - w / 2, y - 22, w, 44, 22); ctx.fill();
  ctx.strokeStyle = colors[intent.type]; ctx.lineWidth = 3; rr(ctx, x - w / 2, y - 22, w, 44, 22); ctx.stroke();
  ctx.fillStyle = "rgba(16,10,8,0.9)";
  ctx.beginPath(); ctx.moveTo(x - 9, y + 20); ctx.lineTo(x + 9, y + 20); ctx.lineTo(x, y + 34); ctx.closePath(); ctx.fill();
  text(ctx, label, x, y + 1, 24, colors[intent.type], "center", 900);
}
export function drawCombat(G, ctx) {
  const c = G.combat;
  const zone = Math.min(2, Math.floor((G.floor - 1) / 5));
  drawBackground(ctx, W, H, zone, G.time);
  drawTopBar(G, ctx);
  drawMiniMap(G, ctx);
  // hero
  drawHero(ctx, 330, 426, 1.12, G.time, { lunge: G.heroLunge });
  if (c.block > 0) {
    ctx.strokeStyle = "rgba(140,220,255,0.75)"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(330, 338, 86, 112, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "rgba(140,220,255,0.3)"; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.ellipse(330, 338, 86, 112, 0, 0, Math.PI * 2); ctx.stroke();
  }
  text(ctx, "The Pruner", 330, 448, 17, "#ffe9a8", "center", 800);
  statusPips(ctx, [
    ["🛡", c.block, "#8fd8ff"], ["⚔Str", c.str, "#ffb35c"],
    ["🌵", c.thorns, "#8fe3a8"], ["✚Regen", c.regen, "#8fe3a8"],
    ["Weak", c.playerWeak || 0, "#c9a6ff"], ["Vuln", c.playerVuln || 0, "#ff8a9a"],
  ], 238, 460);
  const powerNames = Object.entries(c.powers).filter(([, v]) => v > 0)
    .map(([k, v]) => `${k === "ironbark" ? "🌳 Ironbark" : k === "overgrow" ? "🌿 Overgrow" : k === "bloomheart" ? "🌸 Bloomheart" : "🍄 Plague"} ${v}`);
  if (powerNames.length) text(ctx, powerNames.join("   "), 330, 496, 15, "#bfe8c8", "center", 800);
  // enemies
  for (const e of c.enemies) {
    if (e.dead) continue;
    const isTarget = c.enemies[c.target] === e;
    if (isTarget && !c.busy) {
      ctx.strokeStyle = `rgba(255,233,138,${0.65 + Math.sin(G.time * 5) * 0.3})`;
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.ellipse(e.x, e.y - 86 * e.scale, 96 * e.scale, 116 * e.scale, 0, 0, Math.PI * 2); ctx.stroke();
      if (c.enemies.filter((x) => !x.dead).length > 1) text(ctx, "▼ TARGET", e.x, e.y - ({ gardener: 338, horror: 288, stag: 302, golem: 248, knight: 258, witch: 248, moth: 218 }[e.kind] || 218 * e.scale) - 40, 14, "#ffe98a", "center", 900);
    }
    drawEnemy(ctx, e, e.x, e.y, G.time);
    drawIntent(ctx, e, G.time);
    // name + hp bar
    const bw = Math.max(150, 170 * e.scale);
    text(ctx, e.name + (e.elite ? "  ☠ ELITE" : e.boss ? "  ♛ BOSS" : ""), e.x, e.y + 26, 17, e.elite || e.boss ? "#ffb35c" : "#f4efe2", "center", 800);
    ctx.fillStyle = "rgba(10,16,12,0.85)"; rr(ctx, e.x - bw / 2, e.y + 38, bw, 20, 10); ctx.fill();
    ctx.fillStyle = e.hp / e.maxhp > 0.35 ? "#d63c4a" : "#ff7a3c";
    rr(ctx, e.x - bw / 2 + 2, e.y + 40, (bw - 4) * Math.max(0, e.hp / e.maxhp), 16, 8); ctx.fill();
    text(ctx, `${Math.max(0, e.hp)} / ${e.maxhp}`, e.x, e.y + 49, 14, "#ffffff", "center", 800);
    if (e.block > 0) {
      ctx.fillStyle = "#2c5a7a"; ctx.beginPath(); ctx.arc(e.x - bw / 2 - 4, e.y + 48, 16, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#8fd8ff"; ctx.lineWidth = 2; ctx.stroke();
      text(ctx, String(e.block), e.x - bw / 2 - 4, e.y + 49, 15, "#dff4ff", "center", 900);
    }
    const pipsW = statusPips(ctx, [
      ["☠Venom", e.venom, "#b6e34d"], ["Vuln", e.vuln, "#ff8a9a"],
      ["Weak", e.weak, "#c9a6ff"], ["⚔Str", e.str, "#ffb35c"],
    ], e.x - bw / 2, e.y + 64);
    void pipsW;
    G.hits.push({ x: e.x - 100 * e.scale, y: e.y - 230 * e.scale, w: 200 * e.scale, h: 240 * e.scale,
      action: "target", data: c.enemies.indexOf(e) });
  }
  // combat log
  panel(ctx, 104, 66, 372, 74, "rgba(10,24,17,0.72)", "rgba(217,180,92,0.35)");
  c.log.forEach((line, i) => text(ctx, line, 118, 86 + i * 22, 14.5, i === 0 ? "#ffe9a8" : "rgba(230,240,230,0.75)", "left", 700));
  text(ctx, `Turn ${c.turn}`, 1096, 80, 20, "#ffe9a8", "right", 900);
  // potions
  G.potions.forEach((id, i) => {
    const x = 1128 + i * 48, y = 126;
    ctx.fillStyle = "rgba(10,24,17,0.85)"; ctx.beginPath(); ctx.arc(x, y, 21, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = POTIONS[id].color; ctx.lineWidth = 2.5; ctx.stroke();
    text(ctx, POTIONS[id].icon, x, y + 1, 19, POTIONS[id].color, "center", 900);
    G.hits.push({ x: x - 22, y: y - 22, w: 44, h: 44, action: "potion", data: i });
  });
  if (G.potions.length) text(ctx, "potions — click to drink", 1216, 160, 12, "rgba(230,240,230,0.8)", "right", 700);
  drawHandAndPiles(G, ctx);
  drawFx(G, ctx);
}
function drawHandAndPiles(G, ctx) {
  const c = G.combat;
  // energy orbs
  const ex = 126, ey = 632;
  for (let i = 0; i < Math.max(c.maxEnergy, c.energy); i++) {
    const x = ex + i * 44;
    const on = i < c.energy;
    const g = ctx.createRadialGradient(x - 6, ey - 8, 3, x, ey, 24);
    g.addColorStop(0, on ? "#fff3c4" : "#6a7268"); g.addColorStop(0.6, on ? "#f2b63c" : "#454e46"); g.addColorStop(1, on ? "#b87a1e" : "#2c332e");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, ey, 21, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = on ? "#ffe9a8" : "rgba(255,255,255,0.25)"; ctx.lineWidth = 2.5; ctx.stroke();
    if (on) text(ctx, "✦", x, ey + 1, 18, "#7a5210", "center", 900);
  }
  text(ctx, `ENERGY ${c.energy}/${c.maxEnergy}`, ex + 44, ey + 40, 15, "#ffe9a8", "center", 900);
  // draw pile
  pileIcon(G, ctx, 244, 600, c.drawPile.length, "DRAW", "#3d6b8a", "drawPile");
  // discard + exhaust
  pileIcon(G, ctx, 1018, 600, c.discard.length, "DISCARD", "#6b5a3d", "discardPile");
  pileIcon(G, ctx, 1106, 600, c.exhaust.length, "EXHAUST", "#5a3d5e", "exhaustPile");
  // end turn
  button(G, ctx, 1096, 486, 150, 58, c.busy ? "ENEMY TURN…" : "END TURN ⏎", "endTurn",
    { primary: !c.busy, disabled: c.busy, size: 19 });
  text(ctx, "click a card to play · 1-9 keys · E ends turn", 1171, 562, 12.5, "rgba(240,246,240,0.85)", "center", 700);
  // hand fan
  const n = c.hand.length;
  const cw = 144, ch = 202;
  const spread = Math.min(131, 680 / Math.max(1, n));
  const startX = 648 - ((n - 1) * spread) / 2 - cw / 2;
  let hoverIdx = -1;
  c.hand.forEach((inst, i) => {
    const x = startX + i * spread, y = 504 + Math.abs(i - (n - 1) / 2) * 6;
    if (G.mouse.x >= x && G.mouse.x <= x + cw && G.mouse.y >= y - 30 && G.mouse.y <= y + ch) hoverIdx = i;
  });
  c.hand.forEach((inst, i) => {
    if (i === hoverIdx) return;
    const x = startX + i * spread, y = 504 + Math.abs(i - (n - 1) / 2) * 6;
    const rot = (i - (n - 1) / 2) * 0.045;
    drawCard(G, ctx, inst, x, y, cw, ch, { rot, cost: cardCost(G, inst), dim: !canPlay(G, inst) });
    G.hits.push({ x, y, w: cw, h: ch, action: "playCard", data: i });
    text(ctx, String(i + 1), x + cw - 14, y + 18, 14, "rgba(60,44,20,0.8)", "center", 900);
  });
  if (hoverIdx >= 0) {
    const inst = c.hand[hoverIdx];
    const x = startX + hoverIdx * spread, y = 504 + Math.abs(hoverIdx - (n - 1) / 2) * 6;
    drawCard(G, ctx, inst, x - 16, y - 64, cw + 32, ch + 46,
      { cost: cardCost(G, inst), glow: canPlay(G, inst), dim: !canPlay(G, inst) });
    G.hits.push({ x: x - 16, y: y - 64, w: cw + 32, h: ch + 46, action: "playCard", data: hoverIdx });
  }
}
function pileIcon(G, ctx, x, y, count, label, color, action) {
  ctx.fillStyle = "rgba(0,0,0,0.4)"; rr(ctx, x + 3, y + 5, 72, 96, 10); ctx.fill();
  const g = ctx.createLinearGradient(x, y, x, y + 96);
  g.addColorStop(0, color); g.addColorStop(1, "#16241c");
  ctx.fillStyle = g; rr(ctx, x, y, 72, 96, 10); ctx.fill();
  ctx.strokeStyle = "rgba(255,233,168,0.75)"; ctx.lineWidth = 2; rr(ctx, x, y, 72, 96, 10); ctx.stroke();
  text(ctx, "✿", x + 36, y + 30, 30, "rgba(255,233,168,0.9)", "center", 900);
  text(ctx, String(count), x + 36, y + 62, 24, "#ffffff", "center", 900);
  text(ctx, label, x + 36, y + 84, 11, "#ffe9a8", "center", 900);
  G.hits.push({ x, y, w: 72, h: 96, action });
}
export function drawFx(G, ctx) {
  for (const p of G.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const s of G.slashes) {
    ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.ang);
    ctx.globalAlpha = Math.max(0, s.life / 0.28);
    ctx.strokeStyle = s.color; ctx.lineWidth = 7; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-70, 26); ctx.quadraticCurveTo(0, -34, 78, -30); ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,0.9)"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-70, 26); ctx.quadraticCurveTo(0, -34, 78, -30); ctx.stroke();
    ctx.restore();
  }
  ctx.globalAlpha = 1;
  for (const f of G.floaters) {
    const a = Math.max(0, Math.min(1, f.life / 0.5));
    ctx.globalAlpha = a;
    text(ctx, f.text, f.x, f.y, f.size, f.color, "center", 900);
  }
  ctx.globalAlpha = 1;
  if (G.shake > 0) { /* shake applied in main via transform */ }
}
export function drawTooltip(G, ctx) {
  if (!G.tooltip) return;
  const { title, body } = G.tooltip;
  const w = 300, x = Math.min(W - w - 16, Math.max(16, G.mouse.x - w / 2)), y = 62;
  panel(ctx, x, y, w, 86);
  text(ctx, title, x + 16, y + 24, 17, "#ffe9a8", "left", 800);
  wrapText(ctx, body, x + 16, y + 50, w - 32, 19, 14.5, "#e8f0e4", "left", 600);
}
