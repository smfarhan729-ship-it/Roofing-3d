import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateRoofEstimate,
  inspectionBookingSchema,
  quoteRequestSchema,
} from './estimator';

test('calculateRoofEstimate sums itemized line items accurately', () => {
  const result = calculateRoofEstimate({
    propertyType: 'residential',
    areaSqFt: 2600,
    pitch: 'standard',
    material: 'standing-seam',
  });

  const sumMin = result.lineItems.reduce((acc, item) => acc + item.min, 0);
  const sumMax = result.lineItems.reduce((acc, item) => acc + item.max, 0);

  assert.equal(result.minTotal, sumMin);
  assert.equal(result.maxTotal, sumMax);
  assert.ok(result.maxTotal > result.minTotal);
  assert.equal(result.windRatingMph, 160);
  assert.equal(result.lineItems.length, 5);
});

test('steep pitch and premium natural slate scale pricing above standard asphalt', () => {
  const asphalt = calculateRoofEstimate({
    propertyType: 'residential',
    areaSqFt: 3000,
    pitch: 'low',
    material: 'asphalt-shingle',
  });
  const slateSteep = calculateRoofEstimate({
    propertyType: 'multi-family',
    areaSqFt: 3000,
    pitch: 'steep',
    material: 'natural-slate',
  });

  assert.ok(slateSteep.minTotal > asphalt.maxTotal * 2);
  assert.ok(slateSteep.installDaysMax >= asphalt.installDaysMax);
  assert.match(slateSteep.summaryText, /Natural Slate/);
});

test('quoteRequestSchema enforces area bounds', () => {
  const tooSmall = quoteRequestSchema.safeParse({
    propertyType: 'residential',
    areaSqFt: 500,
    pitch: 'standard',
    material: 'clay-tile',
  });
  assert.equal(tooSmall.success, false);

  const valid = quoteRequestSchema.safeParse({
    propertyType: 'commercial',
    areaSqFt: 4200,
    pitch: 'low',
    material: 'standing-seam',
  });
  assert.equal(valid.success, true);
});

test('inspectionBookingSchema validates required fields and rejects malformed inputs', () => {
  const invalid = inspectionBookingSchema.safeParse({
    fullName: 'A',
    phone: '123',
    email: 'not-an-email',
    address: '123',
    serviceNeeded: '',
    preferredDate: 'invalid',
  });
  assert.equal(invalid.success, false);

  const valid = inspectionBookingSchema.safeParse({
    fullName: 'Claire Bennett',
    phone: '(303) 555-0148',
    email: 'claire@example.com',
    address: '418 Alpine Crest Rd, Denver, CO 80206',
    serviceNeeded: 'Full Roof Replacement',
    preferredDate: '2026-12-18',
    estimateSummary: 'Residential · 3,200 sq. ft. · Natural Slate',
  });
  assert.equal(valid.success, true);
});
