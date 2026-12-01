import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Group,Mesh,MeshBasicMaterial,PerspectiveCamera,SphereGeometry} from 'three';
import {clusterGeometry,DetailLevels} from '../src/scene/DetailLevels.ts';
import {GuidedTour} from '../src/navigation/GuidedTour.ts';
import {heritageStops} from '../src/ui/HeritageHotspots.ts';
import {summarize} from '../src/ui/LODStudy.ts';

test('LOD reduces geometry, preserves bounds and restores original with hysteresis',()=>{
 const high=new SphereGeometry(4,64,32).toNonIndexed(),low=clusterGeometry(high,20);
 assert.ok(low.getAttribute('position').count<high.getAttribute('position').count);
 low.computeBoundingBox();assert.ok(low.boundingBox!.max.x>3.8);
 const root=new Group(),mesh=new Mesh(high,new MeshBasicMaterial());root.add(mesh);
 const lod=new DetailLevels(root),camera=new PerspectiveCamera();camera.position.z=100;
 assert.equal(lod.update(camera),true);assert.notEqual(mesh.geometry,high);
 camera.position.z=52;assert.equal(lod.update(camera),false);
 camera.position.z=40;assert.equal(lod.update(camera),true);assert.equal(mesh.geometry,high);
 camera.position.z=100;lod.update(camera);lod.enabled=false;lod.update(camera);assert.equal(mesh.geometry,high);
});
test('guided tour remains finite, pauses and completes on exterior route',()=>{
 const tour=new GuidedTour(),camera=new PerspectiveCamera();tour.start();tour.paused=true;tour.update(1,camera);assert.equal(tour.progress,0);
 tour.paused=false;
 for(let i=0;i<800;i++){tour.update(.1,camera);assert.ok(camera.position.toArray().every(Number.isFinite));if(tour.active)assert.ok(camera.position.y>=7);}
 assert.equal(tour.active,false);assert.equal(tour.progress,1);
});
test('heritage coverage and benchmark summary have meaningful values',()=>{
 assert.ok(heritageStops.length>=8);assert.equal(new Set(heritageStops.map(s=>s.title)).size,heritageStops.length);
 const row=summarize(true,[10,20,30],[4,5,4],[100,200,150]);assert.equal(row.fps,50);assert.equal(row.p95Ms,30);assert.equal(row.triangles,200);
});
