// Card pool for Glasshouse of Thorns: four archetypes that interlock.
// thorn = block that bites back · bloom = draw/energy engine
// venom = stacking poison · sun = strength and heavy hits
// fx keys are interpreted by combat.js applyCardFx().
// dmg/hits/aoe: damage · block · draw · energy · venom/vuln/weak: enemy status
// str/thorns/regen: player status · heal · exhaust: card leaves the combat
export const ARCH = {
  thorn: { name: "Thorn", color: "#7ec850", dark: "#2c5a24" },
  bloom: { name: "Bloom", color: "#ff9ecb", dark: "#7a2c54" },
  venom: { name: "Venom", color: "#b6e34d", dark: "#4a6216" },
  sun:   { name: "Sun",   color: "#ffc94d", dark: "#8a5a10" },
  basic: { name: "Gardener", color: "#cfd8c8", dark: "#4c5a4a" },
};
export const RARITY = {
  basic:    { frame: "#8a9a84", label: "Starter" },
  common:   { frame: "#b9c4b2", label: "Common" },
  uncommon: { frame: "#57b7d6", label: "Uncommon" },
  rare:     { frame: "#f2b63c", label: "Rare" },
};
// [id, name, cost, type, rarity, arch, art, text, fx, upgradedText, upgradedFx]
const C = (id, name, cost, type, rarity, arch, art, text, fx, upText, upFx) =>
  ({ id, name, cost, type, rarity, arch, art, text, fx, upText, upFx });
export const CARDS = {};
for (const c of [
  C("prune", "Prune", 1, "attack", "basic", "basic", "shears",
    "Deal 7 damage.", { dmg: 7 }, "Deal 10 damage.", { dmg: 10 }),
  C("hedge", "Hedge Wall", 1, "skill", "basic", "basic", "hedge",
    "Gain 5 Block.", { block: 5 }, "Gain 8 Block.", { block: 8 }),
  C("seedling", "Seedling", 0, "skill", "basic", "bloom", "sprout",
    "Draw 1 card.", { draw: 1 }, "Draw 2 cards.", { draw: 2 }),

  // ---- Thorn: block, thorns, punish attackers ----
  C("bramble", "Bramble Guard", 1, "skill", "common", "thorn", "bramble",
    "Gain 7 Block. Gain 2 Thorns.", { block: 7, thorns: 2 },
    "Gain 10 Block. Gain 3 Thorns.", { block: 10, thorns: 3 }),
  C("thicket", "Thicket", 2, "skill", "common", "thorn", "thicket",
    "Gain 13 Block.", { block: 13 }, "Gain 18 Block.", { block: 18 }),
  C("briarlash", "Briar Lash", 1, "attack", "common", "thorn", "lash",
    "Deal 4 damage twice. Gain 3 Block.", { dmg: 4, hits: 2, block: 3 },
    "Deal 6 damage twice. Gain 4 Block.", { dmg: 6, hits: 2, block: 4 }),
  C("ironbark", "Ironbark", 1, "power", "uncommon", "thorn", "bark",
    "At the start of your turn, gain 4 Block.", { power: "ironbark", amt: 4 },
    "At the start of your turn, gain 6 Block.", { power: "ironbark", amt: 6 }),
  C("thorncrown", "Thorn Crown", 2, "power", "uncommon", "thorn", "crown",
    "Gain 5 Thorns. Attackers take Thorns damage.", { thorns: 5 },
    "Gain 8 Thorns.", { thorns: 8 }),
  C("rootwall", "Rootwall Requiem", 3, "skill", "rare", "thorn", "roots",
    "Gain 22 Block. Gain 4 Thorns. Draw 1.", { block: 22, thorns: 4, draw: 1 },
    "Gain 30 Block. Gain 6 Thorns. Draw 1.", { block: 30, thorns: 6, draw: 1 }),
  C("riposte", "Verdant Riposte", 1, "attack", "uncommon", "thorn", "riposte",
    "Deal damage equal to your Block (min 5).", { dmgFromBlock: 5 },
    "Deal damage equal to your Block + 6.", { dmgFromBlock: 5, blockBonus: 6 }),

  // ---- Bloom: draw, energy, exhaust synergies ----
  C("pollinate", "Pollinate", 0, "skill", "common", "bloom", "pollen",
    "Draw 2 cards. Exhaust.", { draw: 2, exhaust: 1 },
    "Draw 3 cards. Exhaust.", { draw: 3, exhaust: 1 }),
  C("photosyn", "Photosynthesis", 1, "skill", "common", "bloom", "leaf",
    "Gain 2 Energy. Exhaust.", { energy: 2, exhaust: 1 },
    "Gain 2 Energy. Draw 1. Exhaust.", { energy: 2, draw: 1, exhaust: 1 }),
  C("petaldance", "Petal Dance", 1, "attack", "common", "bloom", "petals",
    "Deal 3 damage to ALL enemies. Draw 1.", { aoe: 3, draw: 1 },
    "Deal 5 damage to ALL enemies. Draw 1.", { aoe: 5, draw: 1 }),
  C("overgrow", "Overgrow", 2, "power", "uncommon", "bloom", "vine",
    "Draw 1 extra card each turn.", { power: "overgrow", amt: 1 },
    "Draw 1 extra card each turn. Gain 1 Energy now.", { power: "overgrow", amt: 1, energy: 1 }),
  C("bloomheart", "Bloomheart", 2, "power", "rare", "bloom", "heartbloom",
    "Whenever you play a 0-cost card, draw 1.", { power: "bloomheart", amt: 1 },
    "Whenever you play a 0-cost card, draw 1 and gain 3 Block.", { power: "bloomheart", amt: 1, block: 3 }),
  C("wildseed", "Wildseed Volley", 1, "attack", "uncommon", "bloom", "seeds",
    "Deal 2 damage 4 times to random enemies.", { dmg: 2, hits: 4, random: 1 },
    "Deal 3 damage 4 times to random enemies.", { dmg: 3, hits: 4, random: 1 }),
  C("compost", "Compost", 1, "skill", "uncommon", "bloom", "compost",
    "Exhaust a card in hand. Gain 2 Energy, draw 2.", { compost: 1, energy: 2, draw: 2 },
    "Exhaust a card in hand. Gain 2 Energy, draw 3.", { compost: 1, energy: 2, draw: 3 }),

  // ---- Venom: poison stacks, weaken, execute ----
  C("nightshade", "Nightshade Dart", 1, "attack", "common", "venom", "dart",
    "Deal 4 damage. Apply 4 Venom.", { dmg: 4, venom: 4 },
    "Deal 6 damage. Apply 6 Venom.", { dmg: 6, venom: 6 }),
  C("sporecloud", "Spore Cloud", 1, "skill", "common", "venom", "spores",
    "Apply 3 Venom to ALL enemies.", { aoeVenom: 3 },
    "Apply 5 Venom to ALL enemies.", { aoeVenom: 5 }),
  C("withering", "Withering Touch", 1, "skill", "common", "venom", "wither",
    "Apply 2 Weak and 2 Vulnerable.", { weak: 2, vuln: 2 },
    "Apply 3 Weak and 3 Vulnerable.", { weak: 3, vuln: 3 }),
  C("catalyst", "Catalyst Bloom", 1, "skill", "uncommon", "venom", "catalyst",
    "Double an enemy's Venom. Exhaust.", { doubleVenom: 1, exhaust: 1 },
    "Triple an enemy's Venom. Exhaust.", { tripleVenom: 1, exhaust: 1 }),
  C("venomfang", "Venomfang Shears", 2, "attack", "uncommon", "venom", "fang",
    "Deal 8 damage. Apply Venom equal to damage dealt.", { dmg: 8, venomEqDmg: 1 },
    "Deal 11 damage. Apply Venom equal to damage dealt.", { dmg: 11, venomEqDmg: 1 }),
  C("plaguegarden", "Plague Garden", 3, "power", "rare", "venom", "plague",
    "At the start of your turn, apply 3 Venom to ALL.", { power: "plague", amt: 3 },
    "At the start of your turn, apply 5 Venom to ALL.", { power: "plague", amt: 5 }),
  C("execute", "Deadhead", 2, "attack", "rare", "venom", "deadhead",
    "Deal 10 damage. If the enemy has Venom, deal 10 more.", { dmg: 10, dmgIfVenom: 10 },
    "Deal 14 damage. If the enemy has Venom, deal 14 more.", { dmg: 14, dmgIfVenom: 14 }),

  // ---- Sun: strength, big hits, healing light ----
  C("sunblade", "Sunblade Arc", 2, "attack", "common", "sun", "sunblade",
    "Deal 14 damage.", { dmg: 14 }, "Deal 19 damage.", { dmg: 19 }),
  C("dawnlight", "Dawnlight", 1, "skill", "common", "sun", "dawn",
    "Heal 5 HP. Gain 5 Block. Exhaust.", { heal: 5, block: 5, exhaust: 1 },
    "Heal 8 HP. Gain 7 Block. Exhaust.", { heal: 8, block: 7, exhaust: 1 }),
  C("solarflare", "Solar Flare", 2, "attack", "uncommon", "sun", "flare",
    "Deal 9 damage to ALL enemies. Apply 1 Weak.", { aoe: 9, aoeWeak: 1 },
    "Deal 12 damage to ALL enemies. Apply 2 Weak.", { aoe: 12, aoeWeak: 2 }),
  C("sunforged", "Sunforged Grip", 1, "power", "uncommon", "sun", "grip",
    "Gain 2 Strength.", { str: 2 }, "Gain 3 Strength.", { str: 3 }),
  C("zenith", "Zenith Strike", 3, "attack", "rare", "sun", "zenith",
    "Deal 26 damage. Gain 1 Strength.", { dmg: 26, str: 1 },
    "Deal 34 damage. Gain 2 Strength.", { dmg: 34, str: 2 }),
  C("second_dawn", "Second Dawn", 2, "skill", "rare", "sun", "seconddawn",
    "Heal 12 HP. Draw 2. Exhaust.", { heal: 12, draw: 2, exhaust: 1 },
    "Heal 16 HP. Draw 3. Exhaust.", { heal: 16, draw: 3, exhaust: 1 }),
  C("emberpetal", "Ember Petal", 0, "attack", "common", "sun", "ember",
    "Deal 5 damage. Exhaust.", { dmg: 5, exhaust: 1 },
    "Deal 8 damage. Exhaust.", { dmg: 8, exhaust: 1 }),

  // ---- Cross-archetype glue ----
  C("graft", "Grafting Knife", 1, "attack", "uncommon", "basic", "graft",
    "Deal 7 damage. If it kills, gain 25 gold.", { dmg: 7, goldOnKill: 25 },
    "Deal 10 damage. If it kills, gain 40 gold.", { dmg: 10, goldOnKill: 40 }),
  C("rainbarrel", "Rain Barrel", 1, "skill", "uncommon", "basic", "rain",
    "Gain 6 Block. Next turn gain 1 Energy.", { block: 6, energyNext: 1 },
    "Gain 9 Block. Next turn gain 1 Energy. Draw 1.", { block: 9, energyNext: 1, draw: 1 }),
  C("glassshard", "Glass Shard", 0, "attack", "uncommon", "basic", "shard",
    "Deal 4 damage. Draw 1. Exhaust.", { dmg: 4, draw: 1, exhaust: 1 },
    "Deal 6 damage. Draw 1. Exhaust.", { dmg: 6, draw: 1, exhaust: 1 }),
  C("oldroot", "Old Root Memory", 2, "power", "rare", "basic", "oldroot",
    "Gain 1 Strength, 2 Thorns and 1 Regen.", { str: 1, thorns: 2, regen: 1 },
    "Gain 2 Strength, 3 Thorns and 2 Regen.", { str: 2, thorns: 3, regen: 2 }),
]) CARDS[c.id] = c;

export const STARTER_DECK = [
  "prune", "prune", "prune", "prune", "prune",
  "hedge", "hedge", "hedge", "hedge", "seedling",
];
export function cardInstance(id, up = false) { return { id, up }; }
export function cardDef(inst) { return CARDS[inst.id]; }
export function cardFx(inst) { const d = CARDS[inst.id]; return inst.up ? d.upFx : d.fx; }
export function cardText(inst) { const d = CARDS[inst.id]; return inst.up ? d.upText : d.text; }
export function cardName(inst) { const d = CARDS[inst.id]; return d.name + (inst.up ? "+" : ""); }
export function draftPool() {
  return Object.values(CARDS).filter((c) => c.rarity !== "basic");
}
export function rollCardChoices(rng, n = 3, rareBoost = 0, biasArch = []) {
  const pool = draftPool();
  const out = [];
  let guard = 0;
  while (out.length < n && guard++ < 200) {
    const roll = rng();
    const rarity = roll < 0.08 + rareBoost ? "rare" : roll < 0.42 + rareBoost ? "uncommon" : "common";
    let cands = pool.filter((c) => c.rarity === rarity);
    // Drafts lean toward archetypes already in the deck, so synergy
    // cards are real choices instead of dead picks.
    if (biasArch.length && rng.chance(0.55)) {
      const biased = cands.filter((c) => biasArch.includes(c.arch));
      if (biased.length) cands = biased;
    }
    const cand = rng.pick(cands);
    if (cand && !out.includes(cand.id)) out.push(cand.id);
  }
  return out;
}
export function cardPrice(def, rng) {
  const base = { common: 48, uncommon: 78, rare: 145, basic: 30 }[def.rarity];
  return Math.round(base * (0.9 + rng() * 0.25));
}
