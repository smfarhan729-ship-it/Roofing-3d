import test from 'node:test';
import assert from 'node:assert/strict';
import { getActForProgress, sampleRoofLabTimeline } from './timeline';

test('getActForProgress maps scroll progress cleanly to Acts 1, 2, and 3', () => {
  assert.equal(getActForProgress(0), 1);
  assert.equal(getActForProgress(0.32), 1);
  assert.equal(getActForProgress(0.33), 2);
  assert.equal(getActForProgress(0.65), 2);
  assert.equal(getActForProgress(0.66), 3);
  assert.equal(getActForProgress(1), 3);
});

test('sampleRoofLabTimeline clamps out-of-range inputs and interpolates monotonically', () => {
  const start = sampleRoofLabTimeline(-0.5);
  const mid = sampleRoofLabTimeline(0.5);
  const end = sampleRoofLabTimeline(1.5);

  assert.equal(start.progress, 0);
  assert.equal(start.exploded, 0);
  assert.equal(start.act, 1);

  assert.equal(mid.act, 2);
  assert.ok(mid.exploded >= start.exploded && mid.exploded <= end.exploded);

  assert.equal(end.progress, 1);
  assert.equal(end.exploded, 1);
  assert.equal(end.act, 3);
});
