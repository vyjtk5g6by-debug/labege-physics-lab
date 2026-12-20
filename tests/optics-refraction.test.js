'use strict';
const assert = require('node:assert/strict');

// Snell's law: n1 * sin(alpha) = n2 * sin(beta).
function refraction(n1, n2, alphaDeg) {
  const sinBeta = n1 * Math.sin(alphaDeg * Math.PI / 180) / n2;
  if (sinBeta > 1 + 1e-12) return { totalInternalReflection: true, betaDeg: null };
  return { totalInternalReflection: false, betaDeg: Math.asin(Math.max(-1, Math.min(1, sinBeta))) * 180 / Math.PI };
}

const normal = refraction(1, 1.5, 30);
assert.equal(normal.totalInternalReflection, false);
assert.ok(Math.abs(normal.betaDeg - 19.4712206345) < 1e-8);

const critical = refraction(1.5, 1, 41.8103148958);
assert.equal(critical.totalInternalReflection, false);
assert.ok(Math.abs(critical.betaDeg - 90) < 1e-6);

const beyondCritical = refraction(1.5, 1, 45);
assert.equal(beyondCritical.totalInternalReflection, true);
assert.equal(beyondCritical.betaDeg, null);

const grazing = refraction(1.5, 1, 90);
assert.equal(grazing.totalInternalReflection, true);
console.log('Optics refraction regression tests: 4 cases passed.');
function freeFallHeight(h0, t, g = 10) {
  return Math.max(0, h0 - 0.5 * g * t * t);
}
assert.equal(freeFallHeight(20, 0), 20);
assert.equal(freeFallHeight(20, 1), 15);
assert.equal(freeFallHeight(20, 2), 0);
assert.equal(freeFallHeight(20, 3), 0);
console.log('Free-fall height-time regression tests: 4 cases passed.');

