import test from "node:test";
import assert from "node:assert/strict";
import { glickoWinProb, probToDecimal, probToAmerican, liveInPlayAdjust } from "./glicko_odds.mjs";

test("Glicko-2 symmetry for equal ratings", () => {
  const p = glickoWinProb(1500, 350, 1500, 350);
  assert.equal(Number(p.toFixed(4)), 0.5);
});

test("Glicko-2 favors higher rated contender and sums to 1", () => {
  const pA = glickoWinProb(1662.2, 290.2, 1337.8, 290.2);
  const pB = glickoWinProb(1337.8, 290.2, 1662.2, 290.2);
  assert.ok(pA > 0.65 && pA < 0.85, `Expected 0.65..0.85, got ${pA}`);
  assert.equal(Number((pA + pB).toFixed(6)), 1.0);
});

test("American and Decimal odds formatting", () => {
  assert.ok(probToAmerican(0.75).startsWith("-"));
  assert.ok(probToAmerican(0.25).startsWith("+"));
  assert.ok(probToDecimal(0.5, 0.04) < 2.0);
});

test("Live in-play adjustment reflects runtime error swing", () => {
  const swung = liveInPlayAdjust(0.23, { opponentRuntimeError: true });
  assert.ok(swung >= 0.80, `Expected >=0.80 after opponent runtime error, got ${swung}`);
});
