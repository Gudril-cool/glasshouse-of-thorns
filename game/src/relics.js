// Relics (grafts) and potions: passive rules that bend a run's plan.
export const RELICS = {
  wateringcan: { name: "Copper Watering Can", icon: "🫖", rarity: "common",
    text: "Heal 6 HP after every combat." },
  sunprism: { name: "Sun Prism", icon: "◆", rarity: "rare",
    text: "Gain 1 extra Energy every turn." },
  thornseed: { name: "Thornseed Heart", icon: "♥", rarity: "uncommon",
    text: "Start each combat with 3 Thorns." },
  venomvial: { name: "Venom Vial", icon: "⚗", rarity: "uncommon",
    text: "Start each combat: apply 4 Venom to ALL enemies." },
  glasslens: { name: "Glass Lens", icon: "◎", rarity: "common",
    text: "Draw 1 extra card on turn 1 of each combat." },
  goldenrake: { name: "Golden Rake", icon: "♆", rarity: "common",
    text: "Gain 25% more gold from combat." },
  barkshield: { name: "Bark Aegis", icon: "🛡", rarity: "uncommon",
    text: "Your Block does not expire at turn start (max 30 kept)." },
  bloodrose: { name: "Blood Rose", icon: "✿", rarity: "rare",
    text: "Whenever an enemy dies, heal 4 HP and draw 1." },
  stormbell: { name: "Storm Bell", icon: "♪", rarity: "uncommon",
    text: "Every 3rd card you play each turn deals 6 to ALL." },
  moonseed: { name: "Moonseed", icon: "☾", rarity: "rare",
    text: "Cards cost 1 less on the first turn of each combat." },
  ironroot: { name: "Ironroot Charm", icon: "✚", rarity: "common",
    text: "Raise max HP by 12 and heal 12 (on pickup)." },
  sporecloak: { name: "Spore Cloak", icon: "❀", rarity: "uncommon",
    text: "When you take unblocked damage, apply 2 Venom to the attacker." },
};
export const POTIONS = {
  sunpotion: { name: "Sun Draught", icon: "☀", color: "#ffc94d", text: "Gain 2 Energy." },
  healpotion: { name: "Dew Flask", icon: "💧", color: "#6fd3e7", text: "Heal 18 HP." },
  venompotion: { name: "Venom Flask", icon: "☠", color: "#b6e34d", text: "Apply 10 Venom to ALL enemies." },
  blockpotion: { name: "Bark Tonic", icon: "🛡", color: "#8fe3a8", text: "Gain 16 Block." },
  strengthpotion: { name: "Ember Tonic", icon: "♨", color: "#ff8a5c", text: "Gain 3 Strength." },
};
export function rollRelic(rng, owned) {
  const pool = Object.keys(RELICS).filter((id) => !owned.includes(id));
  if (!pool.length) return null;
  const roll = rng();
  const rarity = roll < 0.22 ? "rare" : roll < 0.58 ? "uncommon" : "common";
  const cand = pool.filter((id) => RELICS[id].rarity === rarity);
  return rng.pick(cand.length ? cand : pool);
}
export function rollPotion(rng) { return rng.pick(Object.keys(POTIONS)); }

// Strange events: a choice, a price, a story beat.
export const EVENTS = [
  { id: "fountain", title: "The Weeping Fountain",
    body: "A marble gardener weeps clear water into a basin of coins. The water smells of rain and old summers.",
    choices: [
      { label: "Drink deeply", sub: "Heal 22 HP", fx: { heal: 22 } },
      { label: "Take the coins", sub: "Gain 85 gold, lose 6 HP", fx: { gold: 85, hp: -6 } },
      { label: "Leave an offering", sub: "Lose 40 gold, gain a relic", fx: { gold: -40, relic: 1 } },
    ] },
  { id: "shrine", title: "Shrine of Pruned Saints",
    body: "Stone hands hold shears above a bed of white roses. A plaque reads: WHAT IS CUT, GROWS BACK STRONGER.",
    choices: [
      { label: "Offer a card to the shears", sub: "Remove a random card, gain a rare card", fx: { removeRandom: 1, rareCard: 1 } },
      { label: "Pray for strength", sub: "Gain 6 max HP", fx: { maxhp: 6 } },
      { label: "Walk away", sub: "Nothing happens", fx: {} },
    ] },
  { id: "beehive", title: "The Amber Hive",
    body: "Bees the size of thumbs orbit a hive that hums in harmony. Honey drips, glowing faintly gold.",
    choices: [
      { label: "Harvest honey", sub: "Heal 14 HP, gain a potion", fx: { heal: 14, potion: 1 } },
      { label: "Smoke them out", sub: "Gain 70 gold, lose 9 HP", fx: { gold: 70, hp: -9 } },
    ] },
  { id: "mirror", title: "The Pollen Mirror",
    body: "Your reflection tends a garden you do not recognise. It holds up a card, then another, and waits.",
    choices: [
      { label: "Take its card", sub: "Add a random uncommon card", fx: { uncommonCard: 1 } },
      { label: "Shatter the mirror", sub: "Gain 55 gold", fx: { gold: 55 } },
      { label: "Step through", sub: "Lose 10 HP, gain a relic", fx: { hp: -10, relic: 1 } },
    ] },
  { id: "oldgardener", title: "The Old Gardener's Ghost",
    body: "\"I planted this spire,\" the ghost sighs, \"and it planted me. Take my tools, child. Finish the pruning.\"",
    choices: [
      { label: "Accept the tools", sub: "Upgrade 2 random cards", fx: { upgradeRandom: 2 } },
      { label: "Ask about the crown", sub: "Heal 10 HP, gain 45 gold", fx: { heal: 10, gold: 45 } },
    ] },
  { id: "seedvault", title: "The Seed Vault",
    body: "A thousand labelled drawers. One is warm. One is humming. One is very slightly open.",
    choices: [
      { label: "Open the warm drawer", sub: "Gain a rare card", fx: { rareCard: 1 } },
      { label: "Open the humming drawer", sub: "Gain 2 potions", fx: { potion: 2 } },
      { label: "Open the ajar drawer", sub: "Gain 95 gold, lose 7 HP", fx: { gold: 95, hp: -7 } },
    ] },
];
