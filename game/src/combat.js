// Combat engine: turns, energy, the draw/hand/discard/exhaust piles,
// statuses (Block, Vulnerable, Weak, Poison, Strength, Dexterity) and
// enemy intents. Rendering reads this state; input calls these verbs.
import { RUN } from './config.js';
import { cardDef } from './cards.js';
import { ENEMIES, encounterFor } from './enemies.js';
import { randInt, shuffle } from './random.js';

export function startCombat(run, node) {
  const ids = encounterFor(run.rng, node.floor + 1, node.kind);
  const enemies = ids.map((id, i) => {
    const def = ENEMIES[id];
    const hp = randInt(run.rng, def.hp[0], def.hp[1]);
    return {
      id, def, slot: i, hp, maxHp: hp, block: 0,
      vuln: 0, weak: 0, poison: 0, strength: 0,
      intent: null, lastMove: -1, flash: 0, shake: 0, dead: false,
    };
  });
  const combat = {
    node, enemies, turn: 0, energy: 0,
    drawPile: shuffle(run.rng, run.deck.slice()),
    hand: [], discardPile: [], exhaustPile: [],
    heroBlock: 0, heroWeak: 0, heroVuln: 0,
    strength: 0, dexterity: 0, drawPerTurn: 0,
    firstAttackBonus: run.relics.includes('starstamp') ? 4 : 0,
    floaters: [], log: [], over: false, won: false, busy: 0,
  };
  if (run.relics.includes('brasskey')) combat.heroBlock += 6;
  if (run.relics.includes('comet2')) combat.strength += 2;
  if (run.relics.includes('bell2')) for (const e of enemies) e.weak += 1;
  for (const e of enemies) rollIntent(run, e);
  beginPlayerTurn(run, combat, true);
  return combat;
}

export function rollIntent(run, enemy) {
  const moves = enemy.def.moves;
  let idx = Math.floor(run.rng() * moves.length);
  // never buff or block twice in a row — intents should keep pressure on
  if (idx === enemy.lastMove && moves[idx].kind !== 'attack') {
    idx = (idx + 1) % moves.length;
  }
  enemy.lastMove = idx;
  enemy.intent = moves[idx];
}

export function intentText(enemy) {
  const m = enemy.intent;
  if (!m) return '';
  if (m.kind === 'attack') {
    const per = Math.max(0, m.dmg + enemy.strength);
    const shown = enemy.weak > 0 ? Math.floor(per * 0.75) : per;
    return `⚔ ${shown}${m.hits > 1 ? '×' + m.hits : ''}`;
  }
  if (m.kind === 'block') return `🛡 ${m.block}`;
  if (m.kind === 'buff') return `↑ STR ${m.strength}`;
  if (m.kind === 'debuff') {
    const parts = [];
    if (m.weak) parts.push(`Weak ${m.weak}`);
    if (m.vuln) parts.push(`Vuln ${m.vuln}`);
    return `☁ ${parts.join(' · ')}`;
  }
  return '?';
}

function floater(combat, x, y, text, color, big = false) {
  combat.floaters.push({ x, y, text, color, big, t: 0 });
}

export function drawCards(run, combat, count) {
  for (let i = 0; i < count; i++) {
    if (!combat.drawPile.length) {
      if (!combat.discardPile.length) return;
      combat.drawPile = shuffle(run.rng, combat.discardPile);
      combat.discardPile = [];
      combat.log.push('Discard shuffled back into the deck.');
    }
    if (combat.hand.length >= 10) return;
    combat.hand.push(combat.drawPile.pop());
  }
}

function beginPlayerTurn(run, combat, first = false) {
  combat.turn += 1;
  combat.heroBlock = first ? combat.heroBlock : 0;
  combat.energy = RUN.energyPerTurn
    + (first && run.relics.includes('waxseal') ? 1 : 0);
  const draw = RUN.handSize + combat.drawPerTurn
    + (first && run.relics.includes('satchel2') ? 1 : 0);
  drawCards(run, combat, draw);
  if (combat.heroWeak > 0) combat.heroWeak -= 1;
  if (combat.heroVuln > 0) combat.heroVuln -= 1;
}

function damageEnemy(run, combat, enemy, raw, pos) {
  let dmg = raw;
  if (enemy.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  dmg -= blocked;
  enemy.hp -= dmg;
  enemy.flash = 1; enemy.shake = 1;
  floater(combat, pos.x, pos.y - 90, dmg > 0 ? `-${dmg}` : 'Blocked', dmg > 0 ? '#ffd68c' : '#cfd8ff', dmg >= 14);
  if (enemy.hp <= 0 && !enemy.dead) {
    enemy.dead = true;
    floater(combat, pos.x, pos.y - 130, 'DELIVERED!', '#7bc950', true);
  }
}

function damageHero(run, combat, raw, pos) {
  let dmg = raw;
  if (combat.heroVuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(combat.heroBlock, dmg);
  combat.heroBlock -= blocked;
  dmg -= blocked;
  run.hp -= dmg;
  floater(combat, pos.x, pos.y - 110, dmg > 0 ? `-${dmg}` : 'Blocked!', dmg > 0 ? '#ff8fa3' : '#cfd8ff', dmg >= 14);
}

// Play hand[index] at target enemy (or null for self/all cards).
// Returns true when the card was played.
export function playCard(run, combat, index, target, positions) {
  const card = combat.hand[index];
  if (!card || combat.over) return false;
  const def = cardDef(card.id, card.upgraded);
  if (def.cost > combat.energy) return false;
  if (def.target === 'enemy' && (!target || target.dead)) return false;
  combat.energy -= def.cost;
  combat.hand.splice(index, 1);
  run.cardsPlayed += 1;
  const targets = def.target === 'all'
    ? combat.enemies.filter((e) => !e.dead)
    : def.target === 'enemy' ? [target] : [];
  if (def.dmg) {
    let per = def.dmg + combat.strength;
    if (combat.firstAttackBonus) { per += combat.firstAttackBonus; combat.firstAttackBonus = 0; }
    if (combat.heroWeak > 0) per = Math.floor(per * 0.75);
    for (const enemy of targets) {
      for (let hit = 0; hit < (def.hits || 1); hit++) {
        if (!enemy.dead) damageEnemy(run, combat, enemy, per, positions.enemy(enemy));
      }
    }
  }
  for (const enemy of targets) {
    if (def.vuln) enemy.vuln += def.vuln;
    if (def.weak) enemy.weak += def.weak;
    if (def.poison) enemy.poison += def.poison;
  }
  if (def.block) combat.heroBlock += def.block + combat.dexterity;
  if (def.strength) combat.strength += def.strength;
  if (def.dexterity) combat.dexterity += def.dexterity;
  if (def.drawPerTurn) combat.drawPerTurn += def.drawPerTurn;
  if (def.energy) combat.energy += def.energy;
  if (def.heal) {
    run.hp = Math.min(run.maxHp, run.hp + def.heal);
    floater(combat, positions.hero.x, positions.hero.y - 110, `+${def.heal} HP`, '#7bc950');
  }
  if (def.draw) drawCards(run, combat, def.draw);
  (def.exhaust ? combat.exhaustPile : combat.discardPile).push(card);
  checkCombatEnd(run, combat);
  return true;
}

export function endTurn(run, combat, positions) {
  if (combat.over) return;
  // unplayed cards: Retain stays, Ethereal vanishes, the rest discard
  const kept = [];
  for (const card of combat.hand) {
    const def = cardDef(card.id, card.upgraded);
    if (def.retain) kept.push(card);
    else if (def.ethereal) combat.exhaustPile.push(card);
    else combat.discardPile.push(card);
  }
  combat.hand = kept;
  for (const enemy of combat.enemies) {
    if (enemy.dead) continue;
    if (enemy.poison > 0) {
      enemy.hp -= enemy.poison;
      floater(combat, positions.enemy(enemy).x, positions.enemy(enemy).y - 90,
        `☠ -${enemy.poison}`, '#7bc950');
      enemy.poison -= 1;
      if (enemy.hp <= 0) { enemy.dead = true; continue; }
    }
    enemy.block = 0;
    const m = enemy.intent;
    if (m.kind === 'attack') {
      let per = Math.max(0, m.dmg + enemy.strength);
      if (enemy.weak > 0) per = Math.floor(per * 0.75);
      for (let hit = 0; hit < (m.hits || 1); hit++) damageHero(run, combat, per, positions.hero);
    } else if (m.kind === 'block') enemy.block += m.block;
    else if (m.kind === 'buff') enemy.strength += m.strength;
    else if (m.kind === 'debuff') {
      if (m.weak) combat.heroWeak += m.weak;
      if (m.vuln) combat.heroVuln += m.vuln;
    }
    if (enemy.vuln > 0) enemy.vuln -= 1;
    if (enemy.weak > 0) enemy.weak -= 1;
    rollIntent(run, enemy);
    if (run.hp <= 0) break;
  }
  checkCombatEnd(run, combat);
  if (!combat.over) beginPlayerTurn(run, combat);
}

function checkCombatEnd(run, combat) {
  if (run.hp <= 0) { combat.over = true; combat.won = false; return; }
  if (combat.enemies.every((e) => e.dead)) {
    combat.over = true; combat.won = true;
    run.fightsWon += 1;
    // a breather between stations, plus the thermos if carried
    run.hp = Math.min(run.maxHp, run.hp + 3 + (run.relics.includes('thermos2') ? 4 : 0));
  }
}

export function tickCombat(combat, dt) {
  for (const f of combat.floaters) f.t += dt;
  combat.floaters = combat.floaters.filter((f) => f.t < 1.15);
  for (const e of combat.enemies) {
    e.flash = Math.max(0, e.flash - dt * 3);
    e.shake = Math.max(0, e.shake - dt * 2.4);
  }
}
