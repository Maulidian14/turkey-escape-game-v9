// The world: the escape route itself. Four stages — farmyard, barn,
// kitchen, forest gate — each with its own sky, buildings and props, all
// drawn as parallax layers that scroll past as the turkey runs. v9 packs
// the route dense: a prop every ~30 m, fence runs, corn rows and falling
// leaves, so no frame is ever half empty sky. The kitchen stage is a
// real interior (see props.js), not an open field. Corn and haystacks
// (hiding spots) are spawned here too.

import { ESCAPE_DISTANCE, GROUND_Y, PALETTE, VIEW_H, VIEW_W } from './config.js';
import { stageAt, stageName, stageOf } from './stages.js';
import { mulberry32, pick } from './random.js';
import {
  drawBarn, drawFallingLeaves, drawFarmhouse, drawForestGate,
  drawKitchenInterior, drawPropArt,
} from './props.js';

export { stageAt, stageName };

// Decorative props along the route: dense on purpose, one every ~30 m.
function makeProps(rng) {
  const props = [];
  const kinds = ['tree', 'pumpkin', 'fence', 'barrel', 'bush', 'cornstalk', 'sunflower', 'mushroom'];
  for (let d = 30; d < ESCAPE_DISTANCE; d += 26 + rng() * 22) {
    props.push({ d, kind: pick(rng, kinds), seed: rng() });
  }
  return props;
}

export class World {
  constructor(seed = 20261128) {
    this.rng = mulberry32(seed);
    this.props = makeProps(this.rng);
    this.corn = []; // {d, y, taken}
    this.haystacks = []; // {d, w}
    this._spawnPickups();
  }

  _spawnPickups() {
    const rng = mulberry32(777);
    // Corn in little arcs: some low, some high enough to need a jump.
    for (let d = 25; d < ESCAPE_DISTANCE - 30; d += 28 + rng() * 30) {
      const high = rng() < 0.35;
      this.corn.push({ d, y: high ? GROUND_Y - 190 : GROUND_Y - 70, taken: false });
    }
    // Haystacks to hide in: roughly one per stage, never in the final sprint.
    // Kept clear of the ovens (620, 700, 775, 835) so the hay is visible.
    for (const d of [180, 420, 690, 800]) {
      this.haystacks.push({ d, w: 130 });
    }
  }

  // Convert a route distance (metres) to a screen x for a given camera.
  screenX(d, cameraM) {
    return (d - cameraM) * 34 + 340;
  }

  haystackAt(distance) {
    for (const h of this.haystacks) {
      if (Math.abs(distance - h.d) < h.w / 34 / 2 + 1.2) return h;
    }
    return null;
  }

  drawSky(ctx, distance, cameraM, now) {
    const stage = stageOf(distance);
    if (stageAt(distance) === 2) {
      // The kitchen is indoors: a real room, not a field with an oven.
      drawKitchenInterior(ctx, cameraM, now);
      return;
    }
    const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
    grad.addColorStop(0, stage.skyTop);
    grad.addColorStop(0.75, stage.skyBottom);
    grad.addColorStop(1, '#e8a04c');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);

    // Sun.
    ctx.fillStyle = PALETTE.sun;
    ctx.beginPath();
    ctx.arc(1080, 110, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,217,122,0.35)';
    ctx.beginPath();
    ctx.arc(1080, 110, 78, 0, Math.PI * 2);
    ctx.fill();

    // Clouds drift slowly with the camera.
    ctx.fillStyle = PALETTE.cloud;
    for (let i = 0; i < 5; i++) {
      const cx = ((i * 397 - cameraM * 8) % 1500 + 1500) % 1500 - 110;
      const cy = 70 + (i % 3) * 55;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 62, 20, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 44, cy + 6, 44, 16, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Falling leaves, so the sky is never empty.
    drawFallingLeaves(ctx, distance, now);
  }

  drawHills(ctx, cameraM, distance) {
    if (stageAt(distance) === 2) return; // indoors: no hills in the kitchen
    ctx.fillStyle = PALETTE.hillFar;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    for (let x = 0; x <= VIEW_W; x += 40) {
      const wx = x + cameraM * 12;
      ctx.lineTo(x, GROUND_Y - 90 - Math.sin(wx * 0.004) * 46);
    }
    ctx.lineTo(VIEW_W, GROUND_Y);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = PALETTE.hillNear;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    for (let x = 0; x <= VIEW_W; x += 40) {
      const wx = x + cameraM * 26;
      ctx.lineTo(x, GROUND_Y - 34 - Math.sin(wx * 0.006 + 2) * 22);
    }
    ctx.lineTo(VIEW_W, GROUND_Y);
    ctx.closePath();
    ctx.fill();
  }

  drawBuildings(ctx, distance, cameraM) {
    const stage = stageAt(distance);
    // Farmhouse on the left of the farmyard, barn in the barn stage,
    // forest gate at the end. The kitchen stage is an interior already.
    if (stage === 0) drawFarmhouse(ctx, this.screenX(60, cameraM));
    if (stage === 1) drawBarn(ctx, this.screenX(430, cameraM));
    if (stage === 3 || distance > 820) {
      drawForestGate(ctx, this.screenX(ESCAPE_DISTANCE, cameraM));
    }
  }

  drawProp(ctx, prop, cameraM) {
    // The kitchen is indoors: only kitchen-fitting props belong there —
    // a pumpkin or a barrel, never a fence, a tree or corn stalks.
    // (cameraM is the route distance the camera sits at.)
    if (stageAt(cameraM) === 2 && prop.kind !== 'pumpkin' && prop.kind !== 'barrel') return;
    const x = this.screenX(prop.d, cameraM);
    if (x < -140 || x > VIEW_W + 140) return;
    ctx.save();
    ctx.translate(x, GROUND_Y);
    drawPropArt(ctx, prop.kind, prop.seed);
    ctx.restore();
  }

  drawGround(ctx, distance) {
    const stage = stageOf(distance);
    if (stageAt(distance) === 2) {
      // Kitchen floor: warm wood planks.
      ctx.fillStyle = PALETTE.kitchenFloor;
      ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      for (let x = 0; x < VIEW_W; x += 90) ctx.fillRect(x, GROUND_Y, 3, VIEW_H - GROUND_Y);
      ctx.fillRect(0, GROUND_Y, VIEW_W, 6);
      return;
    }
    ctx.fillStyle = stage.ground;
    ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(0, GROUND_Y, VIEW_W, 6);
    // Scattered autumn leaves on the ground.
    ctx.fillStyle = '#e8b64c';
    for (let i = 0; i < 26; i++) {
      const lx = ((i * 173 + distance * 34) % 1400 + 1400) % 1400 - 60;
      const ly = GROUND_Y + 18 + ((i * 37) % 86);
      ctx.beginPath();
      ctx.ellipse(lx, ly, 7, 4, (i % 5) * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
    // Grass tufts along the top of the ground.
    ctx.strokeStyle = 'rgba(93,122,53,0.9)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 18; i++) {
      const gx = ((i * 251 + distance * 34) % 1350 + 1350) % 1350 - 40;
      ctx.beginPath();
      ctx.moveTo(gx, GROUND_Y + 4);
      ctx.lineTo(gx - 5, GROUND_Y - 10);
      ctx.moveTo(gx + 4, GROUND_Y + 4);
      ctx.lineTo(gx + 8, GROUND_Y - 12);
      ctx.stroke();
    }
  }

  drawHaystack(ctx, h, cameraM, turkeyHiddenHere) {
    const x = this.screenX(h.d, cameraM);
    if (x < -160 || x > VIEW_W + 160) return;
    ctx.save();
    ctx.translate(x, GROUND_Y);
    ctx.fillStyle = PALETTE.hayDark;
    ctx.beginPath();
    ctx.ellipse(0, -46, 78, 52, 0, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.hay;
    ctx.beginPath();
    ctx.ellipse(0, -52, 66, 46, 0, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.hayDark;
    ctx.lineWidth = 3;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 22, -96);
      ctx.lineTo(i * 26, -40);
      ctx.stroke();
    }
    if (turkeyHiddenHere) {
      // The turkey's tail feathers poke out of the hay.
      ctx.fillStyle = PALETTE.turkeyTail;
      for (let i = -1; i <= 1; i++) {
        ctx.save();
        ctx.translate(i * 16, -92);
        ctx.rotate(i * 0.3);
        ctx.beginPath();
        ctx.ellipse(0, -16, 8, 22, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    ctx.restore();
  }

  drawCorn(ctx, corn, cameraM) {
    const x = this.screenX(corn.d, cameraM);
    if (x < -40 || x > VIEW_W + 40) return;
    ctx.save();
    ctx.translate(x, corn.y);
    const bob = Math.sin(corn.d * 7) * 4;
    ctx.translate(0, bob);
    ctx.fillStyle = PALETTE.corn;
    ctx.beginPath();
    ctx.ellipse(0, 0, 13, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d9a400';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-7, -14);
    ctx.lineTo(-7, 14);
    ctx.moveTo(0, -18);
    ctx.lineTo(0, 18);
    ctx.moveTo(7, -14);
    ctx.lineTo(7, 14);
    ctx.stroke();
    ctx.fillStyle = PALETTE.cornHusk;
    ctx.beginPath();
    ctx.moveTo(-12, 8);
    ctx.quadraticCurveTo(-20, 26, -8, 30);
    ctx.lineTo(-2, 12);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}
