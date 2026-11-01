import { Group, Material } from 'three';
import { dimension as d,reconstruction } from '../survey/ReconstructionParameters';
import { panchaRatha,profileSweep,solid,batchSection } from './ArchitecturalGeometry';
export const plinthHeight=()=>d('plinth.basement')+d('plinth.lower')+d('plinth.upper');
export function createPlinth(stone:Material):Group {
  const group=new Group();group.name='Shared plinth / partial western apron';
  const outline=panchaRatha(d('plinth.halfWidth')*d('wall.halfCore')/(d('wall.halfCore')+d('wall.rahaProjection')));
  // Preserve western connection without inventing the complete sanctuary footprint.
  for(const p of outline)if(p.x<0)p.x-=d('plinth.westExtension')*(-p.x/d('plinth.halfWidth'));
  const basement=d('plinth.basement');
  solid(group,profileSweep(outline,[{y:0,scale:1.02},{y:basement,scale:1}]),stone,'upana');
  // Independent lower-register heights transferred from p445 through the overall fit, with observed ratios.
  const registers=['lowerJanghaHeight','lowerBarandiHeight','bandhanaHeight','upperBarandiHeight','upperJanghaHeight'];let y=basement;
  registers.forEach((name,i)=>{
    const h=d(`plinth.${name}`);
    const rings=reconstruction.profiles.moulding.points.map(([t,out])=>({y:y+t*h,scale:1+(out-.5)*d('plinth.registerLip')/d('plinth.halfWidth')}));
    solid(group,profileSweep(outline,rings),stone,`lower register ${i+1}`);y+=h;
  });
  solid(group,profileSweep(outline,reconstruction.profiles.moulding.points.map(([t,out])=>({y:y+t*d('plinth.upper'),scale:1+out*d('plinth.registerLip')/d('plinth.halfWidth')}))),stone,'upper platform');
  group.userData.limitations='Western apron partial; lower-register fractions G445; missing reliefs not fabricated.';
  return batchSection(group);
}
