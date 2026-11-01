import { BoxGeometry, Group, Material } from 'three';
import { dimension as d } from '../survey/ReconstructionParameters';
import { solid,batchSection } from './ArchitecturalGeometry';
import detail from '../../data/entrance-detail.json';
export function createStaircase(height:number,side:'east'|'north'|'south',stone:Material):Group {
 const group=new Group();group.name=`${side} approach / provisional steps`;
 const run=d(side==='east'?'stairs.run':side==='north'?'stairs.northRun':'stairs.southRun');
 const count=Math.round(height/d('stairs.riseTarget')),rise=height/count,tread=run/count;
 for(let i=0;i<count;i++){
   const slabs=side==='east'?detail.eastTreadSlabCount:1,slabWidth=d('stairs.width')/slabs;
   for(let slab=0;slab<slabs;slab++){
    const mesh=solid(group,new BoxGeometry(tread+.006,rise*(i+1),slabWidth-(slabs>1?detail.eastTreadJointMeters:0)),stone,'Solid stone tread / provisional joint rhythm');
    mesh.position.set(d('plinth.halfWidth')+run-tread*(i+.5),rise*(i+1)/2,-d('stairs.width')/2+slabWidth*(slab+.5));
   }
 }
 group.rotation.y=side==='north'?Math.PI/2:side==='south'?-Math.PI/2:0;
 group.userData.stepCount=count;group.userData.countStatus='derived provisional, not historical count';return batchSection(group);
}
