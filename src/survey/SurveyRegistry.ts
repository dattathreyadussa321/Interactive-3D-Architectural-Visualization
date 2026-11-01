import type { MeasurementRecord } from './SurveyDimension';
const evidence = ['measured', 'historical_record', 'photo_estimate', 'proportional_inference', 'unknown'];
const statuses = ['unverified', 'source_verified', 'provisional', 'disputed'];
const qualifiers = ['exact', 'approximate', 'greater_than', 'less_than', 'unknown'];
const factors = { m: 1, in: 0.0254, ft: 0.3048 } as const;

export function validateMeasurement(input: unknown): asserts input is MeasurementRecord {
  if (!input || typeof input !== 'object') throw new Error('Measurement must be an object');
  const r = input as Record<string, unknown>;
  const fail = (message: string): never => { throw new Error(`${String(r.id)}: ${message}`); };
  for (const field of ['id', 'elementId', 'property', 'sourceDocument', 'measurementMethod', 'notes']) {
    if (typeof r[field] !== 'string' || !(r[field] as string).trim()) fail(`Missing ${field}`);
  }
  for (const field of ['originalValue', 'originalSourceText', 'figureOrPlate', 'sourcePath']) {
    if (r[field] !== null && typeof r[field] !== 'string') fail(`Invalid ${field}`);
  }
  for (const field of ['valueMeters', 'numericValue', 'uncertaintyMeters']) {
    const v = r[field];
    if (v !== null && (typeof v !== 'number' || !Number.isFinite(v) || v < 0)) fail(`Invalid ${field}`);
  }
  for (const field of ['printedPage', 'pdfPageIndex']) {
    const v = r[field];
    if (v !== null && (typeof v !== 'number' || !Number.isInteger(v) || v < (field === 'printedPage' ? 1 : 0))) fail(`Invalid ${field}`);
  }
  if (!evidence.includes(String(r.evidence)) || !statuses.includes(String(r.verificationStatus)) || !qualifiers.includes(String(r.qualifier))) fail('Invalid evidence, status or qualifier');
  if (r.scope !== 'architecture' && r.scope !== 'sculpture') fail('Invalid scope');
  if (r.geometryUse !== undefined && r.geometryUse !== 'evidence_only') fail('Invalid geometry use');
  if (r.unit !== null && !Object.hasOwn(factors, String(r.unit))) fail('Invalid unit');
  if (r.valueMeters === null) {
    if (r.numericValue !== null || r.unit !== null || r.qualifier !== 'unknown' || r.evidence !== 'unknown' || r.verificationStatus !== 'unverified') fail('Unknown values must remain null and unverified');
  } else {
    if (r.evidence === 'unknown' || r.qualifier === 'unknown' || r.numericValue === null || r.unit === null || r.originalValue === null) fail('Known value requires evidence, units and original value');
    if (!r.sourcePath || !r.originalSourceText) fail('Known measurement requires source reference and original text');
    const expected = (r.numericValue as number) * factors[r.unit as keyof typeof factors];
    if (Math.abs(expected - (r.valueMeters as number)) > 1e-9) fail('Unit conversion mismatch');
  }
  if (r.verificationStatus === 'source_verified') {
    if (!['measured', 'historical_record'].includes(String(r.evidence))) fail('An estimate cannot receive verified status');
    if (!r.sourcePath || !r.originalSourceText) fail('Verified record requires traceable source and text');
  }
  if (['photo_estimate', 'proportional_inference'].includes(String(r.evidence)) && r.verificationStatus !== 'provisional') fail('Estimates must remain provisional');
}

export class SurveyRegistry {
  private readonly records = new Map<string, Readonly<MeasurementRecord>>();
  constructor(inputs: readonly unknown[]) {
    for (const input of inputs) {
      validateMeasurement(input);
      if (this.records.has(input.id)) throw new Error(`Duplicate measurement ${input.id}`);
      this.records.set(input.id, Object.freeze({ ...input }));
    }
  }
  get(id: string): Readonly<MeasurementRecord> {
    const record = this.records.get(id);
    if (!record) throw new Error(`Missing measurement ${id}`);
    return record;
  }
  /** No fallback sizes; callers must explicitly opt into documented approximations. */
  requireMeters(id: string, expected: { elementId: string; property: string }, options: { allowApproximate?: boolean; allowProvisional?: boolean } = {}): number {
    const r = this.get(id);
    if (r.elementId !== expected.elementId || r.property !== expected.property) throw new Error(`${id}: wrong element or property`);
    if (r.geometryUse === 'evidence_only') throw new Error(`${id}: historical evidence is not an approved mesh dimension`);
    if (r.valueMeters === null || r.evidence === 'unknown') throw new Error(`${id}: measurement unresolved`);
    if (r.qualifier === 'greater_than' || r.qualifier === 'less_than') throw new Error(`${id}: bound is not a mesh dimension`);
    if (r.verificationStatus === 'disputed' || r.verificationStatus === 'unverified') throw new Error(`${id}: source not verified`);
    if (r.verificationStatus === 'provisional' && !options.allowProvisional) throw new Error(`${id}: provisional value requires explicit opt-in`);
    if (r.qualifier === 'approximate' && !options.allowApproximate) throw new Error(`${id}: approximation requires explicit opt-in`);
    return r.valueMeters;
  }
}
