export type EvidenceClass = 'measured' | 'historical_record' | 'photo_estimate' | 'proportional_inference' | 'unknown';

/** Null uncertainty means unknown, not zero. */
export interface SurveyDimension {
  valueMeters: number | null;
  originalValue: string | null;
  sourceDocument: string;
  printedPage: number | null;
  figureOrPlate: string | null;
  evidence: EvidenceClass;
  uncertaintyMeters: number | null;
  notes: string;
}
export type VerificationStatus = 'unverified' | 'source_verified' | 'provisional' | 'disputed';
export interface MeasurementRecord extends SurveyDimension {
  id: string;
  elementId: string;
  property: string;
  numericValue: number | null;
  unit: 'm' | 'in' | 'ft' | null;
  originalSourceText: string | null;
  /** Zero-based PDF index, independently verified against printedPage. */
  pdfPageIndex: number | null;
  sourcePath: string | null;
  measurementMethod: string;
  qualifier: 'exact' | 'approximate' | 'greater_than' | 'less_than' | 'unknown';
  verificationStatus: VerificationStatus;
  scope: 'architecture' | 'sculpture';
  /** Source transcription does not authorize present-condition mesh dimensions. */
  geometryUse?: 'evidence_only';
}
