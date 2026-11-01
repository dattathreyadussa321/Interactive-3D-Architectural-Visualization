import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SurveyRegistry, validateMeasurement } from '../src/survey/SurveyRegistry.ts';
import type { MeasurementRecord } from '../src/survey/SurveyDimension';
const read = (file: string) => JSON.parse(readFileSync(new URL(`../data/${file}.json`, import.meta.url), 'utf8'));
const records: MeasurementRecord[] = [...read('temple-measurements').measurements, ...read('sculpture-measurements').measurements];
const registry = new SurveyRegistry(records);

test('all survey records validate and references resolve', () => {
  const ids = new Set(records.map(r => r.id));
  const components = read('architectural-components').components as {id: string; parentId: string | null; measurementIds: string[]}[];
  const elements = new Set(components.map(c => c.id));
  assert.equal(elements.size, components.length);
  for (const r of records) { validateMeasurement(r); assert.ok(elements.has(r.elementId), r.elementId); }
  for (const c of components) {
    if (c.parentId) assert.ok(elements.has(c.parentId));
    for (const id of c.measurementIds) { assert.ok(ids.has(id)); assert.equal(registry.get(id).elementId, c.id); }
  }
  for (const c of read('carving-inventory').carvings) {
    assert.ok(elements.has(c.elementId));
    for (const id of [...c.boundingMeasurementIds, c.depthMeasurementId]) assert.ok(ids.has(id));
    assert.equal(c.assetPath, null, 'no invented sculpture assets');
  }
});
test('historical imperial conversion preserves crown-to-feet semantics', () => {
  const r = registry.get('SURYA-GANGULY-C9.overallHeight');
  assert.equal(r.valueMeters, 1.3208);
  assert.equal(r.pdfPageIndex, 270);
  assert.equal(r.printedPage, 222);
  assert.equal(r.evidence, 'historical_record');
  assert.throws(() => registry.requireMeters(r.id, {elementId:'JAG',property:'exteriorWidth'}), /wrong element/);
});
test('unknowns, bounds, unchecked sources and approximations cannot silently size geometry', () => {
  for (const id of ['JAG.exteriorWidth','PLINTH.height','JAG.interiorWidth','JAG.overallHeight']) {
    const r = registry.get(id);
    assert.throws(() => registry.requireMeters(id, r));
  }
  const r = registry.get('JAG.overallHeight');
  assert.equal(registry.requireMeters(r.id, r, {allowApproximate:true}),39);
  assert.equal(r.uncertaintyMeters,null);
});
test('invalid conversions, fabricated verification and duplicate IDs are rejected', () => {
  const r = registry.get('SURYA-GANGULY-C9.overallHeight');
  for (const patch of [{valueMeters:52}, {valueMeters:NaN}, {uncertaintyMeters:-1}, {pdfPageIndex:-1}, {evidence:'photo_estimate'}, {evidence:'unknown'}]) {
    assert.throws(() => validateMeasurement({...r,...patch}));
  }
  assert.throws(() => new SurveyRegistry([r,r]), /Duplicate/);
  const estimate = {...r,evidence:'photo_estimate',verificationStatus:'provisional'};
  const provisional = new SurveyRegistry([estimate]);
  assert.throws(() => provisional.requireMeters(r.id,r), /opt-in/);
  assert.equal(provisional.requireMeters(r.id,r,{allowProvisional:true}),1.3208);
});
