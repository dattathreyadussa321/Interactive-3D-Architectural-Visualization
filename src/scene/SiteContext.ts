import { BoxGeometry, Group, Material, MeshStandardMaterial } from 'three';
import spec from '../../data/site-reconstruction.json';
import { panchaRatha,profileSweep,solid,batchSection } from './ArchitecturalGeometry';
import { dimension as d } from '../survey/ReconstructionParameters';

export function createSanctuary(base:number,stone:Material){
 const group=new Group();group.name='Sanctuary remains / provisional source fit';
 const s=spec.sanctuary;
 const outline=panchaRatha(s.platformHalfWidthMeters*d('wall.halfCore')/(d('wall.halfCore')+d('wall.rahaProjection')));
 const platform=solid(group,profileSweep(outline,[{y:0,scale:1.02},{y:.3,scale:1.02},{y:.45,scale:1},{y:base-.35,scale:1},{y:base-.2,scale:1.015},{y:base,scale:1.015}]),stone,'Sanctuary shared platform');platform.position.x=s.centreXMeters;
 const c=spec.connection;
 const connection=solid(group,new BoxGeometry(c.eastXMeters-c.westXMeters,base,c.halfWidthMeters*2),stone,'Shared-platform connection');connection.position.set((c.eastXMeters+c.westXMeters)/2,base/2,0);
 const wall=panchaRatha(s.coreHalfWidthMeters);
 for(let i=0;i<wall.length;i++){
  const a=wall[i],b=wall[(i+1)%wall.length],length=a.distanceTo(b);if(length<.01)continue;
  const middle=a.clone().add(b).multiplyScalar(.5);
  // Leave the former sanctuary's east connection open; this does not open the jagamohana rear.
  if(middle.x>s.coreHalfWidthMeters&&Math.abs(middle.y)<s.passageWidthMeters/2)continue;
  const face=Math.floor(i/(wall.length/4));
  const height=s.wallHeightByFaceMeters[face]*s.survivingCrestFractions[Math.floor(i/2)%9];
  const count=Math.ceil(height/s.courseHeightMeters),rise=height/count;
  for(let course=0;course<count;course++){
   const inset=course===count-1?.08:0;
   const block=solid(group,new BoxGeometry(length+.02,rise-.014,s.wallThicknessMeters-inset),stone,'Provisional surviving masonry course');
   block.position.set(s.centreXMeters+middle.x,base+(course+.5)*rise,middle.y);block.rotation.y=-Math.atan2(b.y-a.y,b.x-a.x);
  }
 }
 group.userData.evidence=spec.status;return batchSection(group);
}

export function createLandscape(stone:Material){
 const landscape=new Group();landscape.name='Provisional courtyard, lawn and boundary';
 const c=spec.compound,l=spec.landscape;
 const lawn=new MeshStandardMaterial({color:0x647c39,roughness:1,metalness:0});
 lawn.onBeforeCompile=shader=>{
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 lawnPosition;').replace('#include <begin_vertex>','#include <begin_vertex>\nlawnPosition=position;');
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 lawnPosition;').replace('#include <color_fragment>',`#include <color_fragment>
   float broad=sin(lawnPosition.x*.13)*sin(lawnPosition.z*.11);
   float grain=fract(sin(dot(floor(lawnPosition.xz*40.),vec2(127.1,311.7)))*43758.5453);
   diffuseColor.rgb*=.95+.07*broad+.09*grain;`);
 };lawn.customProgramCacheKey=()=> 'konark-short-lawn-v1';
 const ground=solid(landscape,new BoxGeometry(l.groundExtentMeters,.3,l.groundExtentMeters),lawn,'Short grass / photo-inspired landscape');ground.position.y=-.16;ground.castShadow=false;
 const paving=new MeshStandardMaterial({color:0xa79a80,roughness:1});
 const slab=(x:number,z:number,width:number,depth:number)=>{const m=solid(landscape,new BoxGeometry(width,.025,depth),paving,'Stone approach / estimated layout');m.position.set(x,-.0125,z);m.castShadow=false;};
 slab((l.courtWestXMeters+l.courtEastXMeters)/2,0,l.courtEastXMeters-l.courtWestXMeters,l.courtHalfDepthMeters*2);
 const nataCourtEast=74;
 slab((nataCourtEast+c.eastXMeters)/2,0,c.eastXMeters-nataCourtEast,l.approachWidthMeters);
 slab((l.courtEastXMeters+nataCourtEast)/2,0,nataCourtEast-l.courtEastXMeters,38);
 for(const sign of [-1,1])slab(0,sign*(l.courtHalfDepthMeters+c.halfDepthMeters)/2,l.approachWidthMeters,c.halfDepthMeters-l.courtHalfDepthMeters);
 const path=l.perimeterPathWidthMeters;
 for(const sign of [-1,1])slab((c.westXMeters+c.eastXMeters)/2,sign*(c.halfDepthMeters-path/2-1),c.eastXMeters-c.westXMeters-2,path);
 for(const x of [c.westXMeters+1+path/2,c.eastXMeters-1-path/2])slab(x,0,path,c.halfDepthMeters*2-2);
 const boundary=new Group();boundary.name='Outer boundary / provisional';
 const segment=(x:number,z:number,width:number,depth:number)=>{
  for(let course=0;course<3;course++){const m=solid(boundary,new BoxGeometry(width,c.wallHeightMeters/3-.015,depth),stone,'Boundary masonry');m.position.set(x,(course+.5)*c.wallHeightMeters/3,z);}
  const cap=solid(boundary,new BoxGeometry(width+.08,.13,depth+.08),stone,'Boundary cap');cap.position.set(x,c.wallHeightMeters+.065,z);
 };
 segment(c.westXMeters,0,c.wallThicknessMeters,c.halfDepthMeters*2);
 for(const sign of [-1,1]){
  segment((c.westXMeters+c.eastXMeters)/2,sign*c.halfDepthMeters,c.eastXMeters-c.westXMeters,c.wallThicknessMeters);
  segment(c.eastXMeters,sign*(c.halfDepthMeters+c.gateWidthMeters/2)/2,c.wallThicknessMeters,c.halfDepthMeters-c.gateWidthMeters/2);
 }
 // Separate batching retains the broad landscape's culling independently of the monument.
 const surfaces=batchSection(landscape);
 // Batching creates new meshes: restore the non-casting terrain flag after merging.
 // Otherwise the thin paving and underlying lawn shadow each other in bands.
 surfaces.children.forEach(surface=>{surface.castShadow=false;});
 surfaces.add(batchSection(boundary));return surfaces;
}
