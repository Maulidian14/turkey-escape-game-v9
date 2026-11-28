// Obstacles and thrown knives: fences and hay bales to jump, ovens with
// fire to clear, and the farmer's carving knives arcing in from behind.
// v9 adds one new hazard per stage: in the BARN, hay bales DROP from the
// loft as the turkey runs under them (telegraphed by a shadow and a "!",
// then they sit as a bale to jump); in the KITCHEN, frying pans ROLL
// along the floor at the turkey — jump them. Spawning is distance-based
// and seeded, so the same run always meets the same obstacles in the
// same order.

import { GROUND_Y, PALETTE, VIEW_W } from './config.js';

const SPAWN_PLAN = [
  // d (metres), kind. Ovens only appear from the kitchen stage on.
  [70, 'fence'], [120, 'bale'], [165, 'fence'], [210, 'bale'], [255, 'fence'],
  [320, 'fence'], [360, 'bale'], [405, 'fence'], [450, 'bale'], [500, 'fence'],
  [545, 'bale'], [585, 'fence'],
  [620, 'oven'], [660, 'fence'], [700, 'oven'], [740, 'bale'], [775, 'oven'],
  [810, 'fence'], [835, 'oven'],
  [865, 'fence'], [885, 'bale'],
];

// Barn hazard: a hay bale drops from the loft. Triggered by distance.
const FALLING_BALES = [380, 470, 560];
// Kitchen hazard: a frying pan rolls in from the right. Triggered by distance.
// Placed in clear stretches on purpose: each pan's threat window (about
// 20 m from where it is first jumped to where it rolls past) sits BETWEEN
// the fixed obstacles — 630 clears the 620 oven and lands before the 660
// fence, 710 clears the 700 oven and lands before the 740 bale, 845
// clears the 835 oven and lands before the 865 fence. A pan on top of
// another obstacle is a pile-up no jump can save.
const ROLLING_PANS = [630, 710, 845];

export class ObstacleField {
  constructor() {
    this.obstacles = SPAWN_PLAN.map(([d, kind]) => ({ d, kind, hit: false }));
    this.knives = []; // thrown knives in flight: {x, y, vx, vy, rot}
    // Falling bales: {d, state: waiting|falling|landed|gone, y, vy, timer}
    this.fallingBales = FALLING_BALES.map((d) => ({ d, state: 'waiting', y: -60, vy: 0, timer: 0 }));
    // Rolling pans: {d, active, spawned, x, vx}. A pan spawns once —
    // once it has rolled in (or hit), it never comes back: without the
    // `spawned` flag the spawn condition (distance past d-25) would keep
    // re-arming it and the kitchen would fill with the same pan forever.
    // A pan rolls FAST (420 px/s): one jump (0.93 s in the air) carries
    // the turkey 390 px past it, so a single well-timed jump clears it —
    // a slow pan outlasts a jump and the turkey lands on it.
    this.pans = ROLLING_PANS.map((d) => ({ d, active: false, spawned: false, x: VIEW_W + 80, vx: -420 }));
  }

  reset() {
    for (const o of this.obstacles) o.hit = false;
    this.knives = [];
    for (const b of this.fallingBales) {
      b.state = 'waiting';
      b.y = -60;
      b.vy = 0;
      b.timer = 0;
    }
    for (const p of this.pans) {
      p.active = false;
      p.spawned = false;
      p.x = VIEW_W + 80;
    }
  }

  // Throw a knife from the farmer toward the turkey's feet: a low, flat
  // throw that skims the ground, so a jump always clears it and standing
  // still always gets hit. The target is the ground under the turkey,
  // never the turkey's mid-air position — the farmer aims at where it runs.
  throwKnife(fromX, fromY, targetX, targetY) {
    const dx = targetX - fromX;
    // A fixed 0.7-second flight: quick enough that it never lingers under
    // a landing turkey, slow enough to see coming and jump.
    const flight = 0.7;
    this.knives.push({
      x: fromX,
      y: fromY - 120,
      vx: dx / flight,
      vy: (targetY - (fromY - 120)) / flight,
      rot: 0,
    });
  }

  update(dt, distance, screenX) {
    // Knives fly straight: no gravity, so their line stays low and readable.
    for (const k of this.knives) {
      k.x += k.vx * dt;
      k.y += k.vy * dt;
      k.rot += dt * 9;
    }
    this.knives = this.knives.filter((k) => k.x < VIEW_W + 80 && k.y < GROUND_Y - 2);

    // Falling bales: drop when the turkey is 8 m out, land, sit as a bale
    // for a while, then the farmer's helper carts them away.
    for (const b of this.fallingBales) {
      if (b.state === 'waiting' && distance > b.d - 8) {
        b.state = 'falling';
        b.y = -60;
        b.vy = 60;
      } else if (b.state === 'falling') {
        b.vy += 2600 * dt;
        b.y += b.vy * dt;
        if (b.y >= GROUND_Y - 78) {
          b.y = GROUND_Y - 78;
          b.state = 'landed';
          b.timer = 2.5;
        }
      } else if (b.state === 'landed') {
        b.timer -= dt;
        if (b.timer <= 0) b.state = 'gone';
      }
    }

    // Rolling pans: roll in from the right once the turkey is near.
    // Each pan rolls in exactly once (see `spawned` above).
    for (const p of this.pans) {
      if (!p.active && !p.spawned && distance > p.d - 25) {
        p.active = true;
        p.spawned = true;
        p.x = VIEW_W + 80;
      } else if (p.active) {
        p.x += p.vx * dt;
        if (p.x < -90) p.active = false;
      }
    }
  }

  // Obstacles near the turkey's route distance, with screen positions.
  near(distance, screenX) {
    const out = [];
    for (const o of this.obstacles) {
      const x = screenX(o.d, distance);
      if (x > -140 && x < VIEW_W + 140) out.push({ ...o, x });
    }
    return out;
  }

  // Screen x of a falling/landed bale, for the autopilot and the draw.
  baleScreenX(b, distance, screenX) {
    return screenX(b.d, distance);
  }

  // Check the turkey against obstacles, knives, falling bales and pans.
  // Returns 'hit' | 'knife' | 'bale' | 'pan' | null.
  checkHits(turkeyBox, distance, screenX, invulnerable, turkeyHidden) {
    if (invulnerable) return null;
    for (const o of this.near(distance, screenX)) {
      if (o.hit) continue;
      const dims = o.kind === 'oven'
        ? { w: 110, h: 170 }
        : o.kind === 'bale'
          ? { w: 96, h: 78 }
          : { w: 70, h: 96 };
      const box = { x: o.x - dims.w / 2, y: GROUND_Y - dims.h, w: dims.w, h: dims.h };
      if (overlap(turkeyBox, box)) {
        o.hit = true;
        return 'hit';
      }
    }
    // A falling bale crushes anything under it; a landed one is a bale.
    for (const b of this.fallingBales) {
      if (b.state === 'gone' || b.state === 'waiting') continue;
      const x = screenX(b.d, distance);
      const box = b.state === 'falling'
        ? { x: x - 48, y: b.y, w: 96, h: 78 }
        : { x: x - 48, y: GROUND_Y - 78, w: 96, h: 78 };
      if (overlap(turkeyBox, box)) return 'bale';
    }
    // A rolling pan: jump it. It rolls harmlessly past a hidden turkey —
    // the haystack shields the bird.
    if (!turkeyHidden) {
      for (const p of this.pans) {
        if (!p.active) continue;
        const box = { x: p.x - 32, y: GROUND_Y - 34, w: 64, h: 34 };
        if (overlap(turkeyBox, box)) {
          p.active = false;
          return 'pan';
        }
      }
    }
    for (const k of this.knives) {
      // A hidden turkey is safe from thrown knives: the farmer cannot
      // see it in the hay, so he throws at empty ground. (Pans are
      // skipped the same way above.)
      if (turkeyHidden) break;
      const box = { x: k.x - 17, y: k.y - 5, w: 34, h: 10 };
      if (overlap(turkeyBox, box)) {
        this.knives = this.knives.filter((n) => n !== k);
        return 'knife';
      }
    }
    return null;
  }

  draw(ctx, distance, screenX, now) {
    for (const o of this.near(distance, screenX)) {
      if (o.kind === 'fence') this._fence(ctx, o.x);
      else if (o.kind === 'bale') this._bale(ctx, o.x);
      else this._oven(ctx, o.x, now, distance);
    }
    // Falling bales: shadow + "!" while dropping, then the bale itself.
    for (const b of this.fallingBales) {
      if (b.state === 'gone' || b.state === 'waiting') continue;
      const x = screenX(b.d, distance);
      if (x < -120 || x > VIEW_W + 120) continue;
      if (b.state === 'falling') {
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        ctx.beginPath();
        ctx.ellipse(x, GROUND_Y + 6, 52, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ff5b4d';
        ctx.font = 'bold 36px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('!', x, GROUND_Y - 120);
      }
      ctx.save();
      ctx.translate(x, b.state === 'falling' ? b.y + 39 : GROUND_Y);
      ctx.fillStyle = PALETTE.hayDark;
      ctx.beginPath();
      ctx.ellipse(0, -36, 52, 38, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.hay;
      ctx.beginPath();
      ctx.ellipse(0, -40, 44, 32, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = PALETTE.hayDark;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, -40, 30, 20, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    // Rolling pans.
    for (const p of this.pans) {
      if (!p.active) continue;
      ctx.save();
      ctx.translate(p.x, GROUND_Y);
      ctx.rotate((p.x * 0.02) % (Math.PI * 2));
      ctx.fillStyle = PALETTE.panBody;
      ctx.beginPath();
      ctx.arc(0, -17, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1c1c22';
      ctx.beginPath();
      ctx.arc(0, -17, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.panHandle;
      ctx.fillRect(22, -22, 34, 9);
      ctx.restore();
      // A little warning puff of steam above a rolling pan.
      ctx.fillStyle = 'rgba(244,234,216,0.8)';
      ctx.font = 'bold 22px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', p.x, GROUND_Y - 70);
    }
    for (const k of this.knives) this._knife(ctx, k);
  }

  _fence(ctx, x) {
    ctx.save();
    ctx.translate(x, GROUND_Y);
    ctx.fillStyle = PALETTE.fence;
    ctx.fillRect(-34, -96, 10, 96);
    ctx.fillRect(24, -96, 10, 96);
    ctx.fillRect(-44, -84, 88, 10);
    ctx.fillRect(-44, -52, 88, 10);
    ctx.fillStyle = '#e8b64c';
    ctx.beginPath();
    ctx.moveTo(-40, -96);
    ctx.lineTo(40, -96);
    ctx.lineTo(0, -112);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  _bale(ctx, x) {
    ctx.save();
    ctx.translate(x, GROUND_Y);
    ctx.fillStyle = PALETTE.hayDark;
    ctx.beginPath();
    ctx.ellipse(0, -36, 52, 38, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.hay;
    ctx.beginPath();
    ctx.ellipse(0, -40, 44, 32, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.hayDark;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, -40, 30, 20, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // The oven: squat iron box, fire licking out of the top. In the
  // kitchen stage it is BIG — the room's heart, not a small box in a field.
  _oven(ctx, x, now, distance) {
    const big = distance >= 600 && distance < 850;
    const s = big ? 1.35 : 1;
    ctx.save();
    ctx.translate(x, GROUND_Y);
    ctx.scale(s, s);
    ctx.fillStyle = PALETTE.ovenBody;
    ctx.beginPath();
    ctx.roundRect(-45, -118, 90, 118, 10);
    ctx.fill();
    ctx.fillStyle = '#2b2b33';
    ctx.beginPath();
    ctx.roundRect(-33, -96, 66, 62, 6);
    ctx.fill();
    ctx.fillStyle = PALETTE.ovenFire;
    ctx.fillRect(-33, -96, 66, 10);
    ctx.fillStyle = '#e8e8ec';
    ctx.beginPath();
    ctx.arc(0, -110, 7, 0, Math.PI * 2);
    ctx.fill();
    // Fire licking out of the top: three animated flames.
    for (let i = -1; i <= 1; i++) {
      const flick = Math.sin(now / 90 + i * 2.1) * 8;
      const h = 34 + flick;
      ctx.fillStyle = i === 0 ? PALETTE.ovenFlame : PALETTE.ovenFire;
      ctx.beginPath();
      ctx.moveTo(i * 24 - 12, -118);
      ctx.quadraticCurveTo(i * 24 - 15, -118 - h, i * 24, -118 - h - 14);
      ctx.quadraticCurveTo(i * 24 + 15, -118 - h, i * 24 + 12, -118);
      ctx.closePath();
      ctx.fill();
    }
    // Danger sign.
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath();
    ctx.moveTo(0, -60);
    ctx.lineTo(14, -36);
    ctx.lineTo(-14, -36);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2b1a0e';
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', 0, -40);
    ctx.restore();
  }

  _knife(ctx, k) {
    ctx.save();
    ctx.translate(k.x, k.y);
    ctx.rotate(k.rot);
    ctx.fillStyle = PALETTE.knifeHandle;
    ctx.fillRect(-26, -4, 12, 8);
    ctx.fillStyle = PALETTE.knife;
    ctx.beginPath();
    ctx.moveTo(-14, -7);
    ctx.lineTo(26, -2);
    ctx.lineTo(-14, 3);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

export function overlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

// The next ground obstacle ahead of the turkey, for the autopilot.
// A landed falling bale counts as a bale to jump.
export function nextObstacleAhead(field, distance) {
  let best = null;
  for (const o of field.obstacles) {
    if (o.d > distance + 0.5 && (!best || o.d < best.d)) best = o;
  }
  for (const b of field.fallingBales) {
    if (b.state === 'landed' && b.d > distance + 0.5 && (!best || b.d < best.d)) {
      best = { d: b.d, kind: 'bale' };
    }
  }
  return best;
}

// A bale still falling ahead of the turkey: slow down, do not run under it.
export function fallingBaleAhead(field, distance) {
  for (const b of field.fallingBales) {
    if (b.state === 'falling' && b.d - distance > -1 && b.d - distance < 7) return b;
  }
  return null;
}

// The nearest rolling pan still on screen, for the autopilot.
export function nextPanAhead(field) {
  for (const p of field.pans) {
    if (p.active) return p;
  }
  return null;
}
