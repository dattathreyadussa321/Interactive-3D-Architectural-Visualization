import test from 'node:test';
import assert from 'node:assert/strict';
import { Box3, Vector3 } from 'three';
import { createTemple } from '../src/scene/TempleBuilder';
import { CollisionSystem } from '../src/navigation/CollisionSystem';
import { plinthHeight } from '../src/scene/Plinth';
import spec from '../data/site-reconstruction.json';

test('sanctuary stays west, has no tower, and joins the existing platform datum',()=>{
 const temple=createTemple(),ruin=temple.architecture.getObjectByName('Sanctuary remains / provisional source fit');
 assert.ok(ruin);const bounds=new Box3().setFromObject(ruin);
 assert.ok(bounds.max.x<0);assert.ok(bounds.max.y<plinthHeight()+10);
 assert.equal(temple.scene.getObjectByName('Sanctuary tower'),undefined);
 const collision=new CollisionSystem([temple.scene]);
 for(const x of [-23,-21,-19])assert.ok(Math.abs(collision.floor(x,0,plinthHeight())!-plinthHeight())<.03);
 assert.equal(spec.status,'provisional_context_not_modern_survey');
});
test('compound wall blocks walking while east gate and grass/paving transitions remain passable',()=>{
 const temple=createTemple(),collision=new CollisionSystem([temple.scene]);
 const east=spec.compound.eastXMeters;
 const blocked=collision.move(new Vector3(east-5,-.01,20),new Vector3(10,0,0));
 assert.ok(blocked.x<east);
 const gate=collision.move(new Vector3(east-5,0,0),new Vector3(10,0,0));assert.ok(gate.x>east+4);
 assert.ok(Math.abs(collision.floor(50,30,0)!+.01)<.02);
 assert.ok(Math.abs(collision.floor(35,0,0)!)<.02);
});
