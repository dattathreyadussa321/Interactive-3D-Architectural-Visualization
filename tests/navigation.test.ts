import test from 'node:test';
import assert from 'node:assert/strict';
import { Vector3 } from 'three';
import { createTemple } from '../src/scene/TempleBuilder';
import { CollisionSystem, WALK } from '../src/navigation/CollisionSystem';
import { plinthHeight } from '../src/scene/Plinth';

test('walker climbs and descends actual stairs and stops at sealed entrance',()=>{
 const temple=createTemple(),collision=new CollisionSystem([temple.scene]);
 let feet=new Vector3(30,-.01,0),highest=feet.y;
 for(let i=0;i<400;i++){feet=collision.move(feet,new Vector3(-.08,0,0));highest=Math.max(highest,feet.y);}
 assert.ok(Math.abs(highest-plinthHeight())<.03,`platform height ${highest}, x ${feet.x}`);
 assert.ok(feet.x>13&&feet.x<16,`blocked entry x ${feet.x}`);
 assert.ok(Math.abs(feet.clone().add(new Vector3(0,WALK.eyeHeight,0)).y-feet.y-WALK.eyeHeight)<1e-10);
 for(let i=0;i<220;i++)feet=collision.move(feet,new Vector3(.08,0,0));
 assert.ok(feet.x>29);assert.ok(Math.abs(feet.y+.01)<.02);
});
test('plinth blocks tunnelling and repeated wheels are attached on both sides',()=>{
 const temple=createTemple(),collision=new CollisionSystem([temple.scene]);
 const stopped=collision.move(new Vector3(30,-.01,6),new Vector3(-40,0,0));
 assert.ok(stopped.x>14);
 assert.equal(temple.wheel.children.length,8);
 for(const wheel of temple.wheel.children){assert.ok(Math.abs(wheel.position.z)<18);assert.ok(wheel.position.y>1.4);}
});

test('north and south approaches climb independently and platform cliffs remain blocked',()=>{
 const temple=createTemple(),collision=new CollisionSystem([temple.scene]);
 for(const sign of [-1,1]){
  let feet=new Vector3(0,-.01,sign*30);
  for(let i=0;i<400;i++)feet=collision.move(feet,new Vector3(0,0,-sign*.08));
  assert.ok(Math.abs(feet.y-plinthHeight())<.03);
  assert.ok(Math.abs(feet.z)>13&&Math.abs(feet.z)<16);
 }
 const edge=new Vector3(16.8,plinthHeight(),0);
 const off=collision.move(edge,new Vector3(0,0,35));
 assert.ok(Math.abs(off.z)<20,'does not fall off raised platform');
});

test('interpretive mode permits entry and return exit while chamber walls and pillars collide',()=>{
 const temple=createTemple(true),collision=new CollisionSystem([temple.scene]);
 let feet=new Vector3(30,-.01,0);
 for(let i=0;i<375;i++)feet=collision.move(feet,new Vector3(-.08,0,0));
 assert.ok(Math.abs(feet.x)<.2,`entered chamber at ${feet.x}`);
 assert.ok(Math.abs(feet.y-plinthHeight())<.03);
 const west=collision.move(feet,new Vector3(-30,0,0));
 assert.ok(west.x<-29,'west passage reaches sanctuary');
 assert.ok(Math.abs(west.y-plinthHeight())<.03,'connection preserves floor datum');
 const farWall=collision.move(west,new Vector3(-30,0,0));
 assert.ok(farWall.x>-48,'sanctuary outer wall still blocks movement');
 const pillar=collision.move(new Vector3(3.86,plinthHeight(),0),new Vector3(0,0,8));
 assert.ok(pillar.z<4,'pillar collision');
 for(let i=0;i<400;i++)feet=collision.move(feet,new Vector3(.08,0,0));
 assert.ok(feet.x>29,`exited east entrance ${feet.x}`);assert.ok(Math.abs(feet.y+.01)<.03);
});

test('walkthrough opens north and south doorways without disabling wall collision',()=>{
 const temple=createTemple(true),collision=new CollisionSystem([temple.scene]);
 for(const sign of [-1,1]){
  let feet=new Vector3(0,-.01,sign*30);
  for(let i=0;i<375;i++)feet=collision.move(feet,new Vector3(0,0,-sign*.08));
  assert.ok(Math.abs(feet.z)<.2,`side entrance ${sign} at ${feet.z}`);
  for(let i=0;i<400;i++)feet=collision.move(feet,new Vector3(0,0,sign*.08));
  assert.ok(Math.abs(feet.z)>29);assert.ok(Math.abs(feet.y)<.03);
 }
 const blocked=collision.move(new Vector3(0,plinthHeight(),5),new Vector3(30,0,0));
 assert.ok(blocked.x<8,'wall outside door opening remains solid');
});
