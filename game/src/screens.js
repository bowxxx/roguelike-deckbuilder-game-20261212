// Every screen of Moonmail Express, composed from render.js primitives.
// Each draw registers clickable rectangles into ui.hits; input.js turns
// clicks and keys into actions. Layout constants live here so the combat
// engine's damage numbers land where the characters are drawn.
import { W, H, PALETTE, RUN } from './config.js';
import { cardDef } from './cards.js';
import { RELICS } from './enemies.js';
import { intentText } from './combat.js';
import { NODE, reachableNodes } from './state.js';
import {
  roundRect, text, wrapText, drawSky, drawPlatform, drawHero, drawEnemy,
  drawCard, drawButton, hpBar, statusPips, iconGlyph,
} from './render.js';

export const GROUND_Y = 498;
export const HERO_POS = { x: 252, y: GROUND_Y };
export function enemyPos(enemy, count) {
  const spread = count === 1 ? [905] : count === 2 ? [760, 1010] : [680, 905, 1130];
  return { x: spread[enemy.slot] || 905, y: GROUND_Y };
}
export const POSITIONS = {
  hero: HERO_POS,
  enemy: (e) => enemyPos(e, e._count || 1),
};

function hit(ui, x, y, w, h, action, data = {}) {
  ui.hits.push({ x, y, w, h, action, ...data });
}
function hovered(ui, x, y, w, h) {
  return ui.mouse.x >= x && ui.mouse.x <= x + w && ui.mouse.y >= y && ui.mouse.y <= y + h;
}

export function drawTopBar(ctx, run, ui) {
  ctx.fillStyle = 'rgba(10,13,30,0.72)';
  ctx.fillRect(0, 0, W, 52);
  ctx.fillStyle = 'rgba(255,214,140,0.5)';
  ctx.fillRect(0, 52, W, 2);
  text(ctx, '✉ MOONMAIL EXPRESS', 24, 27, 21, '#ffd68c', 'left');
  text(ctx, `♥ ${Math.max(0, run.hp)} / ${run.maxHp}`, 330, 27, 21,
    run.hp <= run.maxHp * 0.3 ? '#ff8fa3' : '#fdf3d8', 'left');
  text(ctx, `✦ ${run.gold} gold`, 500, 27, 21, '#ffd68c', 'left');
  text(ctx, `Floor ${run.floor} / ${RUN.floors}`, 665, 27, 21, '#cfd8ff', 'left');
  // relic shelf
  run.relics.forEach((id, i) => {
    const x = 830 + i * 44;
    ctx.fillStyle = '#2e3a6e';
    ctx.beginPath(); ctx.arc(x, 26, 18, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffd68c'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, 26, 18, 0, Math.PI * 2); ctx.stroke();
    text(ctx, iconGlyph(RELICS[id].icon), x, 27, 20, '#ffd68c');
    if (hovered(ui, x - 18, 8, 36, 36)) ui.tooltip = `${RELICS[id].name} — ${RELICS[id].text}`;
  });
  drawButton(ctx, 1128, 9, 132, 36, `Deck (${run.deck.length})`, { size: 17, hover: hovered(ui, 1128, 9, 132, 36) });
  hit(ui, 1128, 9, 132, 36, 'deck');
}

function drawTooltip(ctx, ui) {
  if (!ui.tooltip) return;
  ctx.font = 'bold 16px Georgia, serif';
  const w = ctx.measureText(ui.tooltip).width + 28;
  const x = Math.min(W - w - 12, Math.max(12, ui.mouse.x - w / 2));
  ctx.fillStyle = 'rgba(13,16,38,0.94)';
  roundRect(ctx, x, 62, w, 36, 9); ctx.fill();
  ctx.strokeStyle = '#ffd68c'; ctx.lineWidth = 1.5;
  roundRect(ctx, x, 62, w, 36, 9); ctx.stroke();
  text(ctx, ui.tooltip, x + w / 2, 81, 16, '#fdf3d8');
}

export function drawTitle(ctx, run, ui, time) {
  drawSky(ctx, time);
  drawPlatform(ctx);
  // the sky-train waiting at the platform
  ctx.fillStyle = '#232946';
  roundRect(ctx, 700, 330, 470, 150, 20); ctx.fill();
  ctx.fillStyle = '#b23a2e';
  ctx.fillRect(700, 452, 470, 16);
  ctx.fillStyle = '#ffd68c';
  for (let i = 0; i < 5; i++) { roundRect(ctx, 728 + i * 88, 362, 58, 62, 10); ctx.fill(); }
  ctx.fillStyle = '#141a33';
  for (const wx of [770, 900, 1090]) { ctx.beginPath(); ctx.arc(wx, 492, 34, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = '#ffd68c';
  ctx.beginPath(); ctx.arc(700, 420, 20, 0, Math.PI * 2); ctx.fill();
  text(ctx, 'MOONMAIL', 640, 138, 92, '#ffeec2');
  text(ctx, 'E X P R E S S', 640, 212, 54, '#ffd68c');
  text(ctx, 'A roguelike deckbuilder on the night train to the Moon', 640, 262, 24, '#cfd8ff', 'center', 'normal');
  drawHero(ctx, 330, GROUND_Y, time);
  const panel = { x: 430, y: 300, w: 420, h: 196 };
  ctx.fillStyle = 'rgba(13,16,38,0.82)';
  roundRect(ctx, panel.x, panel.y, panel.w, panel.h, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(255,214,140,0.6)'; ctx.lineWidth = 2;
  roundRect(ctx, panel.x, panel.y, panel.w, panel.h, 16); ctx.stroke();
  const lines = [
    'Deliver the Moon\'s letters through 15 stations.',
    'Build your deck card by card; read every enemy',
    'intent before it lands; spend your 3 Energy well.',
    'The Eclipse Postmaster waits at the terminus.',
  ];
  lines.forEach((l, i) => text(ctx, l, 640, 338 + i * 30, 19, '#e8ecff', 'center', 'normal'));
  text(ctx, `Seed ${run.seed} · Click cards, then their target · E = end turn`, 640, 468, 15, '#93a4d8', 'center', 'normal');
  drawButton(ctx, 505, 540, 270, 64, '▶  BOARD THE TRAIN', { primary: true, size: 24, hover: hovered(ui, 505, 540, 270, 64) });
  hit(ui, 505, 540, 270, 64, 'start');
  text(ctx, 'Every run is a new route: new map, new cards, new trouble.', 640, 640, 17, '#93a4d8', 'center', 'normal');
}

const NODE_COLOR = {
  fight: '#e4572e', elite: '#f15bb5', rest: '#7bc950', shop: '#ffd68c',
  event: '#9b5de5', treasure: '#2ec4b6', boss: '#ffeec2', none: 'transparent',
};

export function mapNodePos(node) {
  const top = 162, bottom = 640;
  const y = bottom - (node.floor / (RUN.floors - 1)) * (bottom - top);
  const x = 372 + node.col * 150 + ((node.floor % 2) ? 26 : -26);
  return { x, y };
}

export function drawMap(ctx, run, ui, time) {
  drawSky(ctx, time);
  drawTopBar(ctx, run, ui);
  text(ctx, 'THE SKY ROUTE', 640, 84, 34, '#ffeec2');
  text(ctx, 'Choose your next station — every route ends at the Eclipse Terminus', 640, 660 + 34, 17, '#93a4d8', 'center', 'normal');
  const reachable = reachableNodes(run);
  // edges
  for (const row of run.map) {
    for (const node of row) {
      if (node.kind === 'none') continue;
      const a = mapNodePos(node);
      for (const next of node.next) {
        const b = mapNodePos(next);
        const live = reachable.includes(next) && (node === run.current || !run.current);
        ctx.strokeStyle = live ? 'rgba(255,214,140,0.95)' : node.visited ? 'rgba(123,201,80,0.55)' : 'rgba(160,175,230,0.34)';
        ctx.lineWidth = live ? 4 : 2.5;
        ctx.setLineDash([7, 7]);
        ctx.lineDashOffset = -time * 22;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        ctx.setLineDash([]);
      }
    }
  }
  for (const row of run.map) {
    for (const node of row) {
      if (node.kind === 'none') continue;
      const { x, y } = mapNodePos(node);
      const isReach = reachable.includes(node);
      const isHere = run.current === node;
      const r = node.kind === 'boss' ? 34 : 21;
      if (isReach) {
        const pulse = 1 + Math.sin(time * 4) * 0.14;
        ctx.strokeStyle = 'rgba(255,214,140,0.9)';
        ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(x, y, (r + 8) * pulse, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.fillStyle = node.visited && !isHere ? '#3a4468' : NODE_COLOR[node.kind];
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = isHere ? '#ffffff' : 'rgba(13,16,38,0.8)';
      ctx.lineWidth = isHere ? 4 : 2.5;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
      text(ctx, NODE[node.kind].icon, x, y + 1, node.kind === 'boss' ? 34 : 22,
        node.kind === 'boss' || node.kind === 'shop' ? '#4a2c10' : '#141a33');
      if (node.kind === 'boss') text(ctx, 'ECLIPSE TERMINUS', x, y - 52, 19, '#ffeec2');
      if (isReach) {
        hit(ui, x - r - 6, y - r - 6, (r + 6) * 2, (r + 6) * 2, 'node', { node });
        if (hovered(ui, x - r - 6, y - r - 6, (r + 6) * 2, (r + 6) * 2)) {
          ui.tooltip = `${NODE[node.kind].label} — floor ${node.floor + 1}`;
        }
      }
    }
  }
  if (run.current) {
    const { x, y } = mapNodePos(run.current);
    text(ctx, '✉', x + 30, y - 26 + Math.sin(time * 3) * 3, 26, '#ffd68c');
  }
  // legend
  const legend = [['fight', 'Storm Stop'], ['elite', 'Elite'], ['rest', 'Rest'], ['shop', 'Market'], ['event', 'Strange'], ['treasure', 'Luggage']];
  legend.forEach(([kind, label], i) => {
    const y = 150 + i * 44;
    ctx.fillStyle = NODE_COLOR[kind];
    ctx.beginPath(); ctx.arc(86, y, 16, 0, Math.PI * 2); ctx.fill();
    text(ctx, NODE[kind].icon, 86, y + 1, 18, '#141a33');
    text(ctx, label, 116, y, 18, '#cfd8ff', 'left', 'normal');
  });
  drawTooltip(ctx, ui);
}

export function drawCombat(ctx, run, combat, ui, time) {
  drawSky(ctx, time, combat.node.kind === 'boss' ? 1 : 0);
  drawPlatform(ctx);
  drawTopBar(ctx, run, ui);
  const count = combat.enemies.length;
  for (const e of combat.enemies) e._count = count;
  text(ctx, `${NODE[combat.node.kind].label} · Floor ${combat.node.floor + 1} · Turn ${combat.turn}`,
    640, 82, 22, '#e8ecff');
  // hero
  drawHero(ctx, HERO_POS.x, HERO_POS.y, time, ui.heroHurt || 0);
  text(ctx, 'PIP, MOONMAIL COURIER', HERO_POS.x, GROUND_Y + 30, 17, '#fdf3d8');
  hpBar(ctx, HERO_POS.x, GROUND_Y + 44, 190, run.hp, run.maxHp, combat.heroBlock);
  statusPips(ctx, HERO_POS.x - 92, 250, [
    ['STR', combat.strength, '#f4a259'], ['DEX', combat.dexterity, '#2ec4b6'],
    ['Weak', combat.heroWeak, '#c9c9d9'], ['Vuln', combat.heroVuln, '#f15bb5'],
  ]);
  // enemies with intent bubbles — the plan you play around
  for (const enemy of combat.enemies) {
    const pos = enemyPos(enemy, count);
    if (ui.selected !== null && !enemy.dead) {
      const def = cardDef(combat.hand[ui.selected].id, combat.hand[ui.selected].upgraded);
      if (def.target === 'enemy') {
        ctx.strokeStyle = 'rgba(255,214,140,0.95)';
        ctx.lineWidth = 4;
        ctx.setLineDash([10, 8]);
        ctx.lineDashOffset = -time * 30;
        ctx.beginPath(); ctx.ellipse(pos.x, pos.y - 120, 92, 150, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
      }
    }
    drawEnemy(ctx, enemy, pos.x, pos.y, time);
    if (enemy.dead) { text(ctx, 'delivered ✓', pos.x, pos.y + 30, 17, '#7bc950'); continue; }
    text(ctx, enemy.def.name, pos.x, pos.y + 30, 18, '#fdf3d8');
    hpBar(ctx, pos.x, pos.y + 44, 180, enemy.hp, enemy.maxHp, enemy.block);
    const intentY = Math.max(96, pos.y - 300 * enemy.def.scale - 34);
    const label = intentText(enemy);
    ctx.font = 'bold 23px Georgia, serif';
    const bw = ctx.measureText(label).width + 34;
    ctx.fillStyle = enemy.intent.kind === 'attack' ? 'rgba(178,58,46,0.94)' : 'rgba(46,58,110,0.94)';
    roundRect(ctx, pos.x - bw / 2, intentY - 24, bw, 46, 14); ctx.fill();
    ctx.strokeStyle = '#ffeec2'; ctx.lineWidth = 2.5;
    roundRect(ctx, pos.x - bw / 2, intentY - 24, bw, 46, 14); ctx.stroke();
    ctx.fillStyle = enemy.intent.kind === 'attack' ? 'rgba(178,58,46,0.94)' : 'rgba(46,58,110,0.94)';
    ctx.beginPath();
    ctx.moveTo(pos.x - 10, intentY + 21); ctx.lineTo(pos.x + 10, intentY + 21); ctx.lineTo(pos.x, intentY + 36);
    ctx.closePath(); ctx.fill();
    text(ctx, label, pos.x, intentY, 23, '#fff6d8');
    statusPips(ctx, pos.x - 88, pos.y + 74, [
      ['Vuln', enemy.vuln, '#f15bb5'], ['Weak', enemy.weak, '#c9c9d9'],
      ['Poison', enemy.poison, '#7bc950'], ['STR', enemy.strength, '#f4a259'],
    ]);
    hit(ui, pos.x - 95, pos.y - 300, 190, 330, 'enemy', { enemy });
  }
  // energy orb
  const ex = 96, ey = 612;
  const orb = ctx.createRadialGradient(ex - 12, ey - 14, 6, ex, ey, 52);
  orb.addColorStop(0, '#ffe9b0'); orb.addColorStop(0.6, '#ffb84d'); orb.addColorStop(1, '#d97b2e');
  ctx.fillStyle = orb;
  ctx.beginPath(); ctx.arc(ex, ey, 48, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(ex, ey, 48, 0, Math.PI * 2); ctx.stroke();
  text(ctx, `${combat.energy}`, ex, ey - 6, 46, '#4a2c10');
  text(ctx, 'ENERGY', ex, ey + 26, 14, '#4a2c10');
  // piles
  drawPile(ctx, 196, 640, combat.drawPile.length, 'DECK', '#2e6fb2');
  drawPile(ctx, 1108, 640, combat.discardPile.length, 'DISCARD', '#6b705c');
  if (combat.exhaustPile.length) {
    text(ctx, `exhausted ${combat.exhaustPile.length}`, 1108, 700, 14, '#93a4d8', 'center', 'normal');
  }
  // hand of cards, fanned
  const hand = combat.hand;
  const cw = 162, ch = 208;
  const spread = Math.min(154, 900 / Math.max(1, hand.length));
  const startX = 640 - (spread * (hand.length - 1)) / 2 - cw / 2;
  hand.forEach((card, i) => {
    const def = cardDef(card.id, card.upgraded);
    const isSel = ui.selected === i;
    const x = startX + i * spread;
    const baseY = 538 + Math.abs(i - (hand.length - 1) / 2) * 7;
    const lift = isSel || ui.hoverCard === i;
    const y = lift ? baseY - 58 : baseY;
    const angle = (i - (hand.length - 1) / 2) * 0.045;
    drawCard(ctx, x, y, cw, ch, card, {
      angle: lift ? 0 : angle, lift, selected: isSel,
      dim: def.cost > combat.energy && !lift,
    });
    text(ctx, String(i + 1), x + cw - 16, y + 20, 15, 'rgba(20,26,51,0.55)');
    hit(ui, x, y, cw, ch, 'card', { index: i });
  });
  // end turn
  const et = { x: 1052, y: 424, w: 196, h: 62 };
  drawButton(ctx, et.x, et.y, et.w, et.h, 'END TURN  ⏎', {
    primary: true, size: 24, hover: hovered(ui, et.x, et.y, et.w, et.h),
  });
  hit(ui, et.x, et.y, et.w, et.h, 'endturn');
  if (ui.selected !== null && hand[ui.selected]) {
    const def = cardDef(hand[ui.selected].id, hand[ui.selected].upgraded);
    text(ctx, def.target === 'enemy' ? 'Now click an enemy — or press Esc to cancel'
      : 'Click the card again to play it', 640, 118, 20, '#ffd68c');
  }
  // damage numbers
  for (const f of combat.floaters) {
    ctx.globalAlpha = Math.max(0, 1 - f.t / 1.15);
    text(ctx, f.text, f.x, f.y - f.t * 64, f.big ? 40 : 30, f.color);
  }
  ctx.globalAlpha = 1;
  drawTooltip(ctx, ui);
}

function drawPile(ctx, x, y, count, label, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.06);
  ctx.fillStyle = color;
  roundRect(ctx, -42, -58, 84, 116, 10); ctx.fill();
  ctx.strokeStyle = '#fdf3d8'; ctx.lineWidth = 3;
  roundRect(ctx, -42, -58, 84, 116, 10); ctx.stroke();
  ctx.strokeStyle = 'rgba(253,243,216,0.6)'; ctx.lineWidth = 2;
  roundRect(ctx, -32, -48, 64, 96, 8); ctx.stroke();
  text(ctx, '✉', 0, -14, 40, '#fdf3d8');
  text(ctx, String(count), 0, 26, 30, '#fdf3d8');
  ctx.restore();
  text(ctx, label, x, y + 76, 15, '#cfd8ff');
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(13,16,38,0.88)';
  roundRect(ctx, x, y, w, h, 18); ctx.fill();
  ctx.strokeStyle = 'rgba(255,214,140,0.65)'; ctx.lineWidth = 2.5;
  roundRect(ctx, x, y, w, h, 18); ctx.stroke();
}

export function drawReward(ctx, run, ui, time) {
  drawSky(ctx, time);
  drawPlatform(ctx);
  drawTopBar(ctx, run, ui);
  drawHero(ctx, 180, GROUND_Y, time);
  panel(ctx, 300, 96, 680, 540);
  text(ctx, run.reward.boss ? 'THE ECLIPSE LIFTS!' : 'STATION CLEARED!', 640, 148, 40, '#ffeec2');
  text(ctx, `+${run.reward.gold} gold stamped into your purse`, 640, 192, 22, '#ffd68c', 'center', 'normal');
  if (run.reward.relic) {
    text(ctx, `Relic found: ${RELICS[run.reward.relic].name}`, 640, 228, 22, '#2ec4b6');
    text(ctx, RELICS[run.reward.relic].text, 640, 256, 18, '#cfd8ff', 'center', 'normal');
  }
  text(ctx, 'Choose a card for your deck:', 640, 296, 22, '#e8ecff');
  run.reward.cards.forEach((id, i) => {
    const x = 356 + i * 196, y = 324;
    const lift = hovered(ui, x, y, 176, 248);
    drawCard(ctx, x, lift ? y - 14 : y, 176, 248, { id, upgraded: false }, { lift });
    hit(ui, x, y, 176, 248, 'reward-card', { id });
  });
  drawButton(ctx, 1080, 560, 160, 54, 'Skip card', { hover: hovered(ui, 1080, 560, 160, 54) });
  hit(ui, 1080, 560, 160, 54, 'reward-skip');
  drawTooltip(ctx, ui);
}

export function drawRest(ctx, run, ui, time) {
  drawSky(ctx, time);
  drawPlatform(ctx);
  drawTopBar(ctx, run, ui);
  drawHero(ctx, 300, GROUND_Y, time);
  // waiting-room bench + cocoa steam
  ctx.fillStyle = '#5b3a29';
  ctx.fillRect(820, 470, 300, 22);
  ctx.fillRect(850, 492, 20, 40); ctx.fillRect(1070, 492, 20, 40);
  text(ctx, '☕', 970, 430 + Math.sin(time * 2) * 4, 54, '#ffd68c');
  panel(ctx, 380, 110, 520, 330);
  text(ctx, 'WARM WAITING ROOM', 640, 164, 36, '#ffeec2');
  wrapText(ctx, 'The stove is lit, the cocoa is hot, and the next train is not for a while. Rest, or hone a card by lamplight.',
    640, 212, 440, 20, '#e8ecff', 28);
  const heal = Math.round(run.maxHp * 0.3);
  drawButton(ctx, 440, 310, 400, 58, `☕  Rest — heal ${heal} HP`, { primary: true, hover: hovered(ui, 440, 310, 400, 58) });
  hit(ui, 440, 310, 400, 58, 'rest-heal');
  drawButton(ctx, 440, 382, 400, 58, '✦  Upgrade a card', { hover: hovered(ui, 440, 382, 400, 58) });
  hit(ui, 440, 382, 400, 58, 'rest-upgrade');
  drawTooltip(ctx, ui);
}

export function drawShop(ctx, run, ui, time) {
  drawSky(ctx, time);
  drawPlatform(ctx);
  drawTopBar(ctx, run, ui);
  text(ctx, '✦ THE NIGHT MARKET ✦', 640, 92, 38, '#ffeec2');
  text(ctx, '“Letters, lanterns, luck — everything must go before dawn!”', 640, 132, 20, '#cfd8ff', 'center', 'normal');
  run.shopStock.cards.forEach((item, i) => {
    const x = 120 + i * 216, y = 180;
    if (item.sold) {
      text(ctx, 'SOLD', x + 88, y + 120, 30, '#93a4d8');
    } else {
      const lift = hovered(ui, x, y, 176, 248);
      drawCard(ctx, x, lift ? y - 12 : y, 176, 248, { id: item.id, upgraded: false },
        { lift, dim: run.gold < item.price });
      hit(ui, x, y, 176, 248, 'shop-card', { index: i });
    }
    text(ctx, `✦ ${item.price}`, x + 88, y + 278, 24, run.gold >= item.price ? '#ffd68c' : '#ff8fa3');
  });
  const relic = run.shopStock.relic;
  if (relic && !relic.sold) {
    panel(ctx, 1010, 180, 200, 248);
    text(ctx, iconGlyph(RELICS[relic.id].icon), 1110, 248, 64, '#ffd68c');
    wrapText(ctx, RELICS[relic.id].name, 1110, 306, 170, 20, '#fdf3d8', 25);
    wrapText(ctx, RELICS[relic.id].text, 1110, 356, 168, 16, '#cfd8ff', 21);
    text(ctx, `✦ ${relic.price}`, 1110, 458, 24, run.gold >= relic.price ? '#ffd68c' : '#ff8fa3');
    hit(ui, 1010, 180, 200, 300, 'shop-relic');
  }
  const remove = run.shopStock.remove;
  drawButton(ctx, 120, 540, 430, 58,
    remove.sold ? 'Card removal used' : `✂ Remove a card from your deck — ✦ ${remove.price}`,
    { size: 20, hover: hovered(ui, 120, 540, 430, 58) });
  if (!remove.sold) hit(ui, 120, 540, 430, 58, 'shop-remove');
  drawButton(ctx, 980, 540, 220, 58, 'Leave →', { primary: true, hover: hovered(ui, 980, 540, 220, 58) });
  hit(ui, 980, 540, 220, 58, 'leave');
  if (run.message) text(ctx, run.message, 640, 640, 20, '#ffd68c');
  drawTooltip(ctx, ui);
}

export function drawEvent(ctx, run, ui, time) {
  drawSky(ctx, time);
  drawPlatform(ctx);
  drawTopBar(ctx, run, ui);
  drawHero(ctx, 240, GROUND_Y, time);
  const ev = run.eventState;
  panel(ctx, 400, 104, 560, 470);
  text(ctx, ev.title, 680, 158, 34, '#ffeec2');
  wrapText(ctx, ev.body, 680, 208, 480, 20, '#e8ecff', 28);
  ev.choices.forEach((choice, i) => {
    const y = 330 + i * 76;
    drawButton(ctx, 460, y, 440, 60, choice.label, { size: 19, hover: hovered(ui, 460, y, 440, 60) });
    hit(ui, 460, y, 440, 60, 'event-choice', { index: i });
  });
  drawTooltip(ctx, ui);
}

export function drawTreasure(ctx, run, ui, time) {
  drawSky(ctx, time);
  drawPlatform(ctx);
  drawTopBar(ctx, run, ui);
  drawHero(ctx, 330, GROUND_Y, time);
  // lost luggage trunk
  ctx.fillStyle = '#8a5a33';
  roundRect(ctx, 720, 420, 260, 110, 14); ctx.fill();
  ctx.fillStyle = '#6e4525';
  roundRect(ctx, 720, 396, 260, 44, 14); ctx.fill();
  ctx.fillStyle = '#ffd68c';
  ctx.fillRect(838, 396, 24, 134);
  ctx.beginPath(); ctx.arc(850, 470, 20, 0, Math.PI * 2); ctx.fill();
  text(ctx, '✉', 850, 470, 24, '#8a5a33');
  panel(ctx, 380, 110, 520, 250);
  text(ctx, 'LOST LUGGAGE', 640, 162, 38, '#ffeec2');
  wrapText(ctx, `Inside: ${run.reward.gold} gold and the ${RELICS[run.reward.relic].name}. ${RELICS[run.reward.relic].text}`,
    640, 216, 440, 20, '#e8ecff', 28);
  drawButton(ctx, 500, 560, 280, 60, 'Take it all', { primary: true, hover: hovered(ui, 500, 560, 280, 60) });
  hit(ui, 500, 560, 280, 60, 'treasure-take');
  drawTooltip(ctx, ui);
}

// Deck viewer / upgrade picker / card-removal picker: a grid overlay.
export function drawDeckOverlay(ctx, run, ui, time) {
  ctx.fillStyle = 'rgba(5,7,15,0.88)';
  ctx.fillRect(0, 0, W, H);
  const title = ui.overlay === 'upgrade' ? 'Choose a card to upgrade'
    : ui.overlay === 'remove' ? 'Choose a card to remove forever'
    : `Your deck — ${run.deck.length} cards`;
  text(ctx, title, 640, 48, 32, '#ffeec2');
  const sorted = run.deck.slice().sort((a, b) =>
    cardDef(a.id).cost - cardDef(b.id).cost || a.id.localeCompare(b.id));
  const cols = 8, cw = 138, ch = 194;
  sorted.forEach((card, i) => {
    const x = 70 + (i % cols) * (cw + 12);
    const y = 84 + Math.floor(i / cols) * (ch + 14);
    if (y + ch > H - 70) return;
    const lift = hovered(ui, x, y, cw, ch);
    drawCard(ctx, x, lift ? y - 8 : y, cw, ch, card, { lift });
    if (ui.overlay === 'upgrade' && !card.upgraded) hit(ui, x, y, cw, ch, 'upgrade-card', { uid: card.uid });
    if (ui.overlay === 'remove') hit(ui, x, y, cw, ch, 'remove-card', { uid: card.uid });
  });
  drawButton(ctx, 560, H - 62, 160, 46, 'Close', { hover: hovered(ui, 560, H - 62, 160, 46) });
  hit(ui, 560, H - 62, 160, 46, 'close-overlay');
}

export function drawEnd(ctx, run, ui, time, won) {
  drawSky(ctx, time, won ? 0 : 1);
  drawPlatform(ctx);
  drawHero(ctx, 640, GROUND_Y, time);
  text(ctx, won ? '☾  DELIVERED BEFORE DAWN  ☾' : 'THE TRAIN LEAVES WITHOUT YOU',
    640, 130, won ? 52 : 44, won ? '#ffeec2' : '#ff8fa3');
  wrapText(ctx, won
    ? 'The Eclipse Postmaster stamps your final letter with a grudging flourish. The Moon gets its mail, the sky route glows, and Pip the courier finally clocks off.'
    : 'Your satchel spills across the platform as the night train pulls away. Somewhere above, the Moon is still waiting for its letters…',
    640, 196, 760, 21, '#e8ecff', 30);
  const mins = Math.max(1, Math.round((Date.now() - run.startedAt) / 60000));
  const stats = [
    `Floor reached: ${run.floor} / ${RUN.floors}`,
    `Stations cleared: ${run.fightsWon}   ·   Cards played: ${run.cardsPlayed}`,
    `Deck: ${run.deck.length} cards   ·   Relics: ${run.relics.length}   ·   Gold: ${run.gold}`,
    `Seed ${run.seed} · ${mins} min on the night route`,
  ];
  stats.forEach((s, i) => text(ctx, s, 640, 300 + i * 34, 21, '#cfd8ff', 'center', 'normal'));
  drawButton(ctx, 505, 580, 270, 62, '↻  NEW RUN', { primary: true, size: 24, hover: hovered(ui, 505, 580, 270, 62) });
  hit(ui, 505, 580, 270, 62, 'again');
}
