import { SurveyRegistry } from './SurveyRegistry';
import type { MeasurementRecord } from './SurveyDimension';

export interface SurveyComponent {
  id: string;
  parentId: string | null;
  measurementIds: string[];
  sourceReferences: string[];
}
export interface SurveyRelationship {
  id: string;
  kind: 'less_than' | 'sum';
  measurementIds: string[];
  resultId: string;
  toleranceMeters: number;
  sourceReference: string;
}
/** Validate relationships only between comparable source datums and measurement scopes. */
export function validateSurvey(components: SurveyComponent[], records: MeasurementRecord[], relationships: SurveyRelationship[]) {
  const registry = new SurveyRegistry(records);
  const byId = new Map<string, SurveyComponent>();
  for (const c of components) {
    if (!c.id || byId.has(c.id)) throw new Error(`Duplicate or missing component ID: ${c.id}`);
    if (!c.sourceReferences?.length || c.sourceReferences.some(s => !s.trim())) throw new Error(`${c.id}: missing source reference`);
    byId.set(c.id,c);
  }
  for (const c of components) {
    const visited = new Set([c.id]);
    let parent = c.parentId;
    while (parent !== null) {
      if (!byId.has(parent)) throw new Error(`${c.id}: missing parent`);
      if (visited.has(parent)) throw new Error(`${c.id}: cyclic component relationship`);
      visited.add(parent); parent = byId.get(parent)!.parentId;
    }
    for (const id of c.measurementIds) if (registry.get(id).elementId !== c.id) throw new Error(`${id}: wrong component`);
  }
  for (const r of records) if (!byId.get(r.elementId)?.measurementIds.includes(r.id)) throw new Error(`${r.id}: missing component measurement reference`);
  const relIds = new Set<string>();
  for (const rel of relationships) {
    if (relIds.has(rel.id)) throw new Error(`Duplicate relationship ${rel.id}`);
    relIds.add(rel.id);
    if (!rel.sourceReference.trim()) throw new Error(`${rel.id}: missing source reference`);
    if (!Number.isFinite(rel.toleranceMeters) || rel.toleranceMeters < 0) throw new Error(`${rel.id}: invalid tolerance`);
    if (rel.measurementIds.length === 0 || (rel.kind === 'less_than' && rel.measurementIds.length !== 1)) throw new Error(`${rel.id}: invalid operands`);
    const inputs=rel.measurementIds.map(id=>registry.get(id));
    const target=registry.get(rel.resultId);
    if ([...inputs,target].some(r=>r.valueMeters===null)) throw new Error(`${rel.id}: unresolved relationship operand`);
    if (inputs.some(r=>r.scope!==target.scope)) throw new Error(`${rel.id}: incompatible measurement scope`);
    const value=inputs.reduce((sum,r)=>sum+r.valueMeters!,0);
    const valid=rel.kind==='less_than' ? value < target.valueMeters! : rel.kind==='sum' && Math.abs(value-target.valueMeters!) <= rel.toleranceMeters;
    if (!valid) throw new Error(`${rel.id}: impossible geometric relationship`);
  }
  return registry;
}
