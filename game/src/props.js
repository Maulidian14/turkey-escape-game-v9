// Farm props and set pieces: everything that makes a scene read as a
// farm at a glance — farmhouse, barn, fences, corn rows, pumpkins,
// trees, barrels — plus the kitchen interior (a real room: tiled wall,
// window, hanging pots, a table and a BIG flaming oven as the backdrop)
// and the forest gate. v9 packs the scene dense on purpose: the audit
// of v8 was that half the frame was empty sky.

import { ESCAPE_DISTANCE, GROUND_Y, PALETTE, VIEW_H, VIEW_W } from './config.js';

// One prop's art, drawn at (0, GROUND_Y) after the caller translates.
export function drawPropArt(ctx, kind, seed) {
  if (kind === 'tree') {
    ctx.fillStyle = '#5b3a1e';
    ctx.fillRect(-9, -90, 18, 90);
    ctx.fillStyle = '#c65d21';
    ctx.beginPath();
    ctx.arc(0, -120, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8833a';
    ctx.beginPath();
    ctx.arc(-28, -100, 30, 0, Math.PI * 2);
    ctx.arc(30, -104, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath();
    ctx.arc(-14, -132, 7, 0, Math.PI * 2);
    ctx.arc(18, -112, 6, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'pumpkin') {
    ctx.fillStyle = '#e8641b';
    ctx.beginPath();
    ctx.ellipse(0, -22, 34, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c65d21';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, -22, 18, 26, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#5d7a35';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, -46);
    ctx.quadraticCurveTo(8, -58, 16, -54);
    ctx.stroke();
    // A carved face on the big ones.
    if (seed > 0.5) {
      ctx.fillStyle = '#2b1a0e';
      ctx.beginPath();
      ctx.moveTo(-14, -30);
      ctx.lineTo(-8, -22);
      ctx.lineTo(-2, -30);
      ctx.closePath();
      ctx.moveTo(14, -30);
      ctx.lineTo(8, -22);
      ctx.lineTo(2, -30);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-12, -14);
      ctx.lineTo(12, -14);
      ctx.lineTo(0, -8);
      ctx.closePath();
      ctx.fill();
    }
  } else if (kind === 'fence') {
    // A short fence run: two posts and two rails.
    ctx.fillStyle = PALETTE.fence;
    ctx.fillRect(-46, -64, 12, 64);
    ctx.fillRect(34, -64, 12, 64);
    ctx.fillRect(-52, -56, 104, 9);
    ctx.fillRect(-52, -30, 104, 9);
  } else if (kind === 'cornstalk') {
    // A tuft of corn stalks with golden cobs.
    ctx.strokeStyle = '#5d7a35';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    for (const dx of [-16, 0, 16]) {
      ctx.beginPath();
      ctx.moveTo(dx, 0);
      ctx.quadraticCurveTo(dx + 8, -70, dx - 4, -120);
      ctx.stroke();
    }
    ctx.fillStyle = PALETTE.corn;
    ctx.beginPath();
    ctx.ellipse(-14, -84, 9, 18, 0.3, 0, Math.PI * 2);
    ctx.ellipse(14, -96, 9, 18, -0.3, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'barrel') {
    ctx.fillStyle = '#8a5a2b';
    ctx.beginPath();
    ctx.ellipse(0, -30, 26, 32, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5b3a1e';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(0, -46, 24, 8, 0, 0, Math.PI);
    ctx.ellipse(0, -14, 24, 8, 0, 0, Math.PI);
    ctx.stroke();
  } else if (kind === 'bush') {
    ctx.fillStyle = '#c65d21';
    ctx.beginPath();
    ctx.arc(-16, -18, 22, 0, Math.PI * 2);
    ctx.arc(14, -22, 26, 0, Math.PI * 2);
    ctx.arc(0, -34, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8833a';
    ctx.beginPath();
    ctx.arc(-6, -30, 10, 0, Math.PI * 2);
    ctx.arc(12, -18, 8, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'sunflower') {
    ctx.strokeStyle = '#5d7a35';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -96);
    ctx.stroke();
    ctx.fillStyle = '#7c4a1e';
    ctx.beginPath();
    ctx.arc(0, -112, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.corn;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * 24, -112 + Math.sin(a) * 24, 12, 7, a, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Mushroom.
    ctx.fillStyle = '#b3261e';
    ctx.beginPath();
    ctx.ellipse(0, -14, 26, 14, 0, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f4ead8';
    ctx.beginPath();
    ctx.ellipse(-8, -18, 8, 5, 0, 0, Math.PI * 2);
    ctx.ellipse(10, -16, 6, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f4ead8';
    ctx.fillRect(-6, -14, 12, 14);
  }
}

// The farmhouse at the start of the run.
export function drawFarmhouse(ctx, x) {
  if (x < -280 || x > VIEW_W + 280) return;
  ctx.save();
  ctx.translate(x, GROUND_Y);
  ctx.fillStyle = '#f4ead8';
  ctx.fillRect(-110, -170, 220, 170);
  ctx.fillStyle = '#b3261e';
  ctx.beginPath();
  ctx.moveTo(-130, -170);
  ctx.lineTo(0, -250);
  ctx.lineTo(130, -170);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd97a';
  ctx.fillRect(-80, -140, 44, 44);
  ctx.fillRect(36, -140, 44, 44);
  ctx.strokeStyle = '#7c4a1e';
  ctx.lineWidth = 4;
  ctx.strokeRect(-80, -140, 44, 44);
  ctx.strokeRect(36, -140, 44, 44);
  ctx.fillStyle = '#7c4a1e';
  ctx.fillRect(-18, -90, 36, 90);
  ctx.fillStyle = '#6b4a3a';
  ctx.fillRect(72, -250, 26, 60);
  ctx.fillStyle = 'rgba(244,234,216,0.7)';
  ctx.beginPath();
  ctx.arc(85, -262, 12, 0, Math.PI * 2);
  ctx.arc(96, -282, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// The big red barn of the barn stage.
export function drawBarn(ctx, x) {
  if (x < -320 || x > VIEW_W + 320) return;
  ctx.save();
  ctx.translate(x, GROUND_Y);
  ctx.fillStyle = '#a33327';
  ctx.beginPath();
  ctx.moveTo(-140, 0);
  ctx.lineTo(-140, -150);
  ctx.quadraticCurveTo(0, -230, 140, -150);
  ctx.lineTo(140, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#f4ead8';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-140, -150);
  ctx.lineTo(140, -150);
  ctx.moveTo(0, -226);
  ctx.lineTo(0, -150);
  ctx.stroke();
  ctx.fillStyle = '#5b3a1e';
  ctx.beginPath();
  ctx.moveTo(-50, 0);
  ctx.lineTo(-50, -100);
  ctx.lineTo(50, -100);
  ctx.lineTo(50, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#f4ead8';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-50, -100);
  ctx.lineTo(50, 0);
  ctx.moveTo(50, -100);
  ctx.lineTo(-50, 0);
  ctx.stroke();
  // Hay bales stacked beside the barn door.
  ctx.fillStyle = PALETTE.hay;
  ctx.beginPath();
  ctx.ellipse(-168, -24, 34, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(168, -24, 34, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// The kitchen as a real room: tiled wall, a window with evening light,
// hanging pots and pans, a shelf of jars, a wooden table — and a BIG
// oven glowing at the back. This is the backdrop of the kitchen stage.
export function drawKitchenInterior(ctx, cameraM, now) {
  // Wall.
  ctx.fillStyle = PALETTE.kitchenWall;
  ctx.fillRect(0, 0, VIEW_W, GROUND_Y);
  ctx.fillStyle = PALETTE.kitchenWallDark;
  ctx.fillRect(0, 0, VIEW_W, 26);
  // Tiles: a checker band across the wall, scrolling slowly.
  const off = (cameraM * 6) % 72;
  for (let x = -72; x < VIEW_W + 72; x += 72) {
    for (let y = 120; y < 300; y += 60) {
      ctx.fillStyle = (Math.floor((x - off) / 72) + Math.floor(y / 60)) % 2 === 0
        ? 'rgba(255,210,63,0.16)' : 'rgba(0,0,0,0.10)';
      ctx.fillRect(x - off, y, 72, 60);
    }
  }
  // Window with warm evening light.
  ctx.fillStyle = '#3b2f2f';
  ctx.fillRect(120, 70, 180, 150);
  ctx.fillStyle = '#ffca3a';
  ctx.fillRect(132, 82, 156, 126);
  ctx.fillStyle = '#e8833a';
  ctx.beginPath();
  ctx.arc(240, 130, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3b2f2f';
  ctx.fillRect(204, 82, 10, 126);
  ctx.fillRect(132, 140, 156, 10);
  // Hanging pots and pans on a rail.
  ctx.fillStyle = '#2b2b33';
  ctx.fillRect(420, 96, 420, 8);
  for (let i = 0; i < 4; i++) {
    const px = 470 + i * 100;
    const sway = Math.sin(now / 700 + i * 1.7) * 4;
    ctx.strokeStyle = '#2b2b33';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(px, 104);
    ctx.lineTo(px + sway, 128);
    ctx.stroke();
    ctx.fillStyle = i % 2 === 0 ? '#3a3a44' : '#8a5a2b';
    ctx.beginPath();
    ctx.arc(px + sway, 152, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1c1c22';
    ctx.beginPath();
    ctx.arc(px + sway, 152, 20, 0, Math.PI * 2);
    ctx.fill();
  }
  // Shelf of jars.
  ctx.fillStyle = '#7c4a1e';
  ctx.fillRect(900, 150, 260, 12);
  const jarColors = ['#e8b64c', '#c65d21', '#7fb069', '#d64541'];
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = jarColors[i];
    ctx.beginPath();
    ctx.roundRect(916 + i * 58, 104, 40, 46, 8);
    ctx.fill();
    ctx.fillStyle = '#3b2f2f';
    ctx.fillRect(924 + i * 58, 96, 24, 10);
  }
  // Wooden table with a pie and a carving board.
  ctx.fillStyle = '#7c4a1e';
  ctx.fillRect(60, 430, 420, 24);
  ctx.fillRect(90, 454, 18, 146);
  ctx.fillRect(430, 454, 18, 146);
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.ellipse(180, 424, 52, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#b3261e';
  ctx.beginPath();
  ctx.ellipse(180, 420, 34, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5b3a1e';
  ctx.fillRect(300, 414, 120, 16);
  // The BIG oven at the back of the room, fire roaring.
  const ox = 1020;
  const flick = Math.sin(now / 90) * 8;
  ctx.fillStyle = '#2b2b33';
  ctx.beginPath();
  ctx.roundRect(ox - 110, GROUND_Y - 300, 220, 300, 14);
  ctx.fill();
  ctx.fillStyle = PALETTE.ovenFire;
  ctx.beginPath();
  ctx.roundRect(ox - 84, GROUND_Y - 250, 168, 110, 8);
  ctx.fill();
  for (let i = -1; i <= 1; i++) {
    const h = 60 + Math.sin(now / 90 + i * 2.1) * 10 + flick * 0.4;
    ctx.fillStyle = i === 0 ? PALETTE.ovenFlame : PALETTE.ovenFire;
    ctx.beginPath();
    ctx.moveTo(ox + i * 52 - 26, GROUND_Y - 140);
    ctx.quadraticCurveTo(ox + i * 52 - 30, GROUND_Y - 140 - h, ox + i * 52, GROUND_Y - 140 - h - 22);
    ctx.quadraticCurveTo(ox + i * 52 + 30, GROUND_Y - 140 - h, ox + i * 52 + 26, GROUND_Y - 140);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#e8e8ec';
  ctx.beginPath();
  ctx.arc(ox, GROUND_Y - 272, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HOT!', ox, GROUND_Y - 40);
}

// The forest gate at the end of the route: two tall pines and a wooden
// arch that says FREEDOM.
export function drawForestGate(ctx, x) {
  if (x < -220 || x > VIEW_W + 220) return;
  ctx.save();
  ctx.translate(x, GROUND_Y);
  for (const px of [-120, 120]) {
    ctx.fillStyle = '#2f6b3a';
    ctx.beginPath();
    ctx.moveTo(px - 55, -60);
    ctx.lineTo(px, -260);
    ctx.lineTo(px + 55, -60);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1e4d27';
    ctx.beginPath();
    ctx.moveTo(px - 40, -130);
    ctx.lineTo(px, -260);
    ctx.lineTo(px + 40, -130);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5b3a1e';
    ctx.fillRect(px - 10, -60, 20, 60);
  }
  ctx.fillStyle = '#7c4a1e';
  ctx.fillRect(-120, -280, 240, 26);
  ctx.fillStyle = '#f4ead8';
  ctx.fillRect(-120, -280, 240, 6);
  ctx.fillStyle = PALETTE.corn;
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('FREEDOM', 0, -300);
  // A carpet of fallen leaves at the gate.
  ctx.fillStyle = '#e8b64c';
  for (let i = 0; i < 10; i++) {
    ctx.beginPath();
    ctx.ellipse(-160 + i * 36, 8 + (i % 3) * 8, 8, 4, i * 0.7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// Autumn leaves drifting down through the air, so the sky is never empty.
export function drawFallingLeaves(ctx, distance, now) {
  const leaves = ['#e8b64c', '#e8641b', '#c65d21', '#ffd23f'];
  for (let i = 0; i < 14; i++) {
    const lx = ((i * 211 + distance * 22 + Math.sin(now / 900 + i) * 30) % 1400 + 1400) % 1400 - 60;
    const ly = ((i * 97 + now / 28) % 520 + 520) % 520 + 20;
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(Math.sin(now / 500 + i * 2) * 0.8);
    ctx.fillStyle = leaves[i % leaves.length];
    ctx.beginPath();
    ctx.ellipse(0, 0, 9, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
