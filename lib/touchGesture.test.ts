import test from 'node:test';
import assert from 'node:assert/strict';
import {
  classifyDragIntent,
  computeAzimuthDelta,
  resolveCanvasTouchAction,
} from './touchGesture';

test('classifyDragIntent stays undecided below gesture threshold', () => {
  assert.equal(classifyDragIntent(2, 3), 'undecided');
  assert.equal(classifyDragIntent(-4, 4), 'undecided');
});

test('classifyDragIntent favors native vertical-scroll on vertical or diagonal swipes', () => {
  assert.equal(classifyDragIntent(0, -40), 'vertical-scroll');
  assert.equal(classifyDragIntent(12, 30), 'vertical-scroll');
  assert.equal(classifyDragIntent(20, 18), 'vertical-scroll');
});

test('classifyDragIntent locks horizontal-orbit only on clear horizontal drags', () => {
  assert.equal(classifyDragIntent(32, 8), 'horizontal-orbit');
  assert.equal(classifyDragIntent(-28, -5), 'horizontal-orbit');
});

test('computeAzimuthDelta scales smoothly and clamps extreme spikes', () => {
  const step = computeAzimuthDelta(20, 400);
  assert.ok(step < 0 && step > -0.45);
  assert.equal(computeAzimuthDelta(10000, 400), -0.45);
  assert.equal(computeAzimuthDelta(-10000, 400), 0.45);
});

test('resolveCanvasTouchAction yields pan-y by default and none in 3D interact mode', () => {
  assert.equal(resolveCanvasTouchAction(false), 'pan-y');
  assert.equal(resolveCanvasTouchAction(true), 'none');
});
