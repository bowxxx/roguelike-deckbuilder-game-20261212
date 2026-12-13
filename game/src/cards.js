// The Moonmail card catalogue. Every card is plain data; combat.js reads
// the effect fields, so new cards are one entry here and nothing else.
// Fields: dmg/hits (attack), block, draw, energy, heal, vuln/weak/poison
// (statuses on the target), strength/dexterity (on the hero), exhaust,
// ethereal (vanishes if unplayed), retain (stays in hand), target:
// 'enemy' | 'all' | 'self'. `up` overrides fields for the upgraded copy.
export const CARDS = {
  // ---- starter deck -------------------------------------------------------
  stamp:      { name: 'Wax Stamp', cost: 1, type: 'attack', rarity: 'starter', target: 'enemy', dmg: 6, icon: 'stamp',
                text: 'Deal {dmg} damage.', up: { dmg: 9 } },
  parcel:     { name: 'Padded Parcel', cost: 1, type: 'skill', rarity: 'starter', target: 'self', block: 7, icon: 'parcel',
                text: 'Gain {block} Block.', up: { block: 10 } },
  sort:       { name: 'Sort the Sacks', cost: 0, type: 'skill', rarity: 'starter', target: 'self', draw: 1, icon: 'sacks',
                text: 'Draw {draw} card.', up: { draw: 2 } },
  // ---- common -------------------------------------------------------------
  fling:      { name: 'Fling a Letter', cost: 0, type: 'attack', rarity: 'common', target: 'enemy', dmg: 4, icon: 'letter',
                text: 'Deal {dmg} damage.', up: { dmg: 6 } },
  twinstamp:  { name: 'Twin Stamps', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', dmg: 4, hits: 2, icon: 'stamp',
                text: 'Deal {dmg} damage twice.', up: { dmg: 5 } },
  headwind:   { name: 'Headwind Gust', cost: 1, type: 'attack', rarity: 'common', target: 'all', dmg: 5, icon: 'wind',
                text: 'Deal {dmg} damage to ALL enemies.', up: { dmg: 7 } },
  inkpot:     { name: 'Spilled Inkpot', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', dmg: 5, weak: 2, icon: 'ink',
                text: 'Deal {dmg} damage. Apply {weak} Weak.', up: { dmg: 7, weak: 3 } },
  postmark:   { name: 'Postmark Brand', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', dmg: 4, vuln: 2, icon: 'stamp',
                text: 'Deal {dmg} damage. Apply {vuln} Vulnerable.', up: { dmg: 6, vuln: 3 } },
  satchel:    { name: 'Deep Satchel', cost: 1, type: 'skill', rarity: 'common', target: 'self', block: 8, draw: 1, icon: 'sacks',
                text: 'Gain {block} Block. Draw {draw} card.', up: { block: 9 } },
  route:      { name: 'Chart a Route', cost: 1, type: 'skill', rarity: 'common', target: 'self', draw: 2, icon: 'map',
                text: 'Draw {draw} cards.', up: { draw: 3 } },
  lantern:    { name: 'Lantern Guard', cost: 2, type: 'skill', rarity: 'common', target: 'self', block: 15, icon: 'lantern',
                text: 'Gain {block} Block.', up: { block: 17 } },
  thermos:    { name: 'Cocoa Thermos', cost: 1, type: 'skill', rarity: 'common', target: 'self', heal: 5, exhaust: true, icon: 'cocoa',
                text: 'Heal {heal} HP. Exhaust.', up: { heal: 8 } },
  // ---- uncommon -----------------------------------------------------------
  express:    { name: 'Express Delivery', cost: 2, type: 'attack', rarity: 'uncommon', target: 'enemy', dmg: 14, icon: 'train',
                text: 'Deal {dmg} damage.', up: { dmg: 19 } },
  hailstorm:  { name: 'Hail of Postcards', cost: 2, type: 'attack', rarity: 'uncommon', target: 'all', dmg: 8, icon: 'letter',
                text: 'Deal {dmg} damage to ALL enemies.', up: { dmg: 11 } },
  sealofdoom: { name: 'Seal of the Deep', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy', dmg: 3, poison: 5, icon: 'seal',
                text: 'Deal {dmg} damage. Apply {poison} Poison.', up: { poison: 8 } },
  bellring:   { name: 'Station Bell', cost: 1, type: 'skill', rarity: 'uncommon', target: 'all', weak: 2, vuln: 1, icon: 'bell',
                text: 'Apply {weak} Weak and {vuln} Vulnerable to ALL enemies.', up: { weak: 3, vuln: 2 } },
  secondwind: { name: 'Second Wind', cost: 0, type: 'skill', rarity: 'uncommon', target: 'self', energy: 1, exhaust: true, icon: 'wind',
                text: 'Gain {energy} Energy. Exhaust.', up: { energy: 2 } },
  mooncoffee: { name: 'Moon Coffee', cost: 0, type: 'skill', rarity: 'uncommon', target: 'self', energy: 1, draw: 1, exhaust: true, icon: 'cocoa',
                text: 'Gain {energy} Energy. Draw {draw} card. Exhaust.', up: { draw: 2 } },
  ironroute:  { name: 'Iron Timetable', cost: 1, type: 'power', rarity: 'uncommon', target: 'self', dexterity: 2, icon: 'map',
                text: 'Gain {dexterity} Dexterity. Block cards give more.', up: { dexterity: 3 } },
  strongarm:  { name: 'Strong Arm', cost: 1, type: 'power', rarity: 'uncommon', target: 'self', strength: 2, icon: 'arm',
                text: 'Gain {strength} Strength. Attacks hit harder.', up: { strength: 3 } },
  keepsake:   { name: 'Kept Letter', cost: 1, type: 'skill', rarity: 'uncommon', target: 'self', block: 9, retain: true, icon: 'letter',
                text: 'Retain. Gain {block} Block.', up: { block: 10 } },
  // ---- rare ---------------------------------------------------------------
  cometpost:  { name: 'Comet Post', cost: 3, type: 'attack', rarity: 'rare', target: 'enemy', dmg: 26, icon: 'comet',
                text: 'Deal {dmg} damage.', up: { dmg: 34 } },
  meteorshower:{ name: 'Meteor Shower', cost: 3, type: 'attack', rarity: 'rare', target: 'all', dmg: 13, vuln: 2, icon: 'comet',
                text: 'Deal {dmg} damage to ALL enemies. Apply {vuln} Vulnerable.', up: { dmg: 17 } },
  fullmoon:   { name: 'Full Moon Postmark', cost: 2, type: 'power', rarity: 'rare', target: 'self', strength: 3, dexterity: 2, icon: 'moon',
                text: 'Gain {strength} Strength and {dexterity} Dexterity.', up: { strength: 4, dexterity: 3 } },
  endlessroute:{ name: 'Endless Route', cost: 2, type: 'power', rarity: 'rare', target: 'self', drawPerTurn: 1, icon: 'map',
                text: 'Draw {drawPerTurn} extra card each turn.', up: { drawPerTurn: 2 } },
  goldenkey:  { name: 'Golden Sorting Key', cost: 1, type: 'skill', rarity: 'rare', target: 'self', energy: 2, draw: 2, exhaust: true, icon: 'key',
                text: 'Gain {energy} Energy. Draw {draw} cards. Exhaust.', up: { draw: 3 } },
  aegis:      { name: 'Aegis of Stamps', cost: 2, type: 'skill', rarity: 'rare', target: 'self', block: 22, retain: true, icon: 'seal',
                text: 'Retain. Gain {block} Block.', up: { block: 26 } },
  // ---- curse --------------------------------------------------------------
  soggy:      { name: 'Soggy Letter', cost: 1, type: 'curse', rarity: 'curse', target: 'self', exhaust: true, icon: 'letter',
                text: 'Unplayable clutter from the rain. Exhausts if played.', up: {} },
};

export const STARTER_DECK = [
  'stamp', 'stamp', 'stamp', 'stamp', 'stamp',
  'parcel', 'parcel', 'parcel', 'parcel',
  'sort',
];

export function cardDef(id, upgraded) {
  const base = CARDS[id];
  if (!upgraded) return base;
  return { ...base, ...(base.up || {}) };
}

export function cardText(id, upgraded) {
  const def = cardDef(id, upgraded);
  return def.text.replace(/\{(\w+)\}/g, (_, key) => String(def[key] ?? ''));
}

export function rewardPool() {
  return Object.keys(CARDS).filter((id) => ['common', 'uncommon', 'rare'].includes(CARDS[id].rarity));
}
