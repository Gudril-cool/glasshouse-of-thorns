// Combat engine: turns, energy, piles, statuses, intents, card effects.
// Rendering and input live elsewhere; this module mutates run state G and
// reports visual events through G.fx(event) for floaters/particles/sound.
import { cardDef, cardFx, cardInstance } from "./cards.js";
import { spawnEnemy, nextIntent, encounterFor } from "./enemies.js";

export function startCombat(G, nodeType) {
  const ids = encounterFor(G.rng, G.floor, nodeType);
  const enemies = ids.map((id) => spawnEnemy(G.rng, id, G.floor, G.ascension));
  layoutEnemies(enemies);
  G.combat = {
    nodeType, enemies, turn: 0, energy: 0, maxEnergy: 3 + (G.relics.includes("sunprism") ? 1 : 0),
    block: 0, str: 0, thorns: G.relics.includes("thornseed") ? 3 : 0, regen: 0,
    hand: [], drawPile: G.rng.shuffle(G.deck.map((c) => ({ ...c }))),
    discard: [], exhaust: [], powers: {}, target: 0, busy: false,
    cardsPlayedThisTurn: 0, energyNext: 0, over: false, log: [],
  };
  if (G.relics.includes("venomvial")) for (const e of enemies) e.venom += 4;
  for (const e of enemies) nextIntent(e, G.floor, G.ascension);
  log(G, nodeType === "boss" ? "The First Gardener rises from the crown roots!"
    : nodeType === "elite" ? "An elite guardian bars the way — prune it for a relic!"
    : "Wild growth blocks the path!");
  beginPlayerTurn(G, true);
}
export function layoutEnemies(enemies) {
  const n = enemies.length;
  enemies.forEach((e, i) => {
    e.x = n === 1 ? 930 : n === 2 ? 800 + i * 250 : 700 + i * 215;
    e.y = e.boss ? 444 : 424;
  });
}
export function log(G, msg) {
  if (!G.combat) return;
  G.combat.log.unshift(msg);
  G.combat.log = G.combat.log.slice(0, 3);
}
export function aliveEnemies(G) { return G.combat.enemies.filter((e) => !e.dead); }
export function currentTarget(G) {
  const c = G.combat;
  if (c.enemies[c.target] && !c.enemies[c.target].dead) return c.enemies[c.target];
  const first = c.enemies.findIndex((e) => !e.dead);
  c.target = Math.max(0, first);
  return c.enemies[c.target];
}
export function drawCards(G, n) {
  const c = G.combat;
  for (let i = 0; i < n; i++) {
    if (!c.drawPile.length) {
      if (!c.discard.length) return;
      c.drawPile = G.rng.shuffle(c.discard); c.discard = [];
      log(G, "Discard shuffled into the deck.");
    }
    if (c.hand.length >= 10) { c.discard.push(c.drawPile.pop()); continue; }
    const card = c.drawPile.pop();
    card.drawnAt = G.time;
    c.hand.push(card);
  }
}
export function beginPlayerTurn(G, first = false) {
  const c = G.combat;
  c.turn++;
  c.cardsPlayedThisTurn = 0;
  if (!first && !G.relics.includes("barkshield")) c.block = 0;
  if (G.relics.includes("barkshield")) c.block = Math.min(c.block, 30);
  c.energy = c.maxEnergy + c.energyNext; c.energyNext = 0;
  if (c.powers.ironbark) gainBlock(G, c.powers.ironbark);
  if (c.powers.plague) for (const e of aliveEnemies(G)) applyVenom(G, e, c.powers.plague);
  if (c.regen) healPlayer(G, c.regen);
  const drawN = 5 + (c.powers.overgrow || 0) + (first && G.relics.includes("glasslens") ? 1 : 0);
  drawCards(G, drawN);
  log(G, `Turn ${c.turn} — your move, gardener.`);
  G.fx({ type: "turn" });
}
export function gainBlock(G, amt) {
  G.combat.block += amt;
  G.fx({ type: "block", amt, x: 330, y: 330 });
}
export function healPlayer(G, amt) {
  const before = G.hp;
  G.hp = Math.min(G.maxhp, G.hp + amt);
  if (G.hp > before) G.fx({ type: "heal", amt: G.hp - before, x: 330, y: 300 });
}
export function applyVenom(G, e, amt) {
  e.venom += amt;
  G.fx({ type: "venom", amt, enemy: e });
}
export function damageEnemy(G, e, raw, opts = {}) {
  if (e.dead) return 0;
  let amt = raw;
  if (!opts.pierce) {
    if (e.vuln > 0) amt = Math.floor(amt * 1.5);
    const blocked = Math.min(e.block, amt);
    e.block -= blocked; amt -= blocked;
    if (blocked > 0) G.fx({ type: "enemyBlock", amt: blocked, enemy: e });
  }
  e.hp -= amt; e.flash = 0.18;
  G.fx({ type: "damage", amt, enemy: e, big: amt >= 18 });
  if (e.hp <= 0 && !e.dead) killEnemy(G, e);
  return amt;
}
function killEnemy(G, e) {
  e.dead = true; e.hp = 0;
  G.stats.kills++;
  G.fx({ type: "kill", enemy: e });
  log(G, `${e.name} is pruned!`);
  if (G.relics.includes("bloodrose")) { healPlayer(G, 4); drawCards(G, 1); }
}
export function damagePlayer(G, raw, attacker = null) {
  const c = G.combat;
  let amt = raw;
  if (G.weak > 0) { /* weak is on enemies; player weak tracked separately */ }
  if (c.playerWeak > 0) amt = Math.floor(amt * 0.75);
  if (c.playerVuln > 0) amt = Math.floor(amt * 1.5);
  const blocked = Math.min(c.block, amt);
  c.block -= blocked; amt -= blocked;
  if (blocked > 0) G.fx({ type: "blockHit", amt: blocked, x: 330, y: 330 });
  if (amt > 0) {
    G.hp -= amt; G.stats.damageTaken += amt;
    G.fx({ type: "playerDamage", amt, x: 330, y: 310 });
    if (attacker && G.relics.includes("sporecloak")) applyVenom(G, attacker, 2);
  }
  if (c.thorns > 0 && attacker && !attacker.dead) {
    damageEnemy(G, attacker, c.thorns, { pierce: true });
    log(G, `Thorns bite ${attacker.name} for ${c.thorns}.`);
  }
  return amt;
}
export function cardCost(G, inst) {
  const c = G.combat;
  let cost = cardDef(inst).cost;
  if (c && c.turn === 1 && G.relics.includes("moonseed")) cost = Math.max(0, cost - 1);
  return cost;
}
export function canPlay(G, inst) {
  const c = G.combat;
  return c && !c.busy && !c.over && cardCost(G, inst) <= c.energy;
}
export function playCard(G, handIndex) {
  const c = G.combat;
  const inst = c.hand[handIndex];
  if (!inst || !canPlay(G, inst)) return false;
  const def = cardDef(inst), fx = cardFx(inst);
  c.energy -= cardCost(G, inst);
  c.hand.splice(handIndex, 1);
  c.cardsPlayedThisTurn++;
  G.stats.cardsPlayed++;
  G.fx({ type: "cardPlayed", inst, def });
  applyCardFx(G, inst, fx);
  if (def.cost === 0 && c.powers.bloomheart) {
    drawCards(G, 1);
    if (c.powers.bloomheartBlock) gainBlock(G, c.powers.bloomheartBlock);
    log(G, "Bloomheart draws a card.");
  }
  if (G.relics.includes("stormbell") && c.cardsPlayedThisTurn % 3 === 0) {
    for (const e of aliveEnemies(G)) damageEnemy(G, e, 6);
    log(G, "The Storm Bell tolls — 6 to ALL!");
    G.fx({ type: "bell" });
  }
  if (fx.exhaust || def.type === "power") c.exhaust.push(inst);
  else c.discard.push(inst);
  checkCombatEnd(G);
  return true;
}
function applyCardFx(G, inst, fx) {
  const c = G.combat;
  const target = currentTarget(G);
  const str = c.str;
  let dealtToTarget = 0;
  if (fx.compost) {
    if (c.hand.length) {
      const idx = Math.floor(G.rng() * c.hand.length);
      const [gone] = c.hand.splice(idx, 1);
      c.exhaust.push(gone);
      log(G, `Composted ${cardDef(gone).name}.`);
    }
  }
  if (fx.dmgFromBlock) {
    dealtToTarget += damageEnemy(G, target, Math.max(fx.dmgFromBlock, c.block + (fx.blockBonus || 0)) + str);
  }
  if (fx.dmg) {
    const hits = fx.hits || 1;
    for (let h = 0; h < hits; h++) {
      const victim = fx.random ? G.rng.pick(aliveEnemies(G)) : currentTarget(G);
      if (!victim) break;
      let dmg = fx.dmg + str;
      if (fx.dmgIfVenom && victim.venom > 0) dmg += fx.dmgIfVenom;
      const wasAlive = !victim.dead;
      dealtToTarget += damageEnemy(G, victim, dmg);
      if (fx.goldOnKill && wasAlive && victim.dead) {
        G.gold += fx.goldOnKill; G.fx({ type: "gold", amt: fx.goldOnKill, x: 640, y: 200 });
      }
    }
  }
  if (fx.aoe) for (const e of aliveEnemies(G)) damageEnemy(G, e, fx.aoe + str);
  if (fx.venom && target && !target.dead) applyVenom(G, target, fx.venom);
  if (fx.venomEqDmg && target && !target.dead) applyVenom(G, target, Math.max(1, dealtToTarget));
  if (fx.aoeVenom) for (const e of aliveEnemies(G)) applyVenom(G, e, fx.aoeVenom);
  if (fx.doubleVenom && target) { applyVenom(G, target, target.venom); log(G, "Venom doubled!"); }
  if (fx.tripleVenom && target) { applyVenom(G, target, target.venom * 2); log(G, "Venom tripled!"); }
  if (fx.vuln && target && !target.dead) { target.vuln += fx.vuln; G.fx({ type: "status", label: "Vulnerable", enemy: target }); }
  if (fx.weak && target && !target.dead) { target.weak += fx.weak; G.fx({ type: "status", label: "Weak", enemy: target }); }
  if (fx.aoeWeak) for (const e of aliveEnemies(G)) e.weak += fx.aoeWeak;
  if (fx.block && !fx.power) gainBlock(G, fx.block);
  if (fx.draw) drawCards(G, fx.draw);
  if (fx.energy) c.energy += fx.energy;
  if (fx.energyNext) c.energyNext += fx.energyNext;
  if (fx.heal) healPlayer(G, fx.heal);
  if (fx.str) { c.str += fx.str; G.fx({ type: "status", label: `+${fx.str} Strength`, x: 330, y: 280 }); }
  if (fx.thorns) { c.thorns += fx.thorns; G.fx({ type: "status", label: `+${fx.thorns} Thorns`, x: 330, y: 280 }); }
  if (fx.regen) c.regen += fx.regen;
  if (fx.power) {
    c.powers[fx.power] = (c.powers[fx.power] || 0) + (fx.power === "overgrow" || fx.power === "bloomheart" ? 1 : fx.amt);
    if (fx.power === "ironbark") c.powers.ironbark = fx.amt;
    if (fx.power === "bloomheart" && fx.block) c.powers.bloomheartBlock = 3;
    if (fx.power === "plague") c.powers.plague = fx.amt;
    log(G, `${cardDef(inst).name} takes root.`);
  }
}
// Enemy phase runs as a timed queue so the player watches intents resolve.
export function endPlayerTurn(G) {
  const c = G.combat;
  if (c.busy || c.over) return;
  c.discard.push(...c.hand); c.hand = [];
  c.busy = true;
  G.queue = [];
  for (const e of aliveEnemies(G)) {
    G.queue.push({ wait: 0.45, run: () => enemyAct(G, e) });
  }
  G.queue.push({ wait: 0.4, run: () => finishRound(G) });
}
function enemyAct(G, e) {
  const c = G.combat;
  if (e.dead || c.over) return;
  // Venom ticks at the start of the enemy's action, through Block.
  if (e.venom > 0) {
    damageEnemy(G, e, e.venom, { pierce: true });
    log(G, `Venom burns ${e.name} for ${e.venom}.`);
    e.venom = Math.max(0, e.venom - 1);
    if (e.dead) { checkCombatEnd(G); return; }
  }
  const intent = e.intent;
  e.lunge = 1;
  if (intent.type === "attack") {
    const hits = intent.hits || 1;
    for (let h = 0; h < hits; h++) {
      let dmg = intent.amt + e.str;
      if (e.weak > 0) dmg = Math.floor(dmg * 0.75);
      damagePlayer(G, dmg, e);
      if (e.dead) break;
    }
    log(G, `${e.name} attacks${hits > 1 ? ` ${hits} times` : ""}!`);
  } else if (intent.type === "block") {
    e.block += intent.amt;
    G.fx({ type: "enemyBlock", amt: intent.amt, enemy: e });
    log(G, `${e.name} hardens its bark (+${intent.amt} Block).`);
  } else if (intent.type === "buff") {
    const amt = parseInt((intent.label || "").match(/\d+/)?.[0] || "2", 10);
    e.str = Math.min(6, e.str + amt);
    G.fx({ type: "status", label: `+${amt} Strength`, enemy: e });
    log(G, `${e.name} grows stronger (+${amt} Strength).`);
  } else if (intent.type === "debuff") {
    if (intent.label.includes("Weak")) c.playerWeak = (c.playerWeak || 0) + (intent.label.includes("2") ? 2 : 1);
    if (intent.label.includes("Vuln")) c.playerVuln = (c.playerVuln || 0) + (intent.label.includes("Vuln 2") ? 2 : 1);
    G.fx({ type: "status", label: intent.label, x: 330, y: 280 });
    log(G, `${e.name} afflicts you: ${intent.label}.`);
  } else if (intent.type === "summon") {
    if (aliveEnemies(G).length < 3) {
      const wisp = spawnEnemy(G.rng, "sporewisp", G.floor, G.ascension);
      nextIntent(wisp, G.floor, G.ascension);
      c.enemies.push(wisp);
      layoutEnemies(c.enemies.filter((x) => !x.dead).concat(c.enemies.filter((x) => x.dead)));
      layoutEnemies(aliveEnemies(G));
      log(G, `${e.name} shakes loose a Spore Wisp!`);
      G.fx({ type: "summon", enemy: wisp });
    } else {
      e.str += 2; log(G, `${e.name} feeds on its brood (+2 Strength).`);
    }
  }
  nextIntent(e, G.floor, G.ascension);
  checkCombatEnd(G);
}
function finishRound(G) {
  const c = G.combat;
  if (c.over) return;
  for (const e of c.enemies) {
    if (e.vuln > 0) e.vuln--;
    if (e.weak > 0) e.weak--;
    e.block = 0;
  }
  if (c.playerWeak > 0) c.playerWeak--;
  if (c.playerVuln > 0) c.playerVuln--;
  c.busy = false;
  beginPlayerTurn(G);
}
export function checkCombatEnd(G) {
  const c = G.combat;
  if (!c || c.over) return;
  if (G.hp <= 0) { c.over = true; G.onDefeat(); return; }
  if (aliveEnemies(G).length === 0) {
    c.over = true;
    G.onVictory(c.nodeType);
  }
}
export function usePotion(G, index) {
  const c = G.combat;
  const id = G.potions[index];
  if (!id || !c || c.busy || c.over) return false;
  G.potions.splice(index, 1);
  if (id === "sunpotion") c.energy += 2;
  else if (id === "healpotion") healPlayer(G, 18);
  else if (id === "venompotion") for (const e of aliveEnemies(G)) applyVenom(G, e, 10);
  else if (id === "blockpotion") gainBlock(G, 16);
  else if (id === "strengthpotion") c.str += 3;
  G.fx({ type: "potion", id });
  log(G, "Potion used.");
  checkCombatEnd(G);
  return true;
}
export { cardInstance };
