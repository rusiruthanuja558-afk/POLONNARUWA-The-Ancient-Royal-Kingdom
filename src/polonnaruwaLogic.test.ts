import test from 'node:test';
import assert from 'node:assert/strict';
import {
  wrapIndex,
  getShortestOffset,
  computeCoverflowTransform,
  resolveText,
  projectGeoToSvg,
} from './polonnaruwaLogic';

test('wrapIndex handles positive and negative overflow across 20 gallery items', () => {
  assert.equal(wrapIndex(0, 20), 0);
  assert.equal(wrapIndex(20, 20), 0);
  assert.equal(wrapIndex(-1, 20), 19);
  assert.equal(wrapIndex(23, 20), 3);
});

test('getShortestOffset computes minimal circular distance for infinite looping', () => {
  assert.equal(getShortestOffset(19, 0, 20), -1);
  assert.equal(getShortestOffset(0, 19, 20), 1);
  assert.equal(getShortestOffset(2, 0, 20), 2);
});

test('computeCoverflowTransform centers active slide and tilts flanking slides symmetrically', () => {
  const center = computeCoverflowTransform(0, 0, 20);
  assert.equal(center.scale, 1);
  assert.equal(center.opacity, 1);
  assert.equal(center.rotateYDeg, -0);

  const right = computeCoverflowTransform(1, 0, 20);
  const left = computeCoverflowTransform(19, 0, 20);
  assert.equal(right.visible, true);
  assert.equal(left.visible, true);
  assert.equal(right.scale, left.scale);
  assert.equal(right.rotateYDeg, -left.rotateYDeg);
  assert.ok(right.zIndex < center.zIndex);

  const far = computeCoverflowTransform(10, 0, 20);
  assert.equal(far.visible, false);
  assert.equal(far.opacity, 0);
});

test('resolveText falls back cleanly between Sinhala and English', () => {
  const item = { en: 'Gal Vihara', si: 'ගල් විහාරය' };
  assert.equal(resolveText(item, 'en'), 'Gal Vihara');
  assert.equal(resolveText(item, 'si'), 'ගල් විහාරය');
  assert.equal(resolveText(undefined, 'si', 'Fallback'), 'Fallback');
});

test('projectGeoToSvg maps Polonnaruwa archaeological coordinates inside padded viewport', () => {
  const bounds = { minLat: 7.9, maxLat: 7.98, minLng: 80.98, maxLng: 81.02 };
  const center = projectGeoToSvg(7.94, 81.0, bounds, 900, 560, 60);
  assert.equal(center.x, 450);
  assert.equal(center.y, 280);
});
