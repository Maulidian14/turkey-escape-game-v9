// The stages: which stretch of the escape route the turkey is on, what
// it is called, and how the chase tightens as the run goes on. The
// kitchen is the hardest stretch — the farmer throws fastest there.

import { STAGES } from './config.js';

export function stageAt(distance) {
  for (let i = 0; i < STAGES.length; i++) {
    if (distance < STAGES[i].to || i === STAGES.length - 1) return i;
  }
  return 0;
}

export function stageName(distance) {
  return STAGES[stageAt(distance)].name;
}

export function stageOf(distance) {
  return STAGES[stageAt(distance)];
}

// How much faster the farmer closes in, per stage: the kitchen and the
// forest sprint are the least forgiving stretches of the run.
export function farmerDriftBonus(stageIndex) {
  return [0, 1.5, 3, 4.5][stageIndex] || 0;
}
