// Branching spire map: 15 floors, three light-zones, one boss at the crown.
// Node types: combat, elite, event, shop, rest, treasure, boss.
export const NODE_META = {
  combat:   { icon: "⚔", label: "Combat", color: "#e8e3d5" },
  elite:    { icon: "☠", label: "Elite — relic reward", color: "#ff7a5c" },
  event:    { icon: "?", label: "Strange Event", color: "#c9a6ff" },
  shop:     { icon: "◉", label: "Merchant", color: "#ffd166" },
  rest:     { icon: "✿", label: "Rest / Upgrade", color: "#8fe3a8" },
  treasure: { icon: "✦", label: "Treasure", color: "#ffe98a" },
  boss:     { icon: "♛", label: "The First Gardener", color: "#ff5c7a" },
};
export const ZONES = [
  { name: "I · The Verdant Galleries", hue: 145 },
  { name: "II · The Amber Conservatory", hue: 38 },
  { name: "III · The Moonlit Crown", hue: 225 },
];
export function zoneForFloor(floor) { return ZONES[Math.min(2, Math.floor((floor - 1) / 5))]; }

export function generateMap(rng) {
  const rows = [];
  const FLOORS = 15;
  for (let f = 1; f <= FLOORS; f++) {
    if (f === FLOORS) { rows.push([{ floor: f, col: 1.5, type: "boss", next: [], visited: false }]); continue; }
    if (f === FLOORS - 1) {
      rows.push([0, 1, 2, 3].map((col) => ({ floor: f, col, type: "rest", next: [0], visited: false })));
      continue;
    }
    const cols = f === 1 ? [0, 1, 2, 3] : [0, 1, 2, 3].filter(() => rng.chance(0.88));
    if (cols.length < 3) cols.push(1, 2);
    const row = [...new Set(cols)].sort().map((col) => {
      let type = "combat";
      const roll = rng();
      if (f === 1) type = "combat";
      else if (f === 8 && col % 2 === 0) type = "treasure";
      else if (roll < 0.14 && f >= 4) type = "elite";
      else if (roll < 0.30) type = "event";
      else if (roll < 0.42) type = "shop";
      else if (roll < 0.54 && f >= 3) type = "rest";
      else if (roll < 0.58) type = "treasure";
      return { floor: f, col, type, next: [], visited: false };
    });
    rows.push(row);
  }
  // Wire edges: each node links to the 1-2 nearest nodes on the next floor,
  // and every next-floor node gets at least one incoming edge.
  for (let f = 0; f < FLOORS - 1; f++) {
    const cur = rows[f], nxt = rows[f + 1];
    for (const node of cur) {
      const sorted = nxt.map((n, i) => ({ i, d: Math.abs(n.col - node.col) }))
        .sort((a, b) => a.d - b.d);
      node.next = [sorted[0].i];
      if (sorted[1] && sorted[1].d <= 1 && rng.chance(0.65)) node.next.push(sorted[1].i);
    }
    nxt.forEach((n, i) => {
      if (!cur.some((c) => c.next.includes(i))) {
        const nearest = cur.reduce((best, c) =>
          Math.abs(c.col - n.col) < Math.abs(best.col - n.col) ? c : best, cur[0]);
        nearest.next.push(i);
      }
    });
  }
  return rows;
}
export function reachableNodes(map, pos) {
  if (!pos) return map[0].map((node, i) => ({ node, row: 0, idx: i }));
  const cur = map[pos.row][pos.idx];
  return cur.next.map((i) => ({ node: map[pos.row + 1][i], row: pos.row + 1, idx: i }));
}
