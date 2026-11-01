import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Mesh, Vector2 } from 'three';
import { createTemple } from '../src/scene/TempleBuilder.ts';
import { panchaRatha } from '../src/scene/ArchitecturalGeometry.ts';
import { dimension, historicalSurvey, reconstruction, validateReconstructionParameter } from '../src/survey/ReconstructionParameters.ts';

test('provisional layer preserves evidence-only restriction and rejects untraceable fits',()=>{
 const r=historicalSurvey.get('WHEEL-REFERENCE.diameter.G447');
 assert.equal(r.geometryUse,'evidence_only');assert.throws(()=>historicalSurvey.requireMeters(r.id,r),/not an approved/);
 assert.equal(dimension('wheel.diameter'),2.9464);
 const p=reconstruction.parameters[0];
 for(const patch of [{sourceImage:''},{fittingMethod:''},{status:'approved'},{valueMeters:NaN},{sourceMeasurementIds:['missing']}])assert.throws(()=>validateReconstructionParameter({...p,...patch},historicalSurvey));
});
test('roof fits have 6/6/5 unequal positive courses, normalized heights and monotonic setbacks',()=>{
 assert.deepEqual(reconstruction.roofCourses.map(g=>g.count),[6,6,5]);
 for(const group of reconstruction.roofCourses){
   assert.equal(group.heightFractions.length,group.count);
   assert.equal(group.widthFractions.length,group.count+1);
   assert.ok(Math.abs(group.heightFractions.reduce((a,b)=>a+b,0)-1)<1e-10);
   assert.ok(new Set(group.heightFractions).size>1);
   group.widthFractions.slice(1).forEach((v,i)=>assert.ok(v>group.widthFractions[i]));
 }
});
test('footprint has actual raha/anuratha/corner recesses and independently sized doorway pockets',()=>{
 const outline=panchaRatha();
 assert.ok(outline.length>=64);
 const east=outline.filter(p=>p.x>dimension('wall.halfCore'));
 assert.ok(new Set(east.map(p=>p.x.toFixed(3))).size>=3);
 const pocket=panchaRatha(dimension('wall.halfCore'),0);
 assert.ok(pocket.length>outline.length);
 const crossing=(a:Vector2,b:Vector2,c:Vector2,e:Vector2)=>{
   const cross=(p:Vector2,q:Vector2,r:Vector2)=>(q.x-p.x)*(r.y-p.y)-(q.y-p.y)*(r.x-p.x);
   return cross(a,b,c)*cross(a,b,e)<0 && cross(c,e,a)*cross(c,e,b)<0;
 };
 for(const polygon of [outline,pocket])for(let i=0;i<polygon.length;i++)for(let j=i+2;j<polygon.length;j++){
   if(i===0&&j===polygon.length-1)continue;
   assert.equal(crossing(polygon[i],polygon[(i+1)%polygon.length],polygon[j],polygon[(j+1)%polygon.length]),false);
 }
});
test('assembled geometry is finite, source-height consistent and excludes restored towers',()=>{
 const {architecture,bounds}=createTemple();
 assert.ok(Math.abs(bounds.max.y-39.0652)<1e-6,`${bounds.max.y}`);
 let triangles=0,meshes=0;
 architecture.traverse(o=>{
   if(o instanceof Mesh){meshes++;const p=o.geometry.getAttribute('position');for(let i=0;i<p.count;i++)assert.ok(Number.isFinite(p.getX(i)+p.getY(i)+p.getZ(i)));triangles+=p.count/3;assert.ok(o.castShadow&&o.receiveShadow);}
 });
 // Added roofless Natamandira includes modelled reliefs and two guardian studies.
 assert.ok(meshes<80,`batch count ${meshes}`);assert.ok(triangles>5000&&triangles<1600000,`${triangles}`);
 assert.ok(architecture.children.some(g=>g.userData.courseCounts?.join(',')==='6,6,5'));
 assert.equal(architecture.getObjectByName('Sanctuary tower'),undefined);
 assert.equal(architecture.getObjectByName('Kalasa'),undefined);
});
