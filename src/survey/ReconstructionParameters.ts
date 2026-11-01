import evidence from '../../data/temple-measurements.json';
import model from '../../data/reconstruction-parameters.json';
import { SurveyRegistry } from './SurveyRegistry';

export interface ReconstructionParameter {
  id: string; valueMeters: number; sourceImage: string; fittingMethod: string;
  evidence: string; uncertaintyMeters: number | null; uncertaintyStatus: string;
  sourceMeasurementIds: string[]; status: string; notes: string;
}
export function validateReconstructionParameter(p: ReconstructionParameter, references: SurveyRegistry) {
  if (p.status!=='provisional' || !['photo_estimate','proportional_inference'].includes(p.evidence)) throw Error(`${p.id}: reconstruction must remain provisional`);
  if (!p.sourceImage.trim() || !p.fittingMethod.trim() || !p.uncertaintyStatus.trim()) throw Error(`${p.id}: missing fit provenance`);
  if (!Number.isFinite(p.valueMeters) || p.valueMeters<=0) throw Error(`${p.id}: invalid dimension`);
  for (const id of p.sourceMeasurementIds) {
    const r=references.get(id);
    if (r.scope!=='architecture' || r.valueMeters===null) throw Error(`${p.id}: invalid architectural source`);
    if (p.fittingMethod.startsWith('Historical transfer:') && (r.verificationStatus!=='source_verified' || Math.abs(r.valueMeters-p.valueMeters)>1e-9)) throw Error(`${p.id}: historical transfer mismatch`);
  }
}
export const historicalSurvey = new SurveyRegistry(evidence.measurements);
for (const p of model.parameters) validateReconstructionParameter(p,historicalSurvey);
// Derived records are a separate namespace. Original evidence is never passed to requireMeters for sizing.
const provisional = new SurveyRegistry(model.parameters.map(p=>({
  id:p.id,elementId:'STAGE2',property:p.id,valueMeters:p.valueMeters,numericValue:p.valueMeters,unit:'m',
  originalValue:`${p.valueMeters} m (provisional interpretation)`,sourceDocument:p.sourceImage,printedPage:null,figureOrPlate:null,pdfPageIndex:null,
  sourcePath:'data/reconstruction-parameters.json',originalSourceText:p.fittingMethod,evidence:p.evidence,
  uncertaintyMeters:p.uncertaintyMeters,measurementMethod:p.fittingMethod,qualifier:'approximate',verificationStatus:'provisional',scope:'architecture',notes:p.notes
})));
export const dimension=(id:string)=>provisional.requireMeters(id,{elementId:'STAGE2',property:id},{allowProvisional:true,allowApproximate:true});
export const reconstruction=model;
