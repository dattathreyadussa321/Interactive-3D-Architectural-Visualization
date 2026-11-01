import { BoxGeometry, CylinderGeometry, Group, LatheGeometry, Material, PointLight, TorusGeometry, Vector2 } from 'three';
import spec from '../../data/interpretive-interior.json';
import { dimension as d } from '../survey/ReconstructionParameters';
import { solid, batchSection } from './ArchitecturalGeometry';
export function createInterpretiveInterior(base:number,stone:Material){
 const group=new Group();group.name='Hypothetical interior / not verified Konark';
 const half=d('wall.halfCore')*spec.roomHalfCoreFraction,height=d('wall.height')*spec.columnHeightWallFraction;
 const radius=half*spec.columnRadiusFraction,offset=half*spec.columnOffsetFraction;
 const profile=[[0,1.7],[.04,1.7],[.06,1.3],[.10,1.5],[.16,1.2],[.20,1],[.68,1],[.72,1.3],[.77,1.1],[.83,1.6],[.89,1.8],[1,2.3]];
 for(const x of [-offset,offset])for(const z of [-offset,offset]){
  const column=solid(group,new LatheGeometry(profile.map(([y,r])=>new Vector2(r*radius,y*height)),12),stone,'Interpretive profiled pillar');column.position.set(x,base,z);
  for(const fraction of [.08,.17,.25,.42,.58,.70,.79,.87]){
   const band=solid(group,new TorusGeometry(radius*(fraction>.7?1.5:1.12),radius*.13,5,24),stone,'Nonfigurative column collar');band.rotation.x=Math.PI/2;band.position.set(x,base+height*fraction,z);
  }
  const capital=solid(group,new BoxGeometry(radius*5,.35,radius*5),stone,'Interpretive square bracket');capital.position.set(x,base+height,z);
 }
 for(const sign of [-1,1]){
  const beam=solid(group,new BoxGeometry(offset*2+radius*5,.5,radius*3),stone,'Interpretive beam');beam.position.set(0,base+height+.35,sign*offset);
  const cross=solid(group,new BoxGeometry(radius*3,.5,offset*2+radius*5),stone,'Interpretive cross beam');cross.position.set(sign*offset,base+height+.35,0);
 }
 // Concentric coffer study: decorative geometry only; no historical ceiling claim.
 for(let i=0;i<spec.ceilingRingCount;i++){
  const r=offset*(1-i*.105),y=base+height+.6+i*.17;
  const ring=solid(group,new TorusGeometry(r,.12,6,64),stone,'Interpretive ceiling ring');ring.rotation.x=Math.PI/2;ring.position.y=y;
 }
 const ceiling=solid(group,new BoxGeometry(half*2,.25,half*2),stone,'Interpretive ceiling');ceiling.position.y=base+height+2.2;
 const boss=solid(group,new CylinderGeometry(.3,.55,.28,24),stone,'Nonfigurative ceiling boss');boss.position.y=base+height+1.8;
 const result=batchSection(group);
 const fill=new PointLight(0xffdfb3,90,25,2);fill.position.set(0,base+height*.6,0);fill.name='Interpretive exhibition fill light';result.add(fill);
 return result;
}
