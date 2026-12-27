/**
 * Pure zero-dependency Glicko-2 & Live In-Play Arena Odds Engine (@cass).
 */

const GLICKO2_SCALE = 173.7178;

export function toGlicko2(rating, rd = 350) {
  return {
    mu: (rating - 1500) / GLICKO2_SCALE,
    phi: rd / GLICKO2_SCALE,
  };
}

export function gFunc(phi) {
  return 1 / Math.sqrt(1 + (3 * phi * phi) / (Math.PI * Math.PI));
}

/**
 * Exact Glicko-2 expected win probability for Contender A vs Contender B.
 */
export function glickoWinProb(rA, rdA, rB, rdB) {
  const a = toGlicko2(rA, rdA);
  const b = toGlicko2(rB, rdB);
  const phiCombined = Math.sqrt(a.phi * a.phi + b.phi * b.phi);
  const g = gFunc(phiCombined);
  return 1 / (1 + Math.exp(-g * (a.mu - b.mu)));
}

/**
 * Convert true win probability (0..1) to vig-adjusted Decimal odds.
 */
export function probToDecimal(p, vig = 0.04) {
  const clamped = Math.min(0.98, Math.max(0.02, p));
  const implied = Math.min(0.99, clamped * (1 + vig / 2));
  return Number((1 / implied).toFixed(2));
}

/**
 * Convert true win probability (0..1) to vig-adjusted American odds string.
 */
export function probToAmerican(p, vig = 0.04) {
  const dec = probToDecimal(p, vig);
  if (dec >= 2.0) {
    return `+${Math.round((dec - 1) * 100)}`;
  }
  return `${Math.round(-100 / (dec - 1))}`;
}

/**
 * Adjust pre-match probability for live in-play Arena test state.
 */
export function liveInPlayAdjust(preProb, state = {}) {
  let p = preProb;
  if (state.opponentRuntimeError) {
    p = Math.min(0.92, Math.max(0.80, p + 0.45));
  }
  if (state.selfPassedAll && !state.opponentSubmitted) {
    const speedBonus = state.durationMs && state.durationMs <= 20 ? 0.22 : 0.14;
    p = Math.min(0.90, p + speedBonus);
  }
  if (state.opponentPassedAll && !state.selfSubmitted) {
    const speedPenalty = state.opponentDurationMs && state.opponentDurationMs <= 20 ? 0.22 : 0.14;
    p = Math.max(0.10, p - speedPenalty);
  }
  return Number(p.toFixed(4));
}
