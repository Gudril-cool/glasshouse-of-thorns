// Non-combat screens: title, spire map, reward draft, merchant, rest,
// strange events, treasure, victory/defeat, and the deck inspector.
import { rr, ellipse, drawBackground, drawHero, drawEnemy } from "./art.js";
import { W, H, text, wrapText, panel, button, drawCard, drawTopBar, drawFx } from "./render.js";
import { NODE_META, ZONES, reachableNodes } from "./map.js";
import { RELICS, POTIONS } from "./relics.js";
import { cardDef } from "./cards.js";

export function drawTitle(G, ctx) {
  drawBackground(ctx, W, H, 0, G.time);
  drawHero(ctx, 205, 540, 1.5, G.time, {});
  drawEnemy(ctx, { kind: "snapmaw", scale: 1.35, flash: 0, lunge: 0, x: 1085 }, 1085, 540, G.time);
  drawEnemy(ctx, { kind: "moth", scale: 1.05, flash: 0, lunge: 0, x: 945 }, 945, 455, G.time);
  panel(ctx, 290, 66, 700, 252, "rgba(10,26,18,0.82)");
  text(ctx, "✿ GLASSHOUSE ✿", 640, 122, 54, "#ffe9a8", "center", 900);
  text(ctx, "O F   T H O R N S", 640, 172, 40, "#8fe3a8", "center", 900);
  wrapText(ctx, "A roguelike deckbuilder. Climb 15 floors of the living glasshouse, draft a deck of thorn, bloom, venom and sun, read every enemy's intent — and prune the First Gardener.",
    640, 222, 620, 26, 18, "#eef4e6", "center", 600);
  button(G, ctx, 500, 348, 280, 64, "🌱  BEGIN THE CLIMB", "newRun", { primary: true, size: 22 });
  if (G.ascension > 0) text(ctx, `Ascension ${G.ascension}: the glasshouse remembers you. Enemies grow stronger.`, 640, 438, 16, "#ffb35c", "center", 800);
  panel(ctx, 300, 462, 680, 172, "rgba(10,26,18,0.78)", "rgba(217,180,92,0.4)");
  text(ctx, "HOW TO PLAY", 640, 488, 17, "#ffe9a8", "center", 900);
  const lines = [
    "🗺  Choose your path up the branching map — elites drop relics.",
    "🃏  Each turn: 3 energy, draw 5. Click cards (1-9), click an enemy to target it.",
    "⚔  The bubble above an enemy is its intent. Block it, weaken it, or kill it first.",
    "✿  Win cards, relics and gold; rest to heal or upgrade; boss on floor 15.",
    "☠ Venom ticks through Block · Vulnerable +50% damage taken · Weak −25% dealt · 🌵 Thorns bite attackers.",
  ];
  lines.forEach((l, i) => text(ctx, l, 640, 516 + i * 23, 15, "#e8f0e4", "center", 600));
  drawFx(G, ctx);
}
export function mapNodePos(node) {
  return { x: 430 + node.col * 140, y: 642 - (node.floor - 1) * 37 };
}
export function drawMap(G, ctx) {
  const zone = Math.min(2, Math.floor((G.floor - 1) / 5));
  drawBackground(ctx, W, H, zone, G.time, 0.25);
  drawTopBar(G, ctx);
  panel(ctx, 96, 76, 300, 560, "rgba(10,26,18,0.88)");
  text(ctx, "THE SPIRE MAP", 246, 108, 24, "#ffe9a8", "center", 900);
  wrapText(ctx, "Choose the next room. Every path ends at the crown — what you gather on the way decides if you survive it.",
    246, 142, 262, 22, 15.5, "#e8f0e4", "center", 600);
  let ly = 206;
  for (const [type, meta] of Object.entries(NODE_META)) {
    ctx.fillStyle = "rgba(255,255,255,0.1)"; ctx.beginPath(); ctx.arc(140, ly, 17, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = meta.color; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, meta.icon, 140, ly + 1, 17, meta.color, "center", 900);
    text(ctx, meta.label, 168, ly + 1, 15.5, "#eef4e6", "left", 700);
    ly += 42;
  }
  text(ctx, `Deck: ${G.deck.length} cards · Relics: ${G.relics.length}`, 246, ly + 14, 15, "#cfe8d8", "center", 700);
  text(ctx, `Kills ${G.stats.kills} · Cards played ${G.stats.cardsPlayed}`, 246, ly + 40, 15, "#cfe8d8", "center", 700);
  // zone bands
  ZONES.forEach((z, i) => {
    const y = 642 - i * 5 * 37 - 92;
    text(ctx, z.name, 1040, y, 16, "rgba(255,233,168,0.9)", "center", 800);
  });
  // edges
  const reach = reachableNodes(G.map, G.pos);
  const reachSet = new Set(reach.map((r) => `${r.row}:${r.idx}`));
  G.map.forEach((row, r) => {
    row.forEach((node) => {
      const p = mapNodePos(node);
      for (const ni of node.next) {
        const q = mapNodePos(G.map[r + 1][ni]);
        const hot = G.pos && G.pos.row === r && G.pos.idx === row.indexOf(node) && reachSet.has(`${r + 1}:${ni}`);
        ctx.strokeStyle = hot ? "rgba(255,233,138,0.95)" : node.visited ? "rgba(255,233,168,0.55)" : "rgba(230,240,230,0.3)";
        ctx.lineWidth = hot ? 4 : 2.5;
        ctx.setLineDash(hot ? [] : [6, 6]);
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
        ctx.setLineDash([]);
      }
    });
  });
  G.map.forEach((row, r) => {
    row.forEach((node, idx) => {
      const p = mapNodePos(node);
      const meta = NODE_META[node.type];
      const isReach = reachSet.has(`${r}:${idx}`);
      const isCur = G.pos && G.pos.row === r && G.pos.idx === idx;
      const rad = node.type === "boss" ? 30 : isReach ? 24 + Math.sin(G.time * 4) * 2.5 : 20;
      if (isReach) { ctx.fillStyle = "rgba(255,233,138,0.3)"; ctx.beginPath(); ctx.arc(p.x, p.y, rad + 10, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = isCur ? "#ffe98a" : node.visited ? "rgba(60,80,64,0.95)" : "rgba(14,30,22,0.95)";
      ctx.beginPath(); ctx.arc(p.x, p.y, rad, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = meta.color; ctx.lineWidth = isReach ? 4 : 2.5; ctx.stroke();
      text(ctx, meta.icon, p.x, p.y + 1, node.type === "boss" ? 30 : 21, isCur ? "#2c1e08" : meta.color, "center", 900);
      if (isReach) G.hits.push({ x: p.x - rad - 6, y: p.y - rad - 6, w: (rad + 6) * 2, h: (rad + 6) * 2, action: "mapNode", data: { row: r, idx } });
      if (node.type === "boss") text(ctx, "THE FIRST GARDENER", p.x, p.y - 48, 16, "#ff8a9a", "center", 900);
    });
  });
  text(ctx, G.pos ? "Glowing rooms are within reach — click one to climb." : "Your climb begins — pick a room on floor 1.",
    640, 692, 17, "#ffe9a8", "center", 800);
  drawFx(G, ctx);
}
export function drawReward(G, ctx) {
  const zone = Math.min(2, Math.floor((G.floor - 1) / 5));
  drawBackground(ctx, W, H, zone, G.time, 0.45);
  drawTopBar(G, ctx);
  panel(ctx, 240, 78, 800, 570);
  text(ctx, G.reward.title, 640, 124, 34, "#ffe9a8", "center", 900);
  text(ctx, G.reward.sub, 640, 162, 18, "#e8f0e4", "center", 700);
  if (G.reward.relic) {
    const r = RELICS[G.reward.relic];
    panel(ctx, 440, 186, 400, 74, "rgba(60,44,14,0.9)", "#f2b63c");
    text(ctx, `${r.icon}  ${r.name}`, 640, 210, 20, "#ffe98a", "center", 900);
    wrapText(ctx, r.text, 640, 238, 370, 20, 15, "#f4efe2", "center", 600);
  }
  const y = G.reward.relic ? 292 : 220;
  text(ctx, "Choose a card for your deck:", 640, y, 19, "#cfe8d8", "center", 800);
  G.reward.choices.forEach((inst, i) => {
    const x = 330 + i * 230;
    const hover = G.mouse.x >= x && G.mouse.x <= x + 190 && G.mouse.y >= y + 24 && G.mouse.y <= y + 290;
    drawCard(G, ctx, inst, x, y + 24 - (hover ? 12 : 0), 190, 266, { glow: hover });
    G.hits.push({ x, y: y + 24, w: 190, h: 266, action: "rewardCard", data: i });
  });
  button(G, ctx, 540, 588, 200, 46, "Skip card", "rewardSkip", { size: 17 });
  drawFx(G, ctx);
}
export function drawShop(G, ctx) {
  drawBackground(ctx, W, H, 1, G.time, 0.35);
  drawTopBar(G, ctx);
  drawEnemy(ctx, { kind: "witch", scale: 1.15, flash: 0, lunge: 0, x: 180 }, 180, 470, G.time);
  panel(ctx, 300, 70, 920, 592);
  text(ctx, "◉  MADAME ORCHID'S STALL", 760, 108, 30, "#ffe9a8", "center", 900);
  text(ctx, `"Everything must grow, darling. You have ${G.gold} gold."`, 760, 140, 17, "#e8f0e4", "center", 700);
  G.shop.cards.forEach((item, i) => {
    const x = 340 + i * 176, y = 168;
    if (item.sold) {
      panel(ctx, x, y, 162, 228, "rgba(30,40,34,0.8)", "rgba(255,255,255,0.2)");
      text(ctx, "SOLD", x + 81, y + 114, 22, "rgba(240,240,240,0.6)", "center", 900);
      return;
    }
    const afford = G.gold >= item.price;
    const hover = G.mouse.x >= x && G.mouse.x <= x + 162 && G.mouse.y >= y && G.mouse.y <= y + 228;
    drawCard(G, ctx, item.inst, x, y - (hover && afford ? 8 : 0), 162, 228, { glow: hover && afford, dim: !afford });
    text(ctx, `◉ ${item.price}`, x + 81, y + 252, 19, afford ? "#ffd166" : "#ff8a7a", "center", 900);
    G.hits.push({ x, y, w: 162, h: 240, action: "shopCard", data: i });
  });
  // relic + potion + remove row
  const ry = 452;
  if (G.shop.relic && !G.shop.relicSold) {
    const r = RELICS[G.shop.relic];
    panel(ctx, 340, ry, 300, 104, "rgba(60,44,14,0.9)", "#f2b63c");
    text(ctx, `${r.icon} ${r.name}`, 490, ry + 28, 18, "#ffe98a", "center", 900);
    wrapText(ctx, r.text, 490, ry + 56, 272, 19, 14, "#f4efe2", "center", 600);
    text(ctx, `◉ ${G.shop.relicPrice}`, 490, ry + 92, 17, G.gold >= G.shop.relicPrice ? "#ffd166" : "#ff8a7a", "center", 900);
    G.hits.push({ x: 340, y: ry, w: 300, h: 104, action: "shopRelic" });
  } else {
    panel(ctx, 340, ry, 300, 104, "rgba(30,40,34,0.8)", "rgba(255,255,255,0.2)");
    text(ctx, G.shop.relic ? "RELIC SOLD" : "NO RELIC TODAY", 490, ry + 52, 18, "rgba(240,240,240,0.6)", "center", 900);
  }
  if (G.shop.potion && !G.shop.potionSold) {
    const p = POTIONS[G.shop.potion];
    panel(ctx, 664, ry, 240, 104, "rgba(20,40,44,0.9)", p.color);
    text(ctx, `${p.icon} ${p.name}`, 784, ry + 28, 18, p.color, "center", 900);
    wrapText(ctx, p.text, 784, ry + 56, 214, 19, 14, "#f4efe2", "center", 600);
    text(ctx, `◉ ${G.shop.potionPrice}`, 784, ry + 92, 17, G.gold >= G.shop.potionPrice ? "#ffd166" : "#ff8a7a", "center", 900);
    G.hits.push({ x: 664, y: ry, w: 240, h: 104, action: "shopPotion" });
  } else {
    panel(ctx, 664, ry, 240, 104, "rgba(30,40,34,0.8)", "rgba(255,255,255,0.2)");
    text(ctx, "POTION SOLD", 784, ry + 52, 18, "rgba(240,240,240,0.6)", "center", 900);
  }
  panel(ctx, 928, ry, 252, 104, "rgba(44,30,44,0.9)", "#c9a6ff");
  text(ctx, "✂ Prune a card", 1054, ry + 28, 18, "#e8d8ff", "center", 900);
  wrapText(ctx, G.shop.removed ? "One pruning per visit, darling." : "Remove one card from your deck forever.", 1054, ry + 56, 226, 19, 14, "#f4efe2", "center", 600);
  text(ctx, G.shop.removed ? "DONE" : `◉ ${G.shop.removePrice}`, 1054, ry + 92, 17, "#ffd166", "center", 900);
  if (!G.shop.removed) G.hits.push({ x: 928, y: ry, w: 252, h: 104, action: "shopRemove" });
  button(G, ctx, 1010, 586, 190, 52, "Leave stall →", "leaveNode", { primary: true, size: 18 });
  text(ctx, G.shop.message || "", 640, 612, 16, "#ffe9a8", "center", 800);
  drawFx(G, ctx);
}
export function drawRest(G, ctx) {
  drawBackground(ctx, W, H, 0, G.time, 0.3);
  drawTopBar(G, ctx);
  drawHero(ctx, 300, 520, 1.35, G.time, {});
  // campfire of amber resin
  ellipse(ctx, 470, 540, 66, 16, "rgba(0,0,0,0.35)");
  for (let i = 0; i < 5; i++) {
    const fx = 470 + (i - 2) * 16, fh = 44 + Math.sin(G.time * 7 + i * 2) * 12;
    ctx.fillStyle = i % 2 ? "rgba(255,160,60,0.9)" : "rgba(255,210,110,0.95)";
    ctx.beginPath(); ctx.moveTo(fx - 13, 540); ctx.quadraticCurveTo(fx, 540 - fh, fx + 13, 540); ctx.closePath(); ctx.fill();
  }
  panel(ctx, 620, 110, 540, 440);
  text(ctx, "✿  A QUIET TERRACE", 890, 158, 30, "#ffe9a8", "center", 900);
  wrapText(ctx, "Rain ticks on the glass far above. The vines here are gentle, and the soil is warm. Rest, or sharpen what you carry.",
    890, 202, 470, 24, 17, "#e8f0e4", "center", 600);
  text(ctx, `♥ ${Math.max(0, G.hp)} / ${G.maxhp} HP`, 890, 262, 20, "#ff8a9a", "center", 900);
  button(G, ctx, 700, 300, 380, 62, `🌙  REST — heal ${Math.floor(G.maxhp * 0.3)} HP`, "restHeal", { primary: true, size: 19 });
  button(G, ctx, 700, 382, 380, 62, "🔨  UPGRADE A CARD", "restUpgrade", { size: 19 });
  text(ctx, "Upgraded cards gain stronger numbers and a + in their name.", 890, 482, 15, "#cfe8d8", "center", 700);
  drawFx(G, ctx);
}
export function drawEvent(G, ctx) {
  const zone = Math.min(2, Math.floor((G.floor - 1) / 5));
  drawBackground(ctx, W, H, zone, G.time, 0.4);
  drawTopBar(G, ctx);
  panel(ctx, 340, 96, 600, 520);
  text(ctx, "?  STRANGE EVENT", 640, 140, 17, "#c9a6ff", "center", 900);
  text(ctx, G.event.title, 640, 182, 32, "#ffe9a8", "center", 900);
  wrapText(ctx, G.event.body, 640, 236, 520, 26, 18, "#eef4e6", "center", 600);
  if (G.eventResult) {
    panel(ctx, 420, 320, 440, 110, "rgba(60,44,14,0.9)", "#f2b63c");
    wrapText(ctx, G.eventResult, 640, 362, 400, 24, 18, "#fff3d8", "center", 700);
    button(G, ctx, 520, 478, 240, 56, "Climb on →", "leaveNode", { primary: true, size: 19 });
  } else {
    G.event.choices.forEach((choice, i) => {
      const y = 330 + i * 92;
      button(G, ctx, 420, y, 440, 76, "", "eventChoice", { data: i });
      text(ctx, choice.label, 640, y + 26, 19, "#f4efe2", "center", 800);
      text(ctx, choice.sub, 640, y + 54, 15, "#ffe9a8", "center", 700);
    });
  }
  drawFx(G, ctx);
}
export function drawTreasure(G, ctx) {
  drawBackground(ctx, W, H, 1, G.time, 0.35);
  drawTopBar(G, ctx);
  panel(ctx, 390, 130, 500, 440);
  text(ctx, "✦  TREASURE", 640, 186, 34, "#ffe98a", "center", 900);
  const r = G.treasureRelic ? RELICS[G.treasureRelic] : null;
  if (r) {
    text(ctx, r.icon, 640, 272, 76, "#ffe98a", "center", 900);
    text(ctx, r.name, 640, 338, 26, "#ffe9a8", "center", 900);
    wrapText(ctx, r.text, 640, 380, 420, 24, 17, "#eef4e6", "center", 600);
  } else {
    text(ctx, "◉", 640, 272, 76, "#ffd166", "center", 900);
    text(ctx, "A cache of old coins", 640, 338, 26, "#ffe9a8", "center", 900);
    text(ctx, `+${G.treasureGold} gold`, 640, 380, 20, "#ffd166", "center", 800);
  }
  button(G, ctx, 500, 462, 280, 58, "Take it & climb →", "leaveNode", { primary: true, size: 19 });
  drawFx(G, ctx);
}
export function drawEnd(G, ctx, won) {
  drawBackground(ctx, W, H, won ? 0 : 2, G.time, 0.45);
  if (won) drawHero(ctx, 640, 470, 1.6, G.time, {});
  panel(ctx, 340, won ? 70 : 120, 600, won ? 250 : 420);
  text(ctx, won ? "♛ THE CROWN IS PRUNED ♛" : "🥀 THE GLASSHOUSE KEEPS YOU", 640, won ? 126 : 190, 34, won ? "#ffe98a" : "#ff8a9a", "center", 900);
  wrapText(ctx, won
    ? "The First Gardener kneels, and for the first time in a century, something in the spire grows toward the light instead of away from it. The climb is yours."
    : `Your shears rest on floor ${G.floor}. The vines are already weaving your name into the glass — but every gardener who fell here left seeds behind.`,
    640, won ? 178 : 248, 520, 26, 18, "#eef4e6", "center", 600);
  const s = G.stats;
  const score = s.kills * 25 + s.cardsPlayed * 2 + G.floor * 40 + (won ? 500 : 0) + G.gold;
  text(ctx, `Floors climbed ${G.floor}/15 · Kills ${s.kills} · Cards played ${s.cardsPlayed} · Damage taken ${s.damageTaken}`, 640, won ? 252 : 330, 16, "#cfe8d8", "center", 700);
  text(ctx, `SCORE ${score}`, 640, won ? 284 : 372, 26, "#ffe9a8", "center", 900);
  button(G, ctx, 470, won ? 520 : 440, 340, 62,
    won ? `🌱 CLIMB AGAIN — ASCENSION ${G.ascension + 1}` : "🌱 PLANT A NEW RUN", "newRun", { primary: true, size: 19 });
  drawFx(G, ctx);
}
export function drawDeckOverlay(G, ctx) {
  ctx.fillStyle = "rgba(6,14,10,0.88)"; ctx.fillRect(0, 0, W, H);
  const title = G.overlay === "deck" ? `YOUR DECK — ${G.deck.length} cards`
    : G.overlay === "draw" ? `DRAW PILE — ${G.combat.drawPile.length} cards (shuffled)`
    : G.overlay === "discard" ? `DISCARD — ${G.combat.discard.length} cards`
    : G.overlay === "exhaust" ? `EXHAUSTED — ${G.combat.exhaust.length} cards`
    : G.overlay === "upgrade" ? "CHOOSE A CARD TO UPGRADE"
    : "CHOOSE A CARD TO PRUNE FOREVER";
  text(ctx, title, 640, 48, 28, "#ffe9a8", "center", 900);
  const cards = G.overlay === "deck" || G.overlay === "upgrade" || G.overlay === "remove" ? G.deck
    : G.overlay === "draw" ? G.combat.drawPile
    : G.overlay === "discard" ? G.combat.discard : G.combat.exhaust;
  const sorted = cards.map((inst, i) => ({ inst, i }))
    .sort((a, b) => cardDef(a.inst).name.localeCompare(cardDef(b.inst).name));
  const cw = 128, ch = 180, cols = 8;
  sorted.slice(0, 24).forEach(({ inst, i }, k) => {
    const x = 96 + (k % cols) * 140, y = 84 + Math.floor(k / cols) * 196;
    const selectable = (G.overlay === "upgrade" && !inst.up) || G.overlay === "remove";
    const hover = selectable && G.mouse.x >= x && G.mouse.x <= x + cw && G.mouse.y >= y && G.mouse.y <= y + ch;
    drawCard(G, ctx, inst, x, y - (hover ? 8 : 0), cw, ch, { glow: hover, dim: G.overlay === "upgrade" && inst.up });
    if (selectable) G.hits.push({ x, y, w: cw, h: ch, action: G.overlay === "upgrade" ? "upgradeCard" : "removeCard", data: i });
  });
  if (sorted.length > 24) text(ctx, `…and ${sorted.length - 24} more`, 640, 676, 15, "#cfe8d8", "center", 700);
  if (!cards.length) text(ctx, "Empty.", 640, 360, 22, "#cfe8d8", "center", 700);
  button(G, ctx, 1090, 24, 150, 46, "Close ✕", "closeOverlay", { size: 17 });
}
