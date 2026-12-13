// Glasshouse of Thorns — main state machine, input, effects, shot staging.
// Screens: title → map → combat / shop / rest / event / treasure → reward →
// map … → boss → victory. A run is 15 floors; death ends it, victory raises
// Ascension and lets you climb again against a stronger glasshouse.
import { makeRng } from "./rng.js";
import { STARTER_DECK, cardInstance, rollCardChoices, cardPrice, cardDef } from "./cards.js";
import { generateMap } from "./map.js";
import { RELICS, POTIONS, EVENTS, rollRelic, rollPotion } from "./relics.js";
import {
  startCombat, playCard, endPlayerTurn, usePotion, healPlayer, log,
} from "./combat.js";
import { W, H, drawCombat, drawTooltip } from "./render.js";
import {
  drawTitle, drawMap, drawReward, drawShop, drawRest, drawEvent,
  drawTreasure, drawEnd, drawDeckOverlay,
} from "./screens.js";
import { audioInit, audioToggleMute, sfx, startPad } from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed") || (Date.now() % 1000000000));

const G = {
  screen: "title", time: 0, mouse: { x: -99, y: -99 }, hits: [],
  rng: makeRng(seed), seed, ascension: 0, muted: false,
  hp: 72, maxhp: 72, gold: 99, deck: [], relics: [], potions: [],
  map: null, pos: null, floor: 1, combat: null, reward: null, shop: null,
  event: null, eventResult: null, treasureRelic: null, treasureGold: 0,
  overlay: null, tooltip: null, queue: [], queueWait: 0,
  floaters: [], particles: [], slashes: [], shake: 0, heroLunge: 0,
  stats: { kills: 0, cardsPlayed: 0, damageTaken: 0 },
  fx: () => {}, onVictory: () => {}, onDefeat: () => {},
};
function floater(textStr, x, y, color, size = 24) {
  G.floaters.push({ text: textStr, x: x + (G.rng() - 0.5) * 30, y, color, size, life: 1.15, vy: -52 });
}
function burst(x, y, color, n = 16, speed = 190) {
  for (let i = 0; i < n; i++) {
    const a = G.rng() * Math.PI * 2, v = speed * (0.3 + G.rng() * 0.7);
    G.particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60,
      r: 2 + G.rng() * 4, color, life: 0.55 + G.rng() * 0.4, maxLife: 0.9,
    });
  }
}
G.fx = (ev) => {
  const ex = ev.enemy ? ev.enemy.x : ev.x || 640;
  const ey = ev.enemy ? ev.enemy.y - 120 * (ev.enemy.scale || 1) : ev.y || 360;
  switch (ev.type) {
    case "damage":
      floater(`-${ev.amt}`, ex, ey, ev.big ? "#ffd166" : "#ffffff", ev.big ? 40 : 30);
      burst(ex, ey + 30, "#e06a86", ev.big ? 26 : 15);
      G.slashes.push({ x: ex, y: ey + 30, ang: (G.rng() - 0.5) * 0.9, life: 0.28, color: "#ffe9a8" });
      G.heroLunge = 1; if (ev.big) G.shake = Math.max(G.shake, 7);
      sfx.hit(ev.big); break;
    case "playerDamage":
      floater(`-${ev.amt}`, ex, ey, "#ff6a7a", 34);
      burst(ex, ey + 30, "#ff8a9a", 18); G.shake = Math.max(G.shake, 6); sfx.hurt(); break;
    case "block": floater(`🛡 +${ev.amt}`, ex, ey, "#8fd8ff", 24); sfx.block(); break;
    case "blockHit": floater(`🛡 blocked ${ev.amt}`, ex, ey, "#8fd8ff", 21); sfx.block(); break;
    case "enemyBlock": floater(`🛡 ${ev.amt}`, ex, ey, "#8fd8ff", 22); break;
    case "heal": floater(`♥ +${ev.amt}`, ex, ey, "#8fe3a8", 26); burst(ex, ey + 20, "#8fe3a8", 14, 110); sfx.heal(); break;
    case "venom": floater(`☠ +${ev.amt} Venom`, ex, ey - 26, "#b6e34d", 21); burst(ex, ey + 20, "#b6e34d", 12, 120); sfx.venom(); break;
    case "status": floater(ev.label, ex, ey - 30, "#ffd9a8", 21); break;
    case "gold": floater(`◉ +${ev.amt}`, ex, ey, "#ffd166", 24); sfx.gold(); break;
    case "cardPlayed": sfx.card(); break;
    case "kill": burst(ex, ey + 40, "#8fe3a8", 42, 280); burst(ex, ey + 40, "#f28aa4", 24, 200); sfx.hit(true); break;
    case "summon": burst(ex, ey + 40, "#b6e34d", 24, 170); sfx.venom(); break;
    case "bell": G.shake = Math.max(G.shake, 5); sfx.turn(); break;
    case "turn": sfx.turn(); break;
    case "potion": floater("🧪", 640, 300, "#ffe9a8", 34); sfx.heal(); break;
  }
};
function deckArchetypes() {
  return [...new Set(G.deck.map((c) => cardDef(c).arch).filter((a) => a !== "basic"))];
}
function gainRelic(id) {
  if (!id || G.relics.includes(id)) return;
  G.relics.push(id);
  if (id === "ironroot") { G.maxhp += 12; G.hp += 12; }
}
function gainPotion() {
  if (G.potions.length >= 3) return false;
  G.potions.push(rollPotion(G.rng));
  return true;
}
G.onVictory = (nodeType) => {
  let gold = nodeType === "boss" ? 0 : nodeType === "elite" ? G.rng.int(55, 80) : G.rng.int(18, 34);
  if (G.relics.includes("goldenrake")) gold = Math.round(gold * 1.25);
  G.gold += gold;
  healPlayer(G, 6 + (G.relics.includes("wateringcan") ? 6 : 0));
  const gotPotion = nodeType !== "boss" && G.rng.chance(0.4) && gainPotion();
  setTimeout(() => {
    if (nodeType === "boss") {
      G.screen = "win"; sfx.win();
      burst(640, 300, "#ffe98a", 80, 340); burst(640, 300, "#8fe3a8", 60, 280);
      return;
    }
    const relic = nodeType === "elite" ? rollRelic(G.rng, G.relics) : null;
    if (relic) gainRelic(relic);
    G.reward = {
      title: nodeType === "elite" ? "☠ ELITE PRUNED!" : "✿ VICTORY",
      sub: `+${gold} gold${gotPotion ? " · +1 potion" : ""} · mended ${6 + (G.relics.includes("wateringcan") ? 6 : 0)} HP — the way up is open.`,
      relic,
      choices: rollCardChoices(G.rng, 3, nodeType === "elite" ? 0.12 : 0, deckArchetypes()).map((id) => cardInstance(id)),
    };
    G.screen = "reward"; sfx.win();
  }, 950);
};
G.onDefeat = () => {
  setTimeout(() => { G.screen = "over"; sfx.lose(); }, 900);
};
function newRun() {
  G.rng = makeRng(G.seed + G.ascension * 7919 + Math.floor(G.time));
  G.hp = G.maxhp = 72; G.gold = 99;
  G.deck = STARTER_DECK.map((id) => cardInstance(id));
  G.relics = []; G.potions = [rollPotion(G.rng)];
  G.map = generateMap(G.rng); G.pos = null; G.floor = 1;
  G.combat = null; G.overlay = null; G.queue = [];
  G.stats = { kills: 0, cardsPlayed: 0, damageTaken: 0 };
  G.screen = "map";
}
function enterNode(row, idx) {
  const node = G.map[row][idx];
  node.visited = true;
  G.pos = { row, idx }; G.floor = node.floor;
  audioInit(); startPad();
  if (node.type === "combat" || node.type === "elite" || node.type === "boss") {
    G.screen = "combat"; startCombat(G, node.type);
  } else if (node.type === "shop") {
    const choices = rollCardChoices(G.rng, 5, 0.05, deckArchetypes());
    G.shop = {
      cards: choices.map((id) => ({ inst: cardInstance(id), price: cardPrice(cardDef(cardInstance(id)), G.rng), sold: false })),
      relic: rollRelic(G.rng, G.relics), relicPrice: G.rng.int(150, 190), relicSold: false,
      potion: rollPotion(G.rng), potionPrice: G.rng.int(38, 55), potionSold: false,
      removePrice: 75, removed: false, message: "",
    };
    G.screen = "shop";
  } else if (node.type === "rest") {
    G.screen = "rest";
  } else if (node.type === "event") {
    G.event = G.rng.pick(EVENTS); G.eventResult = null; G.screen = "event";
  } else if (node.type === "treasure") {
    G.treasureRelic = rollRelic(G.rng, G.relics);
    G.treasureGold = G.rng.int(70, 110);
    if (G.treasureRelic) gainRelic(G.treasureRelic); else G.gold += G.treasureGold;
    G.screen = "treasure";
  }
  sfx.click();
}
function applyEventFx(fx) {
  const notes = [];
  if (fx.heal) { G.hp = Math.min(G.maxhp, G.hp + fx.heal); notes.push(`Healed ${fx.heal} HP.`); }
  if (fx.hp) { G.hp += fx.hp; notes.push(`Lost ${-fx.hp} HP.`); }
  if (fx.gold) { G.gold = Math.max(0, G.gold + fx.gold); notes.push(fx.gold > 0 ? `Gained ${fx.gold} gold.` : `Paid ${-fx.gold} gold.`); }
  if (fx.maxhp) { G.maxhp += fx.maxhp; G.hp += fx.maxhp; notes.push(`Max HP +${fx.maxhp}.`); }
  if (fx.relic) { const r = rollRelic(G.rng, G.relics); if (r) { gainRelic(r); notes.push(`Gained relic: ${RELICS[r].name}.`); } }
  if (fx.potion) { let n = 0; for (let i = 0; i < fx.potion; i++) if (gainPotion()) n++; notes.push(n ? `Gained ${n} potion(s).` : "Potion belt full."); }
  if (fx.rareCard) { const id = rollCardChoices(G.rng, 3, 1)[0]; G.deck.push(cardInstance(id)); notes.push(`Added ${cardDef(cardInstance(id)).name} to your deck.`); }
  if (fx.uncommonCard) { const id = rollCardChoices(G.rng, 3, 0.3)[0]; G.deck.push(cardInstance(id)); notes.push(`Added ${cardDef(cardInstance(id)).name} to your deck.`); }
  if (fx.removeRandom && G.deck.length > 5) {
    const i = Math.floor(G.rng() * G.deck.length);
    notes.push(`The shears took ${cardDef(G.deck[i]).name}.`);
    G.deck.splice(i, 1);
  }
  if (fx.upgradeRandom) {
    const cand = G.deck.filter((c) => !c.up);
    for (let i = 0; i < Math.min(fx.upgradeRandom, cand.length); i++) {
      const c = G.rng.pick(cand.filter((x) => !x.up));
      if (c) { c.up = true; notes.push(`Upgraded ${cardDef(c).name}.`); }
    }
  }
  if (G.hp <= 0) { G.hp = 1; notes.push("You barely crawl away alive."); }
  return notes.join(" ") || "Nothing happens. The glasshouse sighs.";
}
function handleAction(action, data) {
  audioInit();
  switch (action) {
    case "newRun":
      if (G.screen === "win") G.ascension++;
      newRun(); sfx.click(); break;
    case "mapNode": enterNode(data.row, data.idx); break;
    case "playCard": playCard(G, data); break;
    case "target":
      if (G.combat && !G.combat.enemies[data].dead) { G.combat.target = data; sfx.click(); }
      break;
    case "endTurn": endPlayerTurn(G); break;
    case "potion": usePotion(G, data); break;
    case "rewardCard":
      G.deck.push(G.reward.choices[data]);
      floater(`Added ${cardDef(G.reward.choices[data]).name}`, 640, 300, "#ffe9a8", 24);
      sfx.gold(); G.screen = "map"; break;
    case "rewardSkip": G.gold += 15; G.screen = "map"; sfx.gold(); break;
    case "shopCard": {
      const item = G.shop.cards[data];
      if (!item.sold && G.gold >= item.price) {
        G.gold -= item.price; item.sold = true; G.deck.push(item.inst);
        G.shop.message = `${cardDef(item.inst).name} joins your deck.`; sfx.gold();
      } else if (!item.sold) { G.shop.message = "Not enough gold, darling."; }
      break;
    }
    case "shopRelic":
      if (G.gold >= G.shop.relicPrice) {
        G.gold -= G.shop.relicPrice; gainRelic(G.shop.relic); G.shop.relicSold = true;
        G.shop.message = `${RELICS[G.shop.relic].name} grafted on.`; sfx.gold();
      } else G.shop.message = "Not enough gold, darling.";
      break;
    case "shopPotion":
      if (G.gold >= G.shop.potionPrice && G.potions.length < 3) {
        G.gold -= G.shop.potionPrice; G.potions.push(G.shop.potion); G.shop.potionSold = true;
        G.shop.message = `${POTIONS[G.shop.potion].name} bottled.`; sfx.gold();
      } else G.shop.message = G.potions.length >= 3 ? "Your potion belt is full." : "Not enough gold, darling.";
      break;
    case "shopRemove":
      if (G.gold >= G.shop.removePrice) G.overlay = "remove";
      else G.shop.message = "Not enough gold, darling.";
      break;
    case "removeCard":
      G.gold -= G.shop.removePrice; G.shop.removed = true;
      G.shop.message = `${cardDef(G.deck[data]).name} pruned forever.`;
      G.deck.splice(data, 1); G.overlay = null; sfx.card();
      break;
    case "restHeal":
      G.hp = Math.min(G.maxhp, G.hp + Math.floor(G.maxhp * 0.3));
      sfx.heal(); G.screen = "map"; break;
    case "restUpgrade": G.overlay = "upgrade"; break;
    case "upgradeCard":
      G.deck[data].up = true; G.overlay = null; sfx.gold();
      floater(`${cardDef(G.deck[data]).name}+`, 640, 300, "#ffe98a", 28);
      G.screen = "map"; break;
    case "eventChoice":
      G.eventResult = applyEventFx(G.event.choices[data].fx); sfx.gold(); break;
    case "leaveNode": G.screen = "map"; sfx.click(); break;
    case "deckView": G.overlay = "deck"; break;
    case "drawPile": G.overlay = "draw"; break;
    case "discardPile": G.overlay = "discard"; break;
    case "exhaustPile": G.overlay = "exhaust"; break;
    case "closeOverlay": G.overlay = null; break;
    case "mute": G.muted = audioToggleMute(); break;
  }
}
function toGameCoords(ev) {
  const r = canvas.getBoundingClientRect();
  return { x: (ev.clientX - r.left) * (W / r.width), y: (ev.clientY - r.top) * (H / r.height) };
}
canvas.addEventListener("pointermove", (ev) => {
  G.mouse = toGameCoords(ev);
  G.tooltip = null;
  for (let i = G.hits.length - 1; i >= 0; i--) {
    const h = G.hits[i];
    if (h.hoverOnly && G.mouse.x >= h.x && G.mouse.x <= h.x + h.w && G.mouse.y >= h.y && G.mouse.y <= h.y + h.h) {
      if (h.action === "relicTip") G.tooltip = { title: `${RELICS[h.data].icon} ${RELICS[h.data].name}`, body: RELICS[h.data].text };
      break;
    }
  }
});
canvas.addEventListener("pointerdown", (ev) => {
  G.mouse = toGameCoords(ev);
  audioInit(); startPad();
  for (let i = G.hits.length - 1; i >= 0; i--) {
    const h = G.hits[i];
    if (h.hoverOnly) continue;
    if (G.mouse.x >= h.x && G.mouse.x <= h.x + h.w && G.mouse.y >= h.y && G.mouse.y <= h.y + h.h) {
      handleAction(h.action, h.data);
      return;
    }
  }
});
window.addEventListener("keydown", (ev) => {
  const k = ev.key.toLowerCase();
  if (k === "escape") { G.overlay = null; return; }
  if (G.overlay) return;
  if (G.screen === "title" && (k === "enter" || k === " ")) { handleAction("newRun"); return; }
  if (G.screen !== "combat") return;
  if (k >= "1" && k <= "9") playCard(G, Number(k) - 1);
  else if (k === "e" || k === "enter" || k === " ") { ev.preventDefault(); endPlayerTurn(G); }
  else if (k === "d") G.overlay = "deck";
  else if (k === "tab") {
    ev.preventDefault();
    const alive = G.combat.enemies.map((e, i) => ({ e, i })).filter(({ e }) => !e.dead);
    const cur = alive.findIndex(({ i }) => i === G.combat.target);
    G.combat.target = alive[(cur + 1) % alive.length].i;
  }
});
function update(dt) {
  G.time += dt;
  G.heroLunge = Math.max(0, G.heroLunge - dt * 3.2);
  G.shake = Math.max(0, G.shake - dt * 26);
  if (G.combat) for (const e of G.combat.enemies) {
    e.flash = Math.max(0, e.flash - dt);
    e.lunge = Math.max(0, (e.lunge || 0) - dt * 2.6);
  }
  for (const f of G.floaters) { f.y += f.vy * dt; f.vy *= 0.92; f.life -= dt; }
  G.floaters = G.floaters.filter((f) => f.life > 0);
  for (const p of G.particles) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 320 * dt; p.life -= dt;
  }
  G.particles = G.particles.filter((p) => p.life > 0);
  for (const s of G.slashes) s.life -= dt;
  G.slashes = G.slashes.filter((s) => s.life > 0);
  if (G.queue.length) {
    G.queueWait -= dt;
    if (G.queueWait <= 0) {
      const step = G.queue.shift();
      step.run();
      G.queueWait = step.wait;
    }
  }
}
function draw() {
  G.hits = [];
  ctx.save();
  if (G.shake > 0) ctx.translate((Math.random() - 0.5) * G.shake, (Math.random() - 0.5) * G.shake);
  switch (G.screen) {
    case "title": drawTitle(G, ctx); break;
    case "map": drawMap(G, ctx); break;
    case "combat": drawCombat(G, ctx); break;
    case "reward": drawReward(G, ctx); break;
    case "shop": drawShop(G, ctx); break;
    case "rest": drawRest(G, ctx); break;
    case "event": drawEvent(G, ctx); break;
    case "treasure": drawTreasure(G, ctx); break;
    case "win": drawEnd(G, ctx, true); break;
    case "over": drawEnd(G, ctx, false); break;
  }
  ctx.restore();
  if (G.overlay) { G.hits = G.hits.filter((h) => h.action === "mute"); drawDeckOverlay(G, ctx); }
  drawTooltip(G, ctx);
  const status = document.getElementById("status");
  if (status) status.textContent = G.screen === "combat" && G.combat
    ? `Floor ${G.floor}. HP ${G.hp}. Energy ${G.combat.energy}. Enemies: ${G.combat.enemies.filter((e) => !e.dead).map((e) => `${e.name} ${e.hp} HP`).join(", ")}.`
    : `Glasshouse of Thorns — ${G.screen}. Floor ${G.floor}, HP ${G.hp}.`;
}
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt); draw();
  requestAnimationFrame(frame);
}
// ---- Screenshot staging: real game states, arranged for the camera ----
// ?shot=hero|map|shop|boss&seed=N loads that exact moment of a run.
function stageShot(name) {
  G.rng = makeRng(seed);
  newRun();
  G.rng = makeRng(seed);
  if (name === "map") {
    // walk a path up to floor 6 so visited/reachable states show
    let row = 0, idx = 1;
    G.map[0][idx].visited = true; G.pos = { row, idx }; G.floor = 1;
    for (let f = 0; f < 5; f++) {
      const next = G.map[row][idx].next[0];
      row++; idx = next;
      G.map[row][idx].visited = true; G.pos = { row, idx }; G.floor = row + 1;
    }
    G.hp = 54; G.gold = 187;
    G.relics = ["thornseed", "glasslens", "goldenrake"];
    G.deck.push(...["briarlash", "nightshade", "pollinate", "sunblade", "bramble"].map((id) => cardInstance(id)));
    G.screen = "map";
  } else if (name === "shop") {
    G.floor = 7; G.hp = 58; G.gold = 263;
    G.relics = ["thornseed", "glasslens", "goldenrake", "venomvial"];
    G.deck.push(...["briarlash", "nightshade", "pollinate", "sunblade"].map((id) => cardInstance(id)));
    const ids = ["zenith", "catalyst", "petaldance", "thorncrown", "emberpetal"];
    G.shop = {
      cards: ids.map((id) => ({ inst: cardInstance(id), price: cardPrice(cardDef(cardInstance(id)), G.rng), sold: false })),
      relic: "bloodrose", relicPrice: 175, relicSold: false,
      potion: "venompotion", potionPrice: 46, potionSold: false,
      removePrice: 75, removed: false, message: "",
    };
    G.screen = "shop";
  } else if (name === "boss") {
    G.floor = 15; G.hp = 47; G.gold = 212;
    G.relics = ["thornseed", "sunprism", "bloodrose", "barkshield", "glasslens"];
    G.potions = ["sunpotion", "healpotion"];
    G.deck = ["prune", "prune", "hedge", "hedge", "seedling", "briarlash", "nightshade",
      "catalyst", "sunblade", "bramble", "pollinate", "zenith", "thorncrown", "sporecloud",
      "petaldance", "dawnlight", "venomfang", "rootwall"].map((id, i) => cardInstance(id, i % 4 === 0));
    G.pos = { row: 14, idx: 0 }; G.map[14][0].visited = true;
    G.screen = "combat"; startCombat(G, "boss");
    const c = G.combat, boss = c.enemies[0];
    c.turn = 4; c.block = 14; c.str = 2; c.thorns = 5; c.energy = 3;
    boss.hp = 138; boss.venom = 9; boss.vuln = 2;
    boss.intent = { type: "attack", amt: 24 };
    c.hand = [cardInstance("zenith", true), cardInstance("catalyst"), cardInstance("rootwall"),
      cardInstance("emberpetal"), cardInstance("dawnlight", true)];
    c.discard = G.deck.slice(0, 7).map((x) => ({ ...x }));
    c.log = []; log(G, "The First Gardener raises its shears — 24 incoming!");
    log(G, "Venom burns The First Gardener for 9.");
  } else { // hero: mid-combat, everything on screen at once
    G.floor = 8; G.hp = 54; G.gold = 187;
    G.relics = ["thornseed", "glasslens", "goldenrake", "venomvial"];
    G.potions = ["sunpotion", "venompotion"];
    G.deck = ["prune", "prune", "prune", "hedge", "hedge", "hedge", "seedling", "briarlash",
      "nightshade", "sporecloud", "sunblade", "bramble", "pollinate", "catalyst", "petaldance",
      "dawnlight", "thorncrown", "wildseed", "withering", "emberpetal", "ironbark", "graft", "rainbarrel"]
      .map((id, i) => cardInstance(id, i % 5 === 0));
    let row = 0, idx = 1;
    G.map[0][idx].visited = true;
    for (let f = 0; f < 7; f++) {
      const next = G.map[row][idx].next[0]; row++; idx = next;
      G.map[row][idx].visited = true;
    }
    G.pos = { row, idx };
    G.screen = "combat";
    // two-enemy elite-flavoured fight, staged by hand from real spawns
    startCombat(G, "combat");
    const c = G.combat;
    c.enemies = [];
    const { spawnEnemy } = window.__glasshouseInternals;
    const snap = spawnEnemy(G.rng, "snapmaw", 8, 0);
    const moth = spawnEnemy(G.rng, "lunamoth", 8, 0);
    snap.hp = 29; snap.maxhp = 46; snap.venom = 6; snap.vuln = 2;
    snap.intent = { type: "attack", amt: 14 };
    moth.hp = 31; moth.maxhp = 38; moth.block = 8;
    moth.intent = { type: "debuff", label: "Vuln 2" };
    c.enemies = [snap, moth];
    snap.x = 800; snap.y = 424; moth.x = 1052; moth.y = 424;
    c.target = 0; c.turn = 3; c.block = 11; c.thorns = 3; c.str = 1;
    c.energy = 2; c.maxEnergy = 3;
    c.hand = [cardInstance("briarlash", true), cardInstance("catalyst"), cardInstance("sunblade"),
      cardInstance("pollinate"), cardInstance("thorncrown")];
    c.drawPile = G.deck.slice(0, 12).map((x) => ({ ...x }));
    c.discard = G.deck.slice(12, 18).map((x) => ({ ...x }));
    c.exhaust = [cardInstance("emberpetal")];
    c.log = []; log(G, "Snapmaw winds up — 14 damage incoming!");
    log(G, "Venom burns Snapmaw for 6.");
    floater("-18", 800, 300, "#ffd166", 40);
    burst(800, 340, "#e06a86", 22, 220);
    G.slashes.push({ x: 800, y: 330, ang: -0.3, life: 0.28, color: "#ffe9a8" });
    G.heroLunge = 0.7;
  }
}
import { spawnEnemy as spawnEnemyFn } from "./enemies.js";
window.__glasshouseInternals = { spawnEnemy: spawnEnemyFn };
const shot = params.get("shot");
if (shot) stageShot(shot);
window.__glasshouse = { G, handleAction, newRun, enterNode, playCard: (i) => playCard(G, i), endPlayerTurn: () => endPlayerTurn(G) };
requestAnimationFrame(frame);
