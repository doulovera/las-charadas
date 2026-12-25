// Tilt (radians) past the centre that counts as a gesture, and how close to the centre
// the phone has to come back before the next gesture is accepted.
export const TILT_TRIGGER = 0.52;
export const TILT_REARM = 0.2;

// Practice only: the phone counts as still when this many readings in a row stay this close.
const SETTLE_SAMPLES = 8;
const SETTLE_RANGE = 0.08;

/** Shortest signed difference between two angles, in (-π, π]. */
export function angleDelta(angle: number, reference: number) {
  const delta = angle - reference;
  return Math.atan2(Math.sin(delta), Math.cos(delta));
}

export type PracticeStep = 'up' | 'down';

export type PracticeTilt = {
  /** Null until the phone has been held still in the hand. */
  neutral: number | null;
  recent: number[];
  /** Back near the centre after the first gesture. */
  returned: boolean;
};

export const PRACTICE_START: PracticeTilt = { neutral: null, recent: [], returned: false };

/**
 * One sensor reading of the practice step. Same angles as a round, but the phone is
 * in the hand and has just been turned sideways, so the centre is only taken once it settles.
 */
export function trackPractice(state: PracticeTilt, step: PracticeStep, tilt: number): { state: PracticeTilt; done: boolean } {
  const recent = [...state.recent, tilt].slice(-SETTLE_SAMPLES);
  const isStill = recent.length === SETTLE_SAMPLES && recent.every((value) => Math.abs(angleDelta(value, tilt)) < SETTLE_RANGE);
  if (state.neutral === null) return { state: { ...state, recent, neutral: isStill ? tilt : null }, done: false };

  const delta = angleDelta(tilt, state.neutral);
  if (step === 'up') {
    // Held still far off in the other direction: they were still turning the phone into place.
    const neutral = isStill && delta > TILT_TRIGGER ? tilt : state.neutral;
    return { state: { ...state, recent, neutral }, done: delta < -TILT_TRIGGER };
  }
  const returned = state.returned || delta > -TILT_REARM;
  return { state: { ...state, recent, returned }, done: returned && delta > TILT_TRIGGER };
}
