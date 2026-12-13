// Enemies of the living glasshouse. Each has an intent pattern the player
// reads and plans around: attack / multi / block / buff / debuff / summon.
export const ENEMIES = {
  snapmaw: { name: "Snapmaw", kind: "snapmaw", hp: [34, 42], scale: 1.18,
    pattern: [
      { type: "attack", amt: 9 }, { type: "block", amt: 8 },
      { type: "attack", amt: 13 }, { type: "debuff", label: "Weak 1" },
    ] },
  thornback: { name: "Thornback Boar", kind: "thornback", hp: [40, 50], scale: 1.05,
    pattern: [
      { type: "attack", amt: 7, hits: 2 }, { type: "buff", label: "+2 Str" },
      { type: "attack", amt: 16 },
    ] },
  lunamoth: { name: "Luna Moth", kind: "moth", hp: [28, 36], scale: 0.92,
    pattern: [
      { type: "debuff", label: "Vuln 2" }, { type: "attack", amt: 8 },
      { type: "attack", amt: 6, hits: 2 }, { type: "block", amt: 10 },
    ] },
  terragolem: { name: "Terracotta Golem", kind: "golem", hp: [52, 64], scale: 1.08,
    pattern: [
      { type: "block", amt: 14 }, { type: "attack", amt: 12 },
      { type: "attack", amt: 18 }, { type: "buff", label: "+3 Str" },
    ] },
  sporewisp: { name: "Spore Wisp", kind: "wisp", hp: [24, 30], scale: 0.8,
    pattern: [
      { type: "attack", amt: 6 }, { type: "debuff", label: "Weak 1" },
      { type: "attack", amt: 10 },
    ] },
  vinespider: { name: "Vine Spider", kind: "spider", hp: [36, 46], scale: 1.0,
    pattern: [
      { type: "attack", amt: 5, hits: 3 }, { type: "block", amt: 9 },
      { type: "attack", amt: 14 },
    ] },
  huskknight: { name: "Husk Knight", kind: "knight", hp: [48, 58], scale: 1.05,
    pattern: [
      { type: "attack", amt: 11 }, { type: "block", amt: 12 },
      { type: "attack", amt: 8, hits: 2 }, { type: "buff", label: "+2 Str" },
    ] },
  orchidwitch: { name: "Orchid Witch", kind: "witch", hp: [42, 52], scale: 1.05,
    pattern: [
      { type: "debuff", label: "Weak 2" }, { type: "attack", amt: 13 },
      { type: "summon", label: "Summon Wisp" }, { type: "attack", amt: 9, hits: 2 },
    ] },
  // Elites: bigger, meaner patterns, drop a relic.
  bloomhorror: { name: "Bloom Horror", kind: "horror", hp: [88, 100], scale: 1.22, elite: true,
    pattern: [
      { type: "attack", amt: 14 }, { type: "debuff", label: "Vuln 2" },
      { type: "attack", amt: 8, hits: 3 }, { type: "buff", label: "+3 Str" },
      { type: "attack", amt: 22 },
    ] },
  glassstag: { name: "Glass Stag", kind: "stag", hp: [82, 94], scale: 1.18, elite: true,
    pattern: [
      { type: "block", amt: 18 }, { type: "attack", amt: 18 },
      { type: "attack", amt: 9, hits: 2 }, { type: "buff", label: "+2 Str" },
    ] },
  firstgardener: { name: "The First Gardener", kind: "gardener", hp: [188, 188], scale: 1.15, boss: true,
    pattern: [
      { type: "attack", amt: 16 }, { type: "summon", label: "Summon Wisp" },
      { type: "attack", amt: 10, hits: 3 }, { type: "debuff", label: "Weak 2 · Vuln 1" },
      { type: "buff", label: "+3 Str" }, { type: "attack", amt: 24 },
    ] },
};
export function encounterFor(rng, floor, nodeType) {
  if (nodeType === "boss") return ["firstgardener"];
  if (nodeType === "elite") return [rng.pick(["bloomhorror", "glassstag"])];
  const early = ["snapmaw", "sporewisp", "lunamoth"];
  const mid = ["snapmaw", "thornback", "lunamoth", "vinespider", "sporewisp"];
  const late = ["thornback", "terragolem", "huskknight", "orchidwitch", "vinespider", "lunamoth"];
  const pool = floor <= 4 ? early : floor <= 9 ? mid : late;
  const count = floor <= 2 ? 1 : floor >= 9 && rng.chance(0.18) ? 3 : rng.chance(0.48) ? 2 : 1;
  const out = [];
  for (let i = 0; i < count; i++) {
    let pick = rng.pick(pool);
    // Encounter budget: never two summoners or two block-walls at once.
    if ((pick === "orchidwitch" || pick === "terragolem") && out.includes(pick)) pick = "sporewisp";
    out.push(pick);
  }
  if (count === 3 && out.every((e) => e === "terragolem")) out[2] = "sporewisp";
  return out;
}
export function spawnEnemy(rng, id, floor, ascension = 0) {
  const d = ENEMIES[id];
  const scaleHp = (floor <= 4 ? 0.85 : 1) + Math.max(0, floor - 1) * 0.03 + ascension * 0.12;
  const hp = Math.round(rng.int(d.hp[0], d.hp[1]) * scaleHp);
  return {
    id, name: d.name, kind: d.kind, hp, maxhp: hp, block: 0,
    venom: 0, vuln: 0, weak: 0, str: 0,
    // Elites/boss open on their telegraphed first move; normals never
    // open with a summon or a buff the player cannot answer yet.
    step: d.elite || d.boss ? 0
      : Math.max(0, d.pattern.findIndex((m) => m.type === "attack" || m.type === "block")),
    intent: null, scale: d.scale, elite: !!d.elite, boss: !!d.boss,
    x: 0, y: 0, flash: 0, lunge: 0, dead: false, born: 0,
  };
}
export function nextIntent(enemy, floor, ascension = 0) {
  const d = ENEMIES[enemy.id];
  const base = d.pattern[enemy.step % d.pattern.length];
  enemy.step++;
  const bonus = Math.floor(Math.max(0, floor - 1) / 5) + ascension;
  const intent = { ...base };
  if (intent.type === "attack") intent.amt = Math.max(3, base.amt + bonus - (floor <= 3 ? 1 : 0));
  if (intent.type === "block") intent.amt = base.amt + bonus;
  enemy.intent = intent;
  return intent;
}
export function intentLabel(intent) {
  if (!intent) return "?";
  if (intent.type === "attack") return intent.hits > 1 ? `${intent.amt}×${intent.hits}` : `${intent.amt}`;
  if (intent.type === "block") return `${intent.amt}`;
  return intent.label || intent.type;
}
