import { CylinderGeometry, ExtrudeGeometry, Group, LatheGeometry, Material, Shape, Vector2, TorusGeometry, SphereGeometry } from 'three';
import detail from '../../data/interpretive-interior.json';
import { dimension as d } from '../survey/ReconstructionParameters';
import { solid,batchSection } from './ArchitecturalGeometry';
export function createChariotWheel(stone:Material):Group {
 const group=new Group();group.name='Selected wheel study / provisional south attachment';
 const radius=d('wheel.diameter')/2,hub=d('wheel.hubDiameter')/2,depth=d('wheel.depth'),inner=radius-d('wheel.rimWidth');
 const profile=[new Vector2(inner,-depth/2),new Vector2(radius,-depth/2),new Vector2(radius,depth/2),new Vector2(inner,depth/2),new Vector2(inner,-depth/2)];
 const rim=solid(group,new LatheGeometry(profile,96),stone,'Sectional stone rim');rim.rotation.x=Math.PI/2;
 const ring=(r:number,tube:number,z:number,name:string)=>{const m=solid(group,new TorusGeometry(r,tube,5,96),stone,name);m.position.z=z;return m;};
 for(const r of [inner+.018,radius-.018,(inner+radius)/2])ring(r,.015,depth*.55,'Layered rim border');
 const beadRadius=radius*detail.wheelDetail.beadRadiusFraction;
 for(let i=0;i<detail.wheelDetail.rimBeadCount;i++){
  const a=i*Math.PI*2/detail.wheelDetail.rimBeadCount,r=(inner+radius)/2;
  const bead=solid(group,new SphereGeometry(beadRadius,6,4),stone,'Approximate rim bead');bead.position.set(r*Math.cos(a),r*Math.sin(a),depth*.64);
 }
 const disk=(r:number,h:number,z:number,name:string)=>{const m=solid(group,new CylinderGeometry(r,r,h,48),stone,name);m.rotation.x=Math.PI/2;m.position.z=z;return m;};
 disk(hub,depth*1.5,0,'Hub');disk(d('wheel.axleDiameter')/2,d('wheel.axleProjection'),d('wheel.axleProjection')/2,'Axle');
 ring(hub*.95,.025,depth*.8,'Hub collar');ring(hub*.68,.018,depth*.95,'Hub inner border');
 for(let i=0;i<16;i++){
   const broad=i%2===0,w=d(broad?'wheel.spokeWidth':'wheel.thinWidth'),mid=(hub+inner)/2;
   const shape=new Shape();shape.moveTo(hub,-w*.38);shape.lineTo(mid-w*.7,-w*.72);shape.lineTo(mid+w*.7,-w*.72);shape.lineTo(inner,-w*.48);shape.lineTo(inner,w*.48);shape.lineTo(mid+w*.7,w*.72);shape.lineTo(mid-w*.7,w*.72);shape.lineTo(hub,w*.38);shape.closePath();
   const spoke=solid(group,new ExtrudeGeometry(shape,{depth:depth*.6,bevelEnabled:false}),stone,broad?'Broad tapered spoke':'Thin spoke');spoke.position.z=-depth*.3;spoke.rotation.z=i*Math.PI/8;
   if(broad){const mr=d('wheel.medallionDiameter')/2*detail.wheelDetail.medallionRadiusMultiplier;
    const m=disk(d('wheel.medallionDiameter')/2,depth*.16,depth*.42,'Plain medallion field / figurative carving deferred');m.position.x=mid*Math.cos(i*Math.PI/8);m.position.y=mid*Math.sin(i*Math.PI/8);
    const border=ring(mr,.012,depth*.52,'Medallion border');border.position.x=m.position.x;border.position.y=m.position.y;
   }
 }
 // Local XY wheel plane; placement is resolved against the actual plinth in TempleBuilder.
 group.userData.placementStatus='Display fit only; no surviving wheel identity assigned';return batchSection(group);
}
