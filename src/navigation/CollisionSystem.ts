import { Object3D, Vector3 } from 'three';
import { CollisionIndex } from './CollisionIndex';
// Ergonomic navigation settings, not architectural measurements.
export const WALK = { eyeHeight: 1.65, radius: .28, stepHeight: .36, speed: 3.2 };
export class CollisionSystem {
 private index:CollisionIndex;
 constructor(surfaces: Object3D[]) { this.index=new CollisionIndex(surfaces); }
 private distance(origin:Vector3,direction:Vector3,far:number) {
  return this.index.distance(origin,direction,far);
 }
 floor(x:number,z:number,feet:number):number|null {
  const top=feet+WALK.stepHeight+.02;
  const distance=this.distance(new Vector3(x,top,z),new Vector3(0,-1,0),200);
  return Number.isFinite(distance)?top-distance:null;
 }
 private clear(position:Vector3,delta:Vector3) {
  const length=delta.length();if(!length)return true;
  const direction=delta.clone().normalize();
  for(const height of [WALK.stepHeight+.03,.9,WALK.eyeHeight+.1])for(const side of [-WALK.radius,0,WALK.radius]) {
   const origin=position.clone().add(new Vector3(-direction.z*side,height,direction.x*side));
   if(this.distance(origin,direction,length+WALK.radius)<length+WALK.radius)return false;
  }return true;
 }
 move(feet:Vector3,displacement:Vector3):Vector3 {
  const result=feet.clone(),count=Math.max(1,Math.ceil(displacement.length()/.08)),step=displacement.clone().divideScalar(count);
  for(let i=0;i<count;i++)for(const delta of [new Vector3(step.x,0,0),new Vector3(0,0,step.z)]) {
   if(!this.clear(result,delta))continue;
   const next=result.clone().add(delta),floor=this.floor(next.x,next.z,result.y);
   if(floor===null||floor>result.y+WALK.stepHeight+.001||result.y-floor>WALK.stepHeight+.08)continue;
   next.y=floor;result.copy(next);
  }return result;
 }
}
