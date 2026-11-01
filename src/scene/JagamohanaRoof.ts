import { Group, Material, LatheGeometry, Vector2 } from 'three';
import { dimension as d,reconstruction } from '../survey/ReconstructionParameters';
import { panchaRatha,profileSweep,solid,batchSection } from './ArchitecturalGeometry';
export function createRoof(baseY:number,stone:Material):Group {
 const group=new Group();group.name='Gandi / 6 + 6 + 5 individual pidhas';let y=baseY;
 const bases=[d('roof.halfBase'),d('roof.group2Base'),d('roof.group3Base')];
 const tops=[d('roof.group1Top'),d('roof.group2Top'),d('roof.group3Top')];
 const scaleFactor=d('wall.halfCore')/(d('wall.halfCore')+d('wall.rahaProjection'));
 reconstruction.roofCourses.forEach((fit,g)=>{
   const height=d(`roof.group${g+1}`),base=bases[g],top=tops[g];
   fit.heightFractions.forEach((fraction,i)=>{
     const h=height*fraction,width=base+(top-base)*fit.widthFractions[i],next=base+(top-base)*fit.widthFractions[i+1];
     const outline=panchaRatha(width*scaleFactor);
     const rings=reconstruction.profiles.pidha.points.map(([t,out])=>({y:y+t*h,scale:(width+(next-width)*t+out*d('roof.lip'))/width}));
     solid(group,profileSweep(outline,rings),stone,`Potala ${g+1} pidha ${i+1}`);y+=h;
   });
   if(g<2){
     const h=d(`roof.kanti${g+1}`),outline=panchaRatha((top-d('roof.lip'))*scaleFactor);
     solid(group,profileSweep(outline,[{y,scale:1},{y:y+h,scale:.98}]),stone,`Deep kanti ${g+1}`);
     y+=h;
   }
 });
 const points=reconstruction.profiles.crown.points.map(([t,r])=>new Vector2(r*d('crown.radius'),t*d('crown.height')));
 const crown=solid(group,new LatheGeometry(points,96),stone,'Truncated surviving mastaka');crown.position.y=y;
 // Fluted amla: geometric ribs only, no invented support sculptures or terminal pot.
 const position=crown.geometry.getAttribute('position');
 for(let i=0;i<position.count;i++){
   const t=position.getY(i)/d('crown.height');if(t<.65||t>.80)continue;
   const angle=Math.atan2(position.getZ(i),position.getX(i));const f=1+.035*Math.cos(32*angle);
   position.setXYZ(i,position.getX(i)*f,position.getY(i),position.getZ(i)*f);
 }
 crown.geometry.computeVertexNormals();
 group.userData.courseCounts=[6,6,5];group.userData.totalHeight=y-baseY+d('crown.height');
 return batchSection(group);
}
