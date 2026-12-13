// Strange-platform events: small stories with a real trade-off each.
// apply(run, helpers) mutates the run and returns the outcome line.
import { pick, randInt } from './random.js';
import { RELICS } from './enemies.js';

export const EVENTS = [
  {
    title: 'The Umbrella Seller',
    body: 'A fox in a raincoat is selling umbrellas that only open indoors. "For the letter that must not get wet," she says, eyeing your satchel.',
    choices: [
      { label: 'Buy one — 40 gold, gain a relic', apply(run, h) {
          if (run.gold < 40) return 'You cannot afford it. The fox shrugs kindly.';
          run.gold -= 40; const r = h.gainRelic();
          return r ? `Under the umbrella you find the ${RELICS[r].name}.` : 'The umbrella is lovely. That is all.';
        } },
      { label: 'Trade a story — heal 10 HP', apply(run) {
          run.hp = Math.min(run.maxHp, run.hp + 10);
          return 'She listens, laughs, and shares her cocoa. +10 HP.';
        } },
      { label: 'Walk on', apply() { return 'The rain, politely, waits until you are gone.'; } },
    ],
  },
  {
    title: 'A Letter Addressed to You',
    body: 'In the dead-letter office, one envelope bears your name in your own handwriting. It is heavy, and faintly warm.',
    choices: [
      { label: 'Open it — gain a rare card, lose 6 HP', apply(run, h) {
          run.hp = Math.max(1, run.hp - 6); h.gainCard('rare');
          return 'Inside: a card you do not remember writing. It remembers you.';
        } },
      { label: 'Burn it — gain 50 gold', apply(run) {
          run.gold += 50;
          return 'The ashes spell out a winning lottery number. +50 gold.';
        } },
      { label: 'Leave it sealed', apply() { return 'Some mail is not meant to arrive.'; } },
    ],
  },
  {
    title: 'The Sleeping Conductor',
    body: 'An old conductor naps across three seats, ticket punch in hand, snoring in perfect 4/4 time. His punch could upgrade a card — or wake him.',
    choices: [
      { label: 'Borrow the punch — upgrade a card', apply(run, h) {
          return h.upgradeRandom() ? 'Click. One card now gleams.' : 'Every card already gleams.';
        } },
      { label: 'Nap beside him — heal 18 HP', apply(run) {
          run.hp = Math.min(run.maxHp, run.hp + 18);
          return 'You dream of on-time trains. +18 HP.';
        } },
      { label: 'Pick his pocket — 60 gold, take a Soggy Letter', apply(run, h) {
          run.gold += 60; h.gainCardById('soggy');
          return 'Rich, and slightly damp with guilt.';
        } },
    ],
  },
  {
    title: 'Vending Machine of Fate',
    body: 'The machine hums a tune you almost know. Its window shows a golden key, a thermos, and something that might be a tiny moon.',
    choices: [
      { label: 'Insert 30 gold — random reward', apply(run, h) {
          if (run.gold < 30) return 'The machine returns your dignity, unspent.';
          run.gold -= 30;
          const roll = run.rng();
          if (roll < 0.4) { const r = h.gainRelic(); return r ? `Clunk. The ${RELICS[r].name} drops out.` : 'Clunk. A very shiny button.'; }
          if (roll < 0.75) { h.gainCard('uncommon'); return 'Clunk. A card, still warm from the machine.'; }
          run.hp = Math.min(run.maxHp, run.hp + 14);
          return 'Clunk. Hot cocoa, exactly how you like it. +14 HP.';
        } },
      { label: 'Shake it — lose 5 HP, gain 35 gold', apply(run) {
          run.hp = Math.max(1, run.hp - 5); run.gold += 35;
          return 'Coins rain down. So does the machine, a little.';
        } },
      { label: 'Walk on', apply() { return 'The tune follows you for one station.'; } },
    ],
  },
  {
    title: 'The Cartographer\'s Ghost',
    body: 'A translucent cartographer is redrawing the sky route. "One road is always shorter," she says, "if you do not mind the toll."',
    choices: [
      { label: 'Pay the toll — lose 8 HP, gain 2 cards', apply(run, h) {
          run.hp = Math.max(1, run.hp - 8); h.gainCard('common'); h.gainCard('uncommon');
          return 'The shortcut is real. So is the toll booth.';
        } },
      { label: 'Ask about the Postmaster — heal 8, gain 30 gold', apply(run) {
          run.hp = Math.min(run.maxHp, run.hp + 8); run.gold += 30;
          return '"He fears a full hand and a patient courier," she whispers.';
        } },
      { label: 'Walk on', apply() { return 'She waves with a compass rose.'; } },
    ],
  },
];

export function rollEvent(rng) {
  return pick(rng, EVENTS);
}

export function eventGold(rng) {
  return randInt(rng, 15, 30);
}
