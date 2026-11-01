import { Euler, PerspectiveCamera, Vector3 } from 'three';
import { CollisionSystem, WALK } from './CollisionSystem';
export class FirstPersonController {
 active=false;readonly feet=new Vector3(30,-.01,0);
 private spawnX=30;
 setStart(x:number){this.spawnX=x;this.reset();}
 private keys=new Set<string>();private yaw=Math.PI/2;private pitch=0;
 constructor(private camera:PerspectiveCamera,private canvas:HTMLCanvasElement,private collisions:CollisionSystem,private status:HTMLElement) {
  document.addEventListener('pointerlockchange',()=>{this.keys.clear();this.status.textContent=document.pointerLockElement===canvas?'WASD to walk · mouse look · Esc releases mouse · R resets':'Walk paused. Resume walk to capture mouse, or choose Orbit.';});
  document.addEventListener('pointerlockerror',()=>{this.status.textContent='Mouse capture unavailable. Click Resume walk to retry.';});
  document.addEventListener('mousemove',e=>{if(!this.active||document.pointerLockElement!==canvas)return;this.yaw-=e.movementX*.002;this.pitch=Math.max(-Math.PI/2+.05,Math.min(Math.PI/2-.05,this.pitch-e.movementY*.002));});
  document.addEventListener('keydown',e=>{
   if(this.active&&e.code==='Escape'){this.release();return;}
   if(!this.active||/INPUT|SELECT|TEXTAREA|BUTTON/.test((e.target as HTMLElement)?.tagName))return;
   if(e.code==='KeyR'){this.reset();return;}if(document.pointerLockElement!==canvas)return;
   if(['KeyW','KeyA','KeyS','KeyD'].includes(e.code)){e.preventDefault();this.keys.add(e.code);}
  });
  document.addEventListener('keyup',e=>this.keys.delete(e.code));
  addEventListener('blur',()=>this.release());document.addEventListener('visibilitychange',()=>{if(document.hidden)this.release();});
 }
 enter(){if(!this.active)this.reset();this.active=true;this.sync();this.canvas.requestPointerLock()?.catch(()=>{this.status.textContent='Mouse capture unavailable. Click Resume walk to retry.';});}
 release(){this.keys.clear();if(document.pointerLockElement===this.canvas)document.exitPointerLock();}
 exit(){this.active=false;this.release();}
 reset(){this.feet.set(this.spawnX,-.01,0);this.yaw=Math.PI/2;this.pitch=0;this.keys.clear();this.sync();}
 private sync(){this.camera.position.copy(this.feet).add(new Vector3(0,WALK.eyeHeight,0));this.camera.quaternion.setFromEuler(new Euler(this.pitch,this.yaw,0,'YXZ'));this.status.dataset.position=JSON.stringify(this.camera.position.toArray());this.status.dataset.look=JSON.stringify([this.yaw,this.pitch]);}
 update(dt:number){
  if(!this.active)return;
  if(document.pointerLockElement===this.canvas){
   const f=Number(this.keys.has('KeyW'))-Number(this.keys.has('KeyS')),r=Number(this.keys.has('KeyD'))-Number(this.keys.has('KeyA'));
   const v=new Vector3(r*Math.cos(this.yaw)-f*Math.sin(this.yaw),0,-r*Math.sin(this.yaw)-f*Math.cos(this.yaw));
   if(v.lengthSq())this.feet.copy(this.collisions.move(this.feet,v.normalize().multiplyScalar(WALK.speed*Math.min(dt,.05))));
  }this.sync();
 }
}
