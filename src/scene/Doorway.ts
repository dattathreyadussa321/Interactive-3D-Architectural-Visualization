import { BoxGeometry, ExtrudeGeometry, Group, Material, Shape } from 'three';
import detail from '../../data/entrance-detail.json';
import { dimension as d } from '../survey/ReconstructionParameters';
import { solid,batchSection } from './ArchitecturalGeometry';
export function createDoorway(baseY:number,stone:Material,dark:Material,side:'east'|'north'|'south'='east',interpretive=false):Group {
 const group=new Group();group.name=`${side} doorway / preservation study`;
 const radial=d('wall.halfCore')+d('wall.rahaProjection'),width=d(side==='east'?'door.width':`door.${side}Width`),height=d(side==='east'?'door.height':`door.${side}Height`),depth=d('door.depth');
 if(!interpretive){const back=solid(group,new BoxGeometry(depth*.05,height,width),dark,'Sealed recessed opening');back.position.set(radial-depth*.96,baseY+height/2,0);}
 // Only the documented eastern eight-facet frame is constructed. Side openings retain plain blocked reveals.
 for(let i=0;i<(side==='east'?8:0);i++){
   const f=i/8,step=d('door.frameWidth')/8;
   for(const s of [-1,1]){
     const jamb=solid(group,new BoxGeometry(depth*(1-f)+.04,height+step*i,step),stone,'Uncarved jamb facet');
     jamb.position.set(radial-depth*(1-f)/2,baseY+(height+step*i)/2,s*(width/2+step*(i+.5)));
   }
   const lintel=solid(group,new BoxGeometry(depth*(1-f)+.04,step,width+step*(i+1)*2),stone,'Lintel facet');
   lintel.position.set(radial-depth*(1-f)/2,baseY+height+step*(i+.5),0);
 }
 if(side==='east'){
  const facet=d('door.frameWidth')/8,w=facet*detail.leafWidthFacetFraction,h=height*detail.leafHeightOpeningFraction;
  const leaf=new Shape();leaf.moveTo(0,-h/2);leaf.quadraticCurveTo(w,h*.1,0,h/2);leaf.quadraticCurveTo(-w,h*.1,0,-h/2);
  const geometry=new ExtrudeGeometry(leaf,{depth:facet*.18,bevelEnabled:false,curveSegments:3});
  for(const facetIndex of [2,5])for(const sign of [-1,1])for(let j=0;j<detail.leafCountPerJamb;j++){
   const relief=solid(group,geometry,stone,'Approximate foliate jamb relief');relief.rotation.y=Math.PI/2;
   relief.position.set(radial+.025,baseY+(j+.5)*height/detail.leafCountPerJamb,sign*(width/2+facet*(facetIndex+.5)));
  }
 }
 group.rotation.y=side==='north'?Math.PI/2:side==='south'?-Math.PI/2:0;
 return batchSection(group);
}
