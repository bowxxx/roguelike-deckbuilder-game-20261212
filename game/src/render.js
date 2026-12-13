// Canvas rendering primitives: the night sky, the sky-train platform,
// the courier, every enemy shape, and the cards themselves. screens.js
// composes these into the title, map, combat and reward screens.
import { W, H, PALETTE, RARITY_COLOR } from './config.js';
import { cardDef, cardText } from './cards.js';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function text(ctx, str, x, y, size, color, align = 'center', weight = 'bold', font = 'Georgia, serif') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

export function wrapText(ctx, str, x, y, maxWidth, size, color, lineHeight = size * 1.25) {
  ctx.font = `${size}px Georgia, serif`;
  const words = str.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = word; }
    else line = test;
  }
  if (line) lines.push(line);
  lines.forEach((l, i) => text(ctx, l, x, y + i * lineHeight, size, color, 'center', 'normal'));
  return lines.length;
}

// Deterministic starfield so screenshots are stable frame to frame.
const STARS = Array.from({ length: 170 }, (_, i) => {
  const n = Math.sin(i * 127.1) * 43758.5453;
  const m = Math.sin(i * 311.7) * 12543.123;
  return { x: (n - Math.floor(n)) * W, y: (m - Math.floor(m)) * 470, r: 0.8 + (i % 3) * 0.7, p: i * 0.7 };
});

export function drawSky(ctx, time, mood = 0) {
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, mood ? '#1a1033' : PALETTE.skyTop);
  grad.addColorStop(0.55, mood ? '#33204f' : PALETTE.skyMid);
  grad.addColorStop(1, mood ? '#5c2e4d' : PALETTE.skyLow);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  for (const s of STARS) {
    const tw = 0.55 + 0.45 * Math.sin(time * 1.6 + s.p);
    ctx.globalAlpha = tw;
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // the moon, with its postmark ring
  const mx = 1095, my = 108;
  const glow = ctx.createRadialGradient(mx, my, 10, mx, my, 150);
  glow.addColorStop(0, 'rgba(255,238,194,0.5)');
  glow.addColorStop(1, 'rgba(255,238,194,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(mx - 160, my - 160, 320, 320);
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath(); ctx.arc(mx, my, 52, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(217,154,61,0.35)';
  for (const [dx, dy, r] of [[-18, -8, 9], [14, 16, 7], [22, -20, 5], [-6, 24, 6]]) {
    ctx.beginPath(); ctx.arc(mx + dx, my + dy, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255,214,140,0.55)';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 7]);
  ctx.beginPath(); ctx.arc(mx, my, 66, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  // drifting clouds
  ctx.fillStyle = 'rgba(160,175,230,0.16)';
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 263 + time * (6 + i * 2)) % (W + 340)) - 170;
    const cy = 70 + i * 58;
    for (const [dx, dy, r] of [[0, 0, 42], [44, 8, 32], [-46, 10, 30], [8, -16, 30]]) {
      ctx.beginPath(); ctx.ellipse(cx + dx, cy + dy, r * 1.5, r * 0.55, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  // distant floating islets with tiny houses
  for (const [ix, iy, s] of [[150, 300, 1], [520, 210, 0.7], [880, 330, 0.85], [1180, 260, 0.6]]) {
    ctx.fillStyle = '#232c56';
    ctx.beginPath();
    ctx.moveTo(ix - 70 * s, iy); ctx.lineTo(ix + 70 * s, iy);
    ctx.lineTo(ix + 18 * s, iy + 52 * s); ctx.lineTo(ix - 26 * s, iy + 52 * s);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2e3a6e';
    ctx.fillRect(ix - 70 * s, iy - 8 * s, 140 * s, 10 * s);
    ctx.fillStyle = '#ffd68c';
    ctx.fillRect(ix - 8 * s, iy - 26 * s, 16 * s, 18 * s);
    ctx.fillStyle = '#b23a2e';
    ctx.beginPath();
    ctx.moveTo(ix - 14 * s, iy - 26 * s); ctx.lineTo(ix + 14 * s, iy - 26 * s);
    ctx.lineTo(ix, iy - 40 * s); ctx.closePath(); ctx.fill();
  }
}

export function drawPlatform(ctx, groundY = 528) {
  // the sky-train deck the fight happens on: planks, rails, lantern posts
  ctx.fillStyle = '#3a2c4f';
  ctx.fillRect(0, groundY, W, H - groundY);
  ctx.fillStyle = '#4a3866';
  ctx.fillRect(0, groundY, W, 10);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let x = 30; x < W; x += 86) {
    ctx.beginPath(); ctx.moveTo(x, groundY + 10); ctx.lineTo(x - 14, H); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,214,140,0.5)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, groundY + 4); ctx.lineTo(W, groundY + 4); ctx.stroke();
  for (const lx of [70, 1210]) {
    ctx.strokeStyle = '#241a38'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(lx, groundY); ctx.lineTo(lx, groundY - 150); ctx.stroke();
    const glow = ctx.createRadialGradient(lx, groundY - 162, 4, lx, groundY - 162, 74);
    glow.addColorStop(0, 'rgba(255,205,110,0.75)');
    glow.addColorStop(1, 'rgba(255,205,110,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(lx - 80, groundY - 242, 160, 160);
    ctx.fillStyle = '#ffd68c';
    roundRect(ctx, lx - 13, groundY - 178, 26, 34, 6); ctx.fill();
    ctx.fillStyle = '#241a38';
    ctx.fillRect(lx - 16, groundY - 184, 32, 8);
  }
}

function shadow(ctx, x, y, w) {
  ctx.fillStyle = 'rgba(5,8,20,0.4)';
  ctx.beginPath(); ctx.ellipse(x, y, w, w * 0.22, 0, 0, Math.PI * 2); ctx.fill();
}

// The courier: cap, scarf, satchel of letters, lantern in hand.
export function drawHero(ctx, x, y, time, hurt = 0) {
  const bob = Math.sin(time * 2.2) * 4;
  shadow(ctx, x, y + 6, 62);
  ctx.save();
  ctx.translate(x, y + bob);
  // legs + boots
  ctx.fillStyle = '#2e3a6e';
  ctx.fillRect(-26, -58, 20, 52); ctx.fillRect(8, -58, 20, 52);
  ctx.fillStyle = '#5b3a29';
  ctx.fillRect(-32, -10, 30, 12); ctx.fillRect(4, -10, 30, 12);
  // coat
  ctx.fillStyle = hurt > 0.4 ? '#c94f4f' : '#2e6fb2';
  ctx.beginPath();
  ctx.moveTo(-40, -150); ctx.lineTo(40, -150); ctx.lineTo(48, -48); ctx.lineTo(-48, -48);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd68c';
  ctx.fillRect(-4, -150, 8, 102);
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(0, -128 + i * 30, 5, 0, Math.PI * 2); ctx.fill(); }
  // satchel with letters spilling out
  ctx.fillStyle = '#8a5a33';
  roundRect(ctx, -78, -112, 52, 62, 9); ctx.fill();
  ctx.fillStyle = '#6e4525';
  roundRect(ctx, -78, -112, 52, 22, 9); ctx.fill();
  ctx.fillStyle = '#fdf3d8';
  ctx.save(); ctx.translate(-62, -118); ctx.rotate(-0.3); ctx.fillRect(-13, -16, 26, 18); ctx.restore();
  ctx.save(); ctx.translate(-40, -120); ctx.rotate(0.25); ctx.fillRect(-13, -16, 26, 18); ctx.restore();
  ctx.fillStyle = '#e4572e';
  ctx.beginPath(); ctx.arc(-52, -84, 8, 0, Math.PI * 2); ctx.fill();
  // arm + lantern
  ctx.strokeStyle = '#2e6fb2'; ctx.lineWidth = 17; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(36, -136); ctx.lineTo(74, -96); ctx.stroke();
  const sway = Math.sin(time * 2.2 + 1) * 5;
  const glow = ctx.createRadialGradient(84 + sway, -66, 4, 84 + sway, -66, 66);
  glow.addColorStop(0, 'rgba(255,205,110,0.8)');
  glow.addColorStop(1, 'rgba(255,205,110,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(84 + sway - 70, -136, 140, 140);
  ctx.strokeStyle = '#241a38'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(74, -96); ctx.lineTo(84 + sway, -84); ctx.stroke();
  ctx.fillStyle = '#ffd68c';
  roundRect(ctx, 70 + sway, -84, 28, 38, 6); ctx.fill();
  ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 3;
  roundRect(ctx, 70 + sway, -84, 28, 38, 6); ctx.stroke();
  // head, cap, scarf
  ctx.fillStyle = '#f2c79b';
  ctx.beginPath(); ctx.arc(0, -182, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#241a38';
  ctx.beginPath(); ctx.arc(-12, -184, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(13, -184, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#241a38'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.arc(1, -168, 11, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  ctx.fillStyle = 'rgba(241,91,181,0.45)';
  ctx.beginPath(); ctx.arc(-24, -168, 7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(26, -168, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#b23a2e';
  ctx.beginPath(); ctx.arc(0, -196, 37, Math.PI, 0); ctx.fill();
  ctx.fillRect(-37, -198, 74, 9);
  ctx.fillStyle = '#8f2b21';
  ctx.beginPath(); ctx.ellipse(30, -190, 24, 7, 0.12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd68c';
  text(ctx, '✉', 0, -208, 24, '#ffd68c');
  ctx.fillStyle = '#e4572e';
  roundRect(ctx, -30, -156, 60, 17, 8); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-28, -142); ctx.lineTo(-58 - Math.sin(time * 3) * 6, -104); ctx.lineTo(-34, -100);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

const SHAPES = {
  sprite(ctx, t, tint) { // storm cloud with a lightning bolt
    ctx.fillStyle = tint;
    for (const [dx, dy, r] of [[0, -120, 52], [-48, -96, 38], [48, -96, 38], [0, -88, 44]]) {
      ctx.beginPath(); ctx.arc(dx, dy, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#ffd68c';
    ctx.beginPath();
    ctx.moveTo(6, -92); ctx.lineTo(-16, -38); ctx.lineTo(2, -38); ctx.lineTo(-8, 2);
    ctx.lineTo(24, -52); ctx.lineTo(6, -52); ctx.lineTo(22, -92);
    ctx.closePath(); ctx.fill();
    eyes(ctx, -18, -124, 18, true);
  },
  imp(ctx, t, tint) {
    ctx.fillStyle = tint;
    ctx.beginPath(); ctx.ellipse(0, -84, 44, 58, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -158, 36, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); // horns
    ctx.moveTo(-30, -182); ctx.lineTo(-52, -222); ctx.lineTo(-14, -194);
    ctx.moveTo(30, -182); ctx.lineTo(52, -222); ctx.lineTo(14, -194);
    ctx.fill();
    ctx.fillStyle = '#241a38';
    ctx.beginPath(); ctx.ellipse(0, -70, 24, 34, 0, 0, Math.PI * 2); ctx.fill();
    eyes(ctx, -14, -162, 14, false, '#ffd68c');
    grin(ctx, 0, -140, 16);
    tail(ctx, t);
  },
  golem(ctx, t, tint) {
    ctx.fillStyle = tint;
    roundRect(ctx, -56, -168, 112, 118, 16); ctx.fill();
    roundRect(ctx, -34, -216, 68, 56, 12); ctx.fill();
    ctx.fillStyle = '#8a6a4d';
    roundRect(ctx, -88, -158, 34, 96, 14); ctx.fill();
    roundRect(ctx, 54, -158, 34, 96, 14); ctx.fill();
    ctx.fillRect(-44, -52, 34, 52); ctx.fillRect(12, -52, 34, 52);
    ctx.fillStyle = '#ffd68c'; // toll coin slot chest
    ctx.beginPath(); ctx.arc(0, -112, 21, 0, Math.PI * 2); ctx.fill();
    text(ctx, '¢', 0, -110, 30, '#8a5a33');
    ctx.fillStyle = '#241a38';
    ctx.fillRect(-16, -192, 32, 7);
    eyes(ctx, -15, -196, 15, true, '#ffd68c');
  },
  crow(ctx, t, tint) {
    const flap = Math.sin(t * 6) * 14;
    ctx.fillStyle = tint;
    ctx.beginPath(); ctx.ellipse(0, -92, 42, 56, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(6, -162, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2b3752';
    ctx.beginPath(); ctx.ellipse(-52, -108 - flap, 40, 17, -0.7, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(54, -108 - flap, 40, 17, 0.7, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); // tail feathers
    ctx.moveTo(-14, -44); ctx.lineTo(-30, 4); ctx.lineTo(-4, -6); ctx.lineTo(8, 4); ctx.lineTo(16, -44);
    ctx.fill();
    ctx.fillStyle = '#f4a259'; // beak holding a stolen letter
    ctx.beginPath(); ctx.moveTo(28, -166); ctx.lineTo(66, -154); ctx.lineTo(28, -144); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fdf3d8';
    ctx.save(); ctx.translate(58, -138); ctx.rotate(0.35); ctx.fillRect(-17, -11, 34, 22); ctx.restore();
    ctx.fillStyle = '#e4572e';
    ctx.beginPath(); ctx.arc(58, -138, 5, 0, Math.PI * 2); ctx.fill();
    eyes(ctx, -4, -168, 20, false, '#ffd68c');
    ctx.fillStyle = '#b23a2e'; // tiny post cap
    ctx.beginPath(); ctx.arc(6, -180, 27, Math.PI, 0); ctx.fill();
    ctx.fillRect(-21, -182, 54, 7);
  },
  kettle(ctx, t, tint) {
    ctx.fillStyle = tint;
    ctx.beginPath(); ctx.ellipse(0, -84, 62, 56, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); // spout
    ctx.moveTo(48, -104); ctx.lineTo(96, -146); ctx.lineTo(104, -130); ctx.lineTo(58, -76);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = tint; ctx.lineWidth = 13;
    ctx.beginPath(); ctx.arc(-52, -96, 30, Math.PI * 0.5, Math.PI * 1.55); ctx.stroke();
    ctx.fillStyle = '#8f2b21';
    ctx.fillRect(-30, -146, 60, 14);
    ctx.beginPath(); ctx.arc(0, -150, 12, 0, Math.PI * 2); ctx.fill();
    // steam puffs
    ctx.fillStyle = 'rgba(240,244,255,0.75)';
    for (let i = 0; i < 3; i++) {
      const p = (t * 0.7 + i / 3) % 1;
      ctx.globalAlpha = 0.75 * (1 - p);
      ctx.beginPath(); ctx.arc(104 + p * 26, -142 - p * 62, 9 + p * 15, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    eyes(ctx, -18, -96, 18, true);
    grin(ctx, 0, -68, 18);
    ctx.fillStyle = '#5b3a29';
    ctx.fillRect(-40, -34, 26, 34); ctx.fillRect(16, -34, 26, 34);
  },
  moth(ctx, t, tint) {
    const flap = Math.sin(t * 9) * 0.35;
    ctx.fillStyle = 'rgba(244,211,94,0.85)';
    for (const side of [-1, 1]) {
      ctx.save(); ctx.translate(side * 16, -118); ctx.rotate(side * (0.5 + flap));
      ctx.beginPath(); ctx.ellipse(side * 52, 0, 58, 30, side * 0.4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(side * 40, 44, 42, 22, side * 0.9, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#8a6a4d';
    ctx.beginPath(); ctx.ellipse(0, -96, 26, 58, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -162, 24, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8a6a4d'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-10, -182); ctx.quadraticCurveTo(-38, -216, -52, -208); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(10, -182); ctx.quadraticCurveTo(38, -216, 52, -208); ctx.stroke();
    const glow = ctx.createRadialGradient(0, -96, 4, 0, -96, 80);
    glow.addColorStop(0, 'rgba(255,214,140,0.65)');
    glow.addColorStop(1, 'rgba(255,214,140,0)');
    ctx.fillStyle = glow; ctx.fillRect(-84, -180, 168, 168);
    eyes(ctx, -10, -166, 10, false);
  },
  conductor(ctx, t, tint) {
    ctx.fillStyle = '#232946';
    ctx.beginPath(); ctx.moveTo(-40, -170); ctx.lineTo(40, -170); ctx.lineTo(52, 0); ctx.lineTo(-52, 0);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd68c';
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(0, -140 + i * 34, 5, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = tint;
    ctx.beginPath(); ctx.arc(0, -204, 32, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#141a33'; // tall hat
    ctx.fillRect(-27, -286, 54, 62);
    ctx.fillRect(-44, -228, 88, 10);
    ctx.fillStyle = '#b23a2e'; ctx.fillRect(-27, -240, 54, 13);
    eyes(ctx, -13, -208, 13, true, '#9b5de5');
    ctx.strokeStyle = '#141a33'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-13, -182); ctx.lineTo(13, -182); ctx.stroke();
    ctx.strokeStyle = '#232946'; ctx.lineWidth = 16; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(38, -150); ctx.lineTo(80, -196); ctx.stroke();
    ctx.fillStyle = '#ffd68c'; // pocket watch
    ctx.beginPath(); ctx.arc(86, -168, 17, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(86, -168); ctx.lineTo(86, -180); ctx.moveTo(86, -168); ctx.lineTo(95, -163); ctx.stroke();
  },
  engine(ctx, t, tint) {
    ctx.fillStyle = tint;
    roundRect(ctx, -78, -168, 156, 128, 18); ctx.fill();
    ctx.fillStyle = '#4c5142';
    ctx.beginPath(); ctx.arc(0, -104, 52, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd68c'; // headlamp eye
    ctx.beginPath(); ctx.arc(0, -104, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#241a38';
    ctx.beginPath(); ctx.arc(0, -104, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3a3f31'; // chimney + steam
    ctx.fillRect(-58, -228, 40, 66);
    ctx.fillRect(-68, -240, 60, 16);
    ctx.fillStyle = 'rgba(240,244,255,0.8)';
    for (let i = 0; i < 4; i++) {
      const p = (t * 0.55 + i / 4) % 1;
      ctx.globalAlpha = 0.8 * (1 - p);
      ctx.beginPath(); ctx.arc(-38 - p * 30, -252 - p * 70, 13 + p * 22, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#b23a2e'; // cowcatcher grin
    ctx.beginPath(); ctx.moveTo(-70, -40); ctx.lineTo(70, -40); ctx.lineTo(0, 6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#241a38';
    for (const wx of [-48, 48]) { ctx.beginPath(); ctx.arc(wx, -14, 24, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#ffd68c';
    text(ctx, '9', 58, -150, 34, '#ffd68c');
  },
  postmaster(ctx, t, tint) {
    ctx.fillStyle = tint; // great eclipse cloak
    ctx.beginPath();
    ctx.moveTo(0, -300);
    ctx.quadraticCurveTo(96, -240, 88, -60);
    ctx.quadraticCurveTo(60, -6, 30, 0);
    ctx.lineTo(-30, 0);
    ctx.quadraticCurveTo(-60, -6, -88, -60);
    ctx.quadraticCurveTo(-96, -240, 0, -300);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,214,140,0.7)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, -238, 58, 0, Math.PI * 2); ctx.stroke(); // corona
    ctx.fillStyle = '#0d0f26';
    ctx.beginPath(); ctx.arc(0, -238, 50, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffeec2'; // crescent mask
    ctx.beginPath(); ctx.arc(8, -238, 38, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0d0f26';
    ctx.beginPath(); ctx.arc(26, -246, 34, 0, Math.PI * 2); ctx.fill();
    eyes(ctx, -16, -242, 0, false, '#f15bb5');
    ctx.fillStyle = '#ffd68c'; // stamp scepter
    ctx.save(); ctx.translate(96, -150); ctx.rotate(0.25 + Math.sin(t * 1.8) * 0.06);
    ctx.fillRect(-5, -70, 10, 150);
    roundRect(ctx, -26, -122, 52, 56, 8); ctx.fill();
    text(ctx, '✉', 0, -94, 34, '#8a5a33');
    ctx.restore();
    ctx.fillStyle = 'rgba(253,243,216,0.9)'; // orbiting letters
    for (let i = 0; i < 5; i++) {
      const a = t * 0.9 + (i * Math.PI * 2) / 5;
      ctx.save();
      ctx.translate(Math.cos(a) * 118, -170 + Math.sin(a) * 44);
      ctx.rotate(a + 0.6);
      ctx.fillRect(-15, -10, 30, 20);
      ctx.restore();
    }
  },
};

function eyes(ctx, lx, y, rx, angry, color = '#241a38') {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(lx, y, 6, 0, Math.PI * 2); ctx.fill();
  if (rx) { ctx.beginPath(); ctx.arc(rx, y, 6, 0, Math.PI * 2); ctx.fill(); }
  if (angry) {
    ctx.strokeStyle = color; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(lx - 12, y - 16); ctx.lineTo(lx + 8, y - 7); ctx.stroke();
    if (rx) { ctx.beginPath(); ctx.moveTo(rx + 12, y - 16); ctx.lineTo(rx - 8, y - 7); ctx.stroke(); }
  }
}
function grin(ctx, x, y, w) {
  ctx.strokeStyle = '#241a38'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x, y - 6, w, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.moveTo(x - w * 0.5, y + 4); ctx.lineTo(x - w * 0.28, y + 4); ctx.lineTo(x - w * 0.4, y + 13);
  ctx.closePath(); ctx.fill();
}
function tail(ctx, t) {
  ctx.strokeStyle = '#9b5de5'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(36, -44);
  ctx.quadraticCurveTo(84, -30 + Math.sin(t * 4) * 10, 78, -86);
  ctx.stroke();
  ctx.fillStyle = '#9b5de5';
  ctx.beginPath(); ctx.moveTo(78, -104); ctx.lineTo(64, -78); ctx.lineTo(92, -78); ctx.closePath(); ctx.fill();
}

export function drawEnemy(ctx, enemy, x, y, time) {
  const scale = enemy.def.scale;
  shadow(ctx, x, y + 8, 66 * scale);
  ctx.save();
  const shakeX = enemy.shake > 0 ? Math.sin(time * 60) * 7 * enemy.shake : 0;
  ctx.translate(x + shakeX, y + Math.sin(time * 2 + enemy.slot * 1.7) * 5);
  ctx.scale(scale, scale);
  if (enemy.dead) ctx.globalAlpha = 0.25;
  SHAPES[enemy.def.shape](ctx, time + enemy.slot, enemy.def.tint);
  if (enemy.flash > 0) {
    ctx.globalAlpha = enemy.flash * 0.55;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.ellipse(0, -120, 80, 130, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

const ICON_GLYPH = {
  stamp: '✉', parcel: '▣', sacks: '♣', letter: '✉', wind: '≋', ink: '●',
  map: '✦', lantern: '☀', cocoa: '☕', train: '➤', seal: '◎', bell: '♪',
  arm: '✊', comet: '☄', moon: '☾', key: '⚷',
};
export function iconGlyph(icon) { return ICON_GLYPH[icon] || '✦'; }

const TYPE_COLOR = { attack: PALETTE.cardAttack, skill: PALETTE.cardSkill, power: PALETTE.cardPower, curse: PALETTE.cardCurse };

// One card, drawn at (x, y) top-left with the given size. `lift` raises and
// enlarges it (hover / selected); `dim` greys out unplayable cards.
export function drawCard(ctx, x, y, w, h, card, opts = {}) {
  const def = cardDef(card.id, card.upgraded);
  ctx.save();
  if (opts.angle) {
    ctx.translate(x + w / 2, y + h);
    ctx.rotate(opts.angle);
    ctx.translate(-w / 2, -h);
    x = 0; y = 0;
  }
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = opts.lift ? 26 : 12;
  ctx.shadowOffsetY = opts.lift ? 14 : 6;
  ctx.fillStyle = PALETTE.paper;
  roundRect(ctx, x, y, w, h, 14); ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.strokeStyle = opts.selected ? '#ffd68c' : RARITY_COLOR[def.rarity];
  ctx.lineWidth = opts.selected ? 5 : 3;
  roundRect(ctx, x, y, w, h, 14); ctx.stroke();
  // header band in the type colour
  ctx.fillStyle = TYPE_COLOR[def.type];
  ctx.beginPath();
  ctx.moveTo(x, y + 14); ctx.arcTo(x, y, x + 14, y, 14);
  ctx.lineTo(x + w - 14, y); ctx.arcTo(x + w, y, x + w, y + 14, 14);
  ctx.lineTo(x + w, y + h * 0.21); ctx.lineTo(x, y + h * 0.21);
  ctx.closePath(); ctx.fill();
  const title = def.name + (card.upgraded ? '+' : '');
  let titleSize = Math.min(17, w * 0.105);
  ctx.font = `bold ${titleSize}px Georgia, serif`;
  while (ctx.measureText(title).width > w - 52 && titleSize > 11) {
    titleSize -= 0.5;
    ctx.font = `bold ${titleSize}px Georgia, serif`;
  }
  text(ctx, title, x + 45, y + h * 0.105, titleSize, '#fdf3d8', 'left');
  // cost orb
  const orb = ctx.createRadialGradient(x + 16, y + 14, 3, x + 20, y + 20, 24);
  orb.addColorStop(0, '#ffe9b0'); orb.addColorStop(1, '#d99a3d');
  ctx.fillStyle = orb;
  ctx.beginPath(); ctx.arc(x + 20, y + 20, 19, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(x + 20, y + 20, 19, 0, Math.PI * 2); ctx.stroke();
  text(ctx, String(def.cost), x + 20, y + 21, 24, '#4a2c10');
  // art window
  const ax = x + 12, ay = y + h * 0.25, aw = w - 24, ah = h * 0.34;
  const sky = ctx.createLinearGradient(0, ay, 0, ay + ah);
  sky.addColorStop(0, '#24356e'); sky.addColorStop(1, '#4a4a86');
  ctx.fillStyle = sky;
  roundRect(ctx, ax, ay, aw, ah, 9); ctx.fill();
  ctx.fillStyle = 'rgba(255,246,216,0.9)';
  for (let i = 0; i < 9; i++) {
    const sx = ax + 12 + ((i * 47) % (aw - 24));
    const sy = ay + 8 + ((i * 29) % (ah - 18));
    ctx.beginPath(); ctx.arc(sx, sy, 1.8, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath(); ctx.arc(ax + aw - 26, ay + 24, 13, 0, Math.PI * 2); ctx.fill();
  text(ctx, iconGlyph(def.icon), x + w / 2, ay + ah / 2 + 4, ah * 0.72, '#ffd68c');
  // type line + rules text
  text(ctx, def.type.toUpperCase() + (def.exhaust ? ' · EXHAUST' : '') + (def.retain ? ' · RETAIN' : ''),
    x + w / 2, y + h * 0.645, 13, TYPE_COLOR[def.type]);
  wrapText(ctx, cardText(card.id, card.upgraded), x + w / 2, y + h * 0.73, w - 26, 16.5, '#2b2d4a', 21);
  if (opts.dim) {
    ctx.fillStyle = 'rgba(20,26,51,0.45)';
    roundRect(ctx, x, y, w, h, 14); ctx.fill();
  }
  ctx.restore();
}

export function drawButton(ctx, x, y, w, h, label, opts = {}) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
  ctx.fillStyle = opts.primary ? '#d99a3d' : opts.danger ? '#b23a2e' : '#2e3a6e';
  roundRect(ctx, x, y, w, h, 12); ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.strokeStyle = opts.hover ? '#ffeec2' : 'rgba(255,214,140,0.65)';
  ctx.lineWidth = opts.hover ? 3.5 : 2;
  roundRect(ctx, x, y, w, h, 12); ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, opts.size || 21, opts.primary ? '#3a2408' : '#fdf3d8');
  ctx.restore();
}

export function hpBar(ctx, x, y, w, hp, maxHp, block = 0) {
  ctx.fillStyle = 'rgba(10,13,30,0.78)';
  roundRect(ctx, x - w / 2, y, w, 22, 8); ctx.fill();
  const frac = Math.max(0, hp / maxHp);
  ctx.fillStyle = frac > 0.5 ? '#7bc950' : frac > 0.25 ? '#f4d35e' : '#e4572e';
  if (frac > 0) { roundRect(ctx, x - w / 2 + 2, y + 2, (w - 4) * frac, 18, 6); ctx.fill(); }
  text(ctx, `${Math.max(0, hp)} / ${maxHp}`, x, y + 12, 15, '#141a33');
  if (block > 0) {
    ctx.fillStyle = '#4ea8de';
    ctx.beginPath(); ctx.arc(x - w / 2 - 16, y + 11, 15, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#cfd8ff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x - w / 2 - 16, y + 11, 15, 0, Math.PI * 2); ctx.stroke();
    text(ctx, String(block), x - w / 2 - 16, y + 12, 16, '#0d2136');
  }
}

export function statusPips(ctx, x, y, statuses) {
  // statuses: [[label, value, color], ...] drawn as little pills in a row
  let cx = x;
  for (const [label, value, color] of statuses) {
    if (!value) continue;
    const labelText = `${label} ${value}`;
    ctx.font = 'bold 14px Georgia, serif';
    const w = ctx.measureText(labelText).width + 18;
    ctx.fillStyle = color;
    roundRect(ctx, cx, y, w, 24, 12); ctx.fill();
    text(ctx, labelText, cx + w / 2, y + 13, 14, '#141a33');
    cx += w + 7;
  }
  return cx - x;
}
