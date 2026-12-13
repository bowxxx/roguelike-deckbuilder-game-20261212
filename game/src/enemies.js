// Sky-route troublemakers. Each enemy has a move list; combat.js picks the
// next intent from it (never the same buff twice in a row) and shows it
// above the enemy's head before it happens, so every turn is a plan.
// Move kinds: attack (dmg x hits), block, buff (strength), debuff
// (weak/vuln on the hero), summon-free by design: the train is small.
export const ENEMIES = {
  sprite:  { name: 'Storm Sprite', hp: [24, 30], shape: 'sprite', tint: '#4ea8de', scale: 0.9,
             moves: [ { kind: 'attack', dmg: 6 }, { kind: 'attack', dmg: 4, hits: 2 }, { kind: 'debuff', weak: 1 } ] },
  imp:     { name: 'Ink Imp', hp: [20, 26], shape: 'imp', tint: '#9b5de5', scale: 0.85,
             moves: [ { kind: 'attack', dmg: 7 }, { kind: 'debuff', vuln: 1 }, { kind: 'attack', dmg: 5 } ] },
  golem:   { name: 'Toll Golem', hp: [40, 48], shape: 'golem', tint: '#b08968', scale: 1.15,
             moves: [ { kind: 'attack', dmg: 10 }, { kind: 'block', block: 10 }, { kind: 'attack', dmg: 8 } ] },
  crow:    { name: 'Post Crow', hp: [28, 34], shape: 'crow', tint: '#3a4a6b', scale: 0.95,
             moves: [ { kind: 'attack', dmg: 5, hits: 2 }, { kind: 'buff', strength: 2 }, { kind: 'attack', dmg: 9 } ] },
  kettle:  { name: 'Runaway Kettle', hp: [36, 42], shape: 'kettle', tint: '#e4572e', scale: 1.0,
             moves: [ { kind: 'attack', dmg: 9 }, { kind: 'attack', dmg: 11 }, { kind: 'block', block: 8 } ] },
  moth:    { name: 'Lantern Moth', hp: [30, 38], shape: 'moth', tint: '#f4d35e', scale: 0.95,
             moves: [ { kind: 'debuff', weak: 2 }, { kind: 'attack', dmg: 8 }, { kind: 'attack', dmg: 6, hits: 2 } ] },
  // elites
  conductor:{ name: 'The Pale Conductor', hp: [78, 86], shape: 'conductor', tint: '#e8e3d9', scale: 1.12, elite: true,
             moves: [ { kind: 'attack', dmg: 12 }, { kind: 'debuff', vuln: 2 }, { kind: 'attack', dmg: 7, hits: 2 }, { kind: 'buff', strength: 2 } ] },
  engine:  { name: 'Rogue Engine No.9', hp: [88, 98], shape: 'engine', tint: '#6b705c', scale: 1.18, elite: true,
             moves: [ { kind: 'attack', dmg: 11 }, { kind: 'block', block: 14 }, { kind: 'attack', dmg: 6, hits: 3 } ] },
  // boss
  postmaster:{ name: 'THE ECLIPSE POSTMASTER', hp: [150, 150], shape: 'postmaster', tint: '#2b2d5c', scale: 1.22, boss: true,
             moves: [ { kind: 'attack', dmg: 14 }, { kind: 'debuff', weak: 2, vuln: 1 }, { kind: 'attack', dmg: 8, hits: 3 },
                      { kind: 'buff', strength: 3 }, { kind: 'block', block: 18 }, { kind: 'attack', dmg: 18 } ] },
};

// Encounter tables by depth: early floors are gentle, late floors bite.
export function encounterFor(rng, floor, kind) {
  if (kind === 'boss') return ['postmaster'];
  if (kind === 'elite') return [floor % 2 ? 'conductor' : 'engine'];
  const early = [['sprite'], ['imp', 'imp'], ['crow'], ['sprite', 'imp']];
  const mid = [['golem'], ['kettle', 'sprite'], ['moth', 'crow'], ['imp', 'imp', 'imp'], ['kettle']];
  const late = [['golem', 'moth'], ['crow', 'crow'], ['kettle', 'imp'], ['golem', 'sprite'], ['moth', 'moth']];
  const table = floor <= 4 ? early : floor <= 9 ? mid : late;
  return table[Math.floor(rng() * table.length)];
}

export const RELICS = {
  brasskey:  { name: 'Brass Sorting Key', icon: 'key', text: 'Start each combat with 6 Block.' },
  thermos2:  { name: 'Everfull Thermos', icon: 'cocoa', text: 'Heal 4 HP after each combat.' },
  starstamp: { name: 'Star Stamp', icon: 'stamp', text: 'Your first attack each combat deals +4.' },
  mooncoin:  { name: 'Moon Coin', icon: 'moon', text: 'Gain 25% more gold.' },
  waxseal:   { name: 'Wax Seal of Dawn', icon: 'seal', text: '+1 Energy on the first turn of combat.' },
  satchel2:  { name: 'Bottomless Satchel', icon: 'sacks', text: 'Draw 1 extra card on turn one.' },
  bell2:     { name: 'Tiny Station Bell', icon: 'bell', text: 'Enemies start combat with 1 Weak.' },
  comet2:    { name: 'Pocket Comet', icon: 'comet', text: 'Start each combat with 2 Strength.' },
};
