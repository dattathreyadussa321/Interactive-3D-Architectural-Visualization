import test from 'node:test';
import assert from 'node:assert/strict';
import { Box3, Vector3, Raycaster } from 'three';
import { createTemple } from '../src/scene/TempleBuilder';
import { CollisionSystem } from '../src/navigation/CollisionSystem';
import spec from '../data/natamandira.json';
const temple=createTemple(),nata=temple.architecture.getObjectByName('Natamandira / reference-based roofless hall')!;
const collision=new CollisionSystem([temple.scene]);
test('Natamandira is detached, roofless, and has four central piers',()=>{
 assert.ok(nata);const b=new Box3().setFromObject(nata);assert.ok(b.min.x>30);assert.ok(b.max.y<10);
 const piers=nata.getObjectByName('Natamandira sixteen piers / four central')!;
 assert.equal(piers.children.length,16);assert.equal(piers.children.filter(p=>p.userData.central).length,4);
 nata.updateWorldMatrix(true,true);
 const upward=new Raycaster(new Vector3(52,5,0),new Vector3(0,1,0));assert.equal(upward.intersectObject(nata,true).length,0,'central aisle is open to sky');
 assert.equal(spec.status,'provisional_reference_based_reconstruction');
});
test('east stairs climb to hall and descend without crossing guardians or terrace walls',()=>{
 let feet=new Vector3(74,0,0);
 feet=collision.move(feet,new Vector3(-22,0,0));
 assert.ok(Math.abs(feet.x-52)<.1,JSON.stringify(feet));assert.ok(Math.abs(feet.y-4.124)<.03);
 const pier=collision.move(new Vector3(53.85,4.124,0),new Vector3(0,0,5));assert.ok(pier.z<1.1,'central pier blocks walker');
 feet=collision.move(feet,new Vector3(22,0,0));assert.ok(feet.x>73.9);assert.ok(Math.abs(feet.y)<.03);
 const wall=collision.move(new Vector3(74,0,7),new Vector3(-15,0,0));assert.ok(wall.x>63,'cannot enter solid platform through carvings');
 const guardian=collision.move(new Vector3(74,0,3.04),new Vector3(-8,0,0));assert.ok(guardian.x>69,'guardian pedestal blocks camera');
});
test('north and south stairs reach upper floor',()=>{
 for(const sign of [-1,1]){
  const feet=collision.move(new Vector3(52,0,sign*21),new Vector3(0,0,-sign*21));
  assert.ok(Math.abs(feet.z)<.1,JSON.stringify(feet));assert.ok(Math.abs(feet.y-4.124)<.03);
 }
});
