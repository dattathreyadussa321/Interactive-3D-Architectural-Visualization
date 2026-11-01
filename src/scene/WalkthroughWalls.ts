import { Vector2 } from 'three';
import { dimension as d } from '../survey/ReconstructionParameters';
import interior from '../../data/interpretive-interior.json';
import { panchaRatha } from './ArchitecturalGeometry';

/** Four solid wall sectors. Clipping the doorway strip opens real geometry, not just collision. */
export function walkthroughWallSections(level:number):Vector2[][] {
 const core=d('wall.halfCore'),h=core*interior.roomHalfCoreFraction;
 const full=panchaRatha(),facePoints=full.slice(0,full.length/4);
 const corner=core+d('wall.kanikaProjection')/2;
 const sector=[new Vector2(corner,-corner),...facePoints,new Vector2(corner,corner),new Vector2(h,h),new Vector2(h,-h)];
 const clip=(points:Vector2[],limit:number,sign:number)=>{
  const out:Vector2[]=[];
  for(let i=0;i<points.length;i++){
   const a=points[i],b=points[(i+1)%points.length],insideA=sign*(a.y-limit)>=0,insideB=sign*(b.y-limit)>=0;
   if(insideA)out.push(a.clone());
   if(insideA!==insideB){const t=(limit-a.y)/(b.y-a.y);out.push(new Vector2(a.x+(b.x-a.x)*t,limit));}
  }return out;
 };
 const result:Vector2[][]=[];
 for(let face=0;face<4;face++){
  const prefix=face===1?'door.south':face===3?'door.north':null;
  const width=prefix?d(`${prefix}Width`):d('door.width');
  const height=prefix?d(`${prefix}Height`):d('door.height');
  const parts=level<height?[clip(sector,-width/2,-1),clip(sector,width/2,1)]:[sector];
  const angle=face*Math.PI/2;
  for(const polygon of parts)result.push(polygon.map(p=>new Vector2(p.x*Math.cos(angle)-p.y*Math.sin(angle),p.x*Math.sin(angle)+p.y*Math.cos(angle))));
 }return result;
}
