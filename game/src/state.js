// Run state: the hero, the deck, the branching sky-map and which screen
// is showing. Combat lives in combat.js; this file owns everything that
// persists between rooms.
import { RUN } from './config.js';
import { STARTER_DECK } from './cards.js';
import { makeRng, randInt, weightedPick } from './random.js';

let uid = 1;
export function makeCard(id, upgraded = false) {
  return { uid: uid++, id, upgraded };
}

export const NODE = {
  fight:  { label: 'Storm Stop', icon: '⚔' },
  elite:  { label: 'Elite Siding', icon: '☠' },
  rest:   { label: 'Warm Waiting Room', icon: '☕' },
  shop:   { label: 'Night Market', icon: '✦' },
  event:  { label: 'Strange Platform', icon: '?' },
  treasure:{ label: 'Lost Luggage', icon: '✉' },
  boss:   { label: 'Eclipse Terminus', icon: '☾' },
};

// A branching map: `floors` rows of stations, edges only to the row above
// (same column or one aside), so every route is a real choice and every
// route ends at the boss. Row 0 is always a fight; a rest sits before the
// boss; elites never appear in the first three rows.
export function generateMap(rng) {
  const rows = [];
  for (let floor = 0; floor < RUN.floors; floor++) {
    const row = [];
    for (let col = 0; col < RUN.mapWidth; col++) {
      let kind;
      if (floor === RUN.floors - 1) kind = col === 2 ? 'boss' : 'none';
      else if (floor === 0) kind = 'fight';
      else if (floor === RUN.floors - 2) kind = 'rest';
      else if (floor === 7) kind = col % 2 ? 'treasure' : 'fight';
      else {
        kind = weightedPick(rng, [
          [46, 'fight'], [14, 'event'], [12, 'rest'], [12, 'shop'],
          [floor >= 3 ? 13 : 0, 'elite'], [3, 'treasure'],
        ]);
      }
      row.push({ floor, col, kind, next: [], visited: false });
    }
    rows.push(row);
  }
  for (let floor = 0; floor < RUN.floors - 1; floor++) {
    for (const node of rows[floor]) {
      if (node.kind === 'none') continue;
      const targets = rows[floor + 1].filter(
        (n) => n.kind !== 'none' && Math.abs(n.col - node.col) <= 1,
      );
      // always keep the straight-ahead edge, add diagonals by chance
      for (const t of targets) {
        if (t.col === node.col || rng() < 0.55) node.next.push(t);
      }
      if (!node.next.length) {
        // edge columns before the boss row: bend the track to the terminus
        const any = rows[floor + 1].filter((n) => n.kind !== 'none')
          .sort((a, b) => Math.abs(a.col - node.col) - Math.abs(b.col - node.col))[0];
        if (any) node.next.push(any);
      }
    }
    // every station above must be reachable from somewhere below
    for (const node of rows[floor + 1]) {
      if (node.kind === 'none') continue;
      const reached = rows[floor].some((n) => n.next.includes(node));
      if (!reached) {
        const below = rows[floor]
          .filter((n) => n.kind !== 'none')
          .sort((a, b) => Math.abs(a.col - node.col) - Math.abs(b.col - node.col))[0];
        if (below && !below.next.includes(node)) below.next.push(node);
      }
    }
  }
  return rows;
}

export function newRun(seed) {
  const rng = makeRng(seed);
  return {
    seed,
    rng,
    screen: 'title', // title | map | combat | reward | rest | shop | event | treasure | victory | defeat
    hp: RUN.heroHp,
    maxHp: RUN.heroHp,
    gold: RUN.startGold,
    deck: STARTER_DECK.map((id) => makeCard(id)),
    relics: [],
    map: generateMap(rng),
    current: null,      // node the hero stands on (null = before row 0)
    floor: 0,
    fightsWon: 0,
    cardsPlayed: 0,
    message: '',
    reward: null,       // { cards: [ids], gold, relic }
    shopStock: null,
    eventState: null,
    startedAt: Date.now(),
  };
}

export function reachableNodes(run) {
  if (!run.current) return run.map[0].filter((n) => n.kind !== 'none');
  return run.current.next;
}

export function goldReward(rng, kind, relics) {
  const base = kind === 'elite' ? randInt(rng, 28, 40)
    : kind === 'boss' ? 0
    : randInt(rng, 12, 22);
  return relics.includes('mooncoin') ? Math.round(base * 1.25) : base;
}
