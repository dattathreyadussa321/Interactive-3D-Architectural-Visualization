import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { validateSurvey } from '../src/survey/SurveyValidation.ts';
import { SurveyRegistry, validateMeasurement } from '../src/survey/SurveyRegistry.ts';
const read=(name:string)=>JSON.parse(readFileSync(new URL(`../data/${name}.json`,import.meta.url),'utf8'));
const components=read('architectural-components').components;
const records=[...read('temple-measurements').measurements,...read('sculpture-measurements').measurements];
const relationships=read('survey-relationships').relationships;
test('complete historical database validates with source-specific geometric constraints',()=>{
  validateSurvey(components,records,relationships);
});
test('duplicate component IDs, dangling parents and cycles are rejected',()=>{
  assert.throws(()=>validateSurvey([...components,components[0]],records,relationships),/Duplicate/);
  assert.throws(()=>validateSurvey([{...components[0],parentId:'missing'},...components.slice(1)],records,relationships),/missing parent/);
  assert.throws(()=>validateSurvey([{...components[0],parentId:components[0].id},...components.slice(1)],records,relationships),/cyclic/);
});
test('incorrect units and missing measurement or component sources are rejected',()=>{
  const r=records.find(r=>r.id==='WHEEL-REFERENCE.diameter.G447');
  for(const patch of [{unit:'cm'},{numericValue:9.8},{valueMeters:116},{sourcePath:null},{originalSourceText:null}]) assert.throws(()=>validateMeasurement({...r,...patch}));
  assert.throws(()=>validateSurvey([{...components[0],sourceReferences:[]},...components.slice(1)],records,relationships),/source/);
});
test('impossible wheel, hall and roof relationships are rejected',()=>{
  for(const id of ['WHEEL-REFERENCE.hubDiameter.G447','NATA.wallInteriorEW.G470','JAG-POTALA-1.height.G459']) {
    const changed=records.map(r=>r.id===id?{...r,valueMeters:100,numericValue:100/.0254}:r);
    assert.throws(()=>validateSurvey(components,changed,relationships),/impossible/);
  }
});
test('unverified and evidence-only dimensions cannot become exact geometry',()=>{
  const historical=records.find(r=>r.id==='WHEEL-REFERENCE.diameter.G447');
  const registry=new SurveyRegistry(records);
  assert.throws(()=>registry.requireMeters(historical.id,historical),/not an approved/);
  const unchecked={...historical,geometryUse:undefined,verificationStatus:'unverified'};
  assert.throws(()=>new SurveyRegistry([unchecked]).requireMeters(unchecked.id,unchecked),/not verified/);
});
test('source index maps all chapter pages and required plates without global offset assumptions',()=>{
  const entries=read('source-review-index').entries;
  for(let p=437;p<=483;p++)assert.equal(entries.filter((e:any)=>e.sourceId==='ganguly'&&e.printedPage===p).length,1);
  for(const plate of ['XXI','XXII','XXII.A','XXIII','XXIV','XXV','XXVI'])assert.ok(entries.some((e:any)=>e.sourceId==='ganguly'&&e.plate===plate));
  for(const e of entries)assert.equal(e.pdfPageIndex+1,e.pdfPage);
});
