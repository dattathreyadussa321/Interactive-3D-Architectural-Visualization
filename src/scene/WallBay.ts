import { BoxGeometry, Group, Material } from 'three';
import { walkthroughWallSections } from './WalkthroughWalls';
import detail from '../../data/entrance-detail.json';
import { dimension as d,reconstruction } from '../survey/ReconstructionParameters';
import { panchaRatha,profileSweep,solid,batchSection } from './ArchitecturalGeometry';
export function createWalls(baseY:number,stone:Material,dark:Material,interpretive=false):Group {
 const group=new Group();group.name='Pancha-ratha wall registers';
 const ids=['lowerJangha','lowerBarandi','bandhana','upperBarandi','upperJangha'];let y=baseY;
 ids.forEach((id,i)=>{
   const h=d(`wall.${id}`),moulded=i===1||i===2||i===3;
   const segments=moulded?(i===2?3:8):6;
   for(let j=0;j<segments;j++){
     const y0=y+j*h/segments,y1=y+(j+1)*h/segments;
     const cuts=['door.height','door.northHeight','door.southHeight'].map(id=>baseY+d(id));
     const boundaries=[y0,...cuts.filter(c=>c>y0&&c<y1),y1].sort((a,b)=>a-b);
     for(let k=0;k<boundaries.length-1;k++){
       const lo=boundaries[k],hi=boundaries[k+1],outline=panchaRatha(d('wall.halfCore'),lo-baseY);
       const points=moulded?reconstruction.profiles.moulding.points:[[0,0],[.04,-.06],[.96,-.06],[1,0]];
       for(const section of interpretive?walkthroughWallSections(lo-baseY):[outline])solid(group,profileSweep(section,points.map(([t,out])=>({y:lo+t*(hi-lo),scale:1+out*(moulded?d('moulding.projection'):d('wall.jointDepth'))/d('wall.halfCore')})),true),stone,`${id} course ${j}`);
     }
   }y+=h;
 });
 // Architectural recess/frame studies only. No figures, copied mythological motifs or random relief.
 for(let face=0;face<4;face++)for(const sign of [-1,1])for(const level of [0,1]){
   if(face===2)continue; // Back cannot be treated as an intact decorated facade.
   const width=d('wall.anurathaOuter')-d('wall.anurathaInner');
   const tangential=sign*(d('wall.anurathaInner')+d('wall.anurathaOuter'))/2;
   const h=(level===0?d('wall.lowerJangha'):d('wall.upperJangha'))*.68;
   const centreY=level===0?baseY+d('wall.lowerJangha')*.53:baseY+d('wall.height')-d('wall.upperJangha')*.55;
   const radial=d('wall.halfCore')+d('wall.anurathaProjection')+d('wall.nicheDepth')*.1;
   const bay=new Group();bay.rotation.y=-face*Math.PI/2;
   const back=solid(bay,new BoxGeometry(d('wall.nicheDepth')*.12,h,width*.65),dark,'Empty niche recess');back.position.set(radial,centreY,tangential);
   const lip=d('moulding.projection')*.55;
   for(const s of [-1,1]){
     const jamb=solid(bay,new BoxGeometry(d('wall.nicheDepth'),h+lip*2,lip),stone,'Niche jamb');jamb.position.set(radial,centreY,tangential+s*width*.35);
     const rail=solid(bay,new BoxGeometry(d('wall.nicheDepth'),lip,width*.72),stone,'Niche lintel');rail.position.set(radial,centreY+s*h/2,tangential);
   }
   // Pidha-mundi shell, interpreted from Mitra p47; no restored figure or finial.
   if(level===1)detail.nicheCanopyWidthFractions.forEach((fraction,i)=>{
     const canopy=solid(bay,new BoxGeometry(d('wall.nicheDepth')*(1.7-i*.25),lip*.9,width*fraction),stone,'Provisional stepped niche canopy');
     canopy.position.set(radial,centreY+h/2+lip*(1.5+i*1.3),tangential);
   });
   group.add(bay);
 }
 return batchSection(group);
}
