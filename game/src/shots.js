// Screenshot staging: ?shot=cover|map|reward|boss arranges a real,
// mid-run game state (same code paths as play) so the four screenshots
// show the hand, energy, enemy intents, the map and the boss at a glance.
import { makeCard } from './state.js';
import { startCombat } from './combat.js';
import { ENEMIES } from './enemies.js';

function stagedEnemy(id, slot, hp, intent) {
  const def = ENEMIES[id];
  return {
    id, def, slot, hp, maxHp: def.hp[1], block: 0, vuln: 0, weak: 0,
    poison: 0, strength: 0, intent, lastMove: 0, flash: 0, shake: 0, dead: false,
  };
}

function richDeck(run) {
  const extra = ['express', 'hailstorm', 'bellring', 'mooncoffee', 'strongarm',
    'sealofdoom', 'keepsake', 'cometpost', 'satchel', 'route', 'inkpot', 'twinstamp'];
  for (const id of extra) run.deck.push(makeCard(id, id === 'express'));
}

export function stageShot(shot, { newRun }) {
  const run = newRun(20261212);
  richDeck(run);
  run.relics = ['brasskey', 'starstamp', 'waxseal', 'mooncoin'];
  run.gold = 187;
  run.hp = 54;

  if (shot === 'map') {
    // walk a plausible route up the map so visited/reachable read clearly
    let node = run.map[0][2];
    for (let i = 0; i < 6 && node; i++) {
      node.visited = true;
      run.current = node;
      run.floor = node.floor + 1;
      node = node.next[Math.min(1, node.next.length - 1)] || node.next[0];
    }
    run.screen = 'map';
    return { run, combat: null };
  }

  if (shot === 'reward') {
    run.floor = 6;
    run.reward = { gold: 34, cards: ['cometpost', 'fullmoon', 'goldenkey'], relic: 'satchel2', boss: false };
    run.screen = 'reward';
    return { run, combat: null, mouse: { x: 640, y: 430 } };
  }

  if (shot === 'boss') {
    const node = run.map[14][2];
    node.visited = true;
    run.current = node;
    run.floor = 15;
    run.hp = 47;
    const combat = startCombat(run, node);
    combat.turn = 4;
    combat.energy = 3;
    combat.heroBlock = 13;
    combat.strength = 3;
    combat.hand = ['cometpost', 'aegis', 'mooncoffee', 'postmark', 'express']
      .map((id) => makeCard(id, id === 'express'));
    combat.enemies[0].hp = 121;
    combat.enemies[0].vuln = 2;
    combat.enemies[0].intent = { kind: 'attack', dmg: 8, hits: 3 };
    run.screen = 'combat';
    return { run, combat, selected: 0 };
  }

  // cover: a mid-fight against the Toll Golem and a Lantern Moth, one
  // card selected, intents up, energy full — the whole game in one frame.
  const node = { floor: 5, col: 2, kind: 'fight', next: [], visited: true };
  run.current = node;
  run.floor = 6;
  const combat = startCombat(run, node);
  // the photogenic pairing: Toll Golem winding up, Lantern Moth debuffing
  combat.enemies = [
    stagedEnemy('golem', 0, 31, { kind: 'attack', dmg: 11 }),
    stagedEnemy('moth', 1, 24, { kind: 'debuff', weak: 2 }),
  ];
  combat.enemies[0].vuln = 2;
  combat.enemies[1].weak = 1;
  combat.enemies[1].poison = 3;
  combat.hand = ['express', 'parcel', 'bellring', 'fling', 'mooncoffee']
    .map((id) => makeCard(id, id === 'express'));
  combat.energy = 3;
  combat.heroBlock = 8;
  combat.turn = 3;
  run.screen = 'combat';
  return { run, combat, selected: 0 };
}
