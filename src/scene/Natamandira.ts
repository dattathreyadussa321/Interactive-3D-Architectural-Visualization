import { Group, Material, MeshStandardMaterial, CylinderGeometry, Vector2 } from 'three';
import spec from '../../data/natamandira.json';
import { batchSection, profileSweep, solid } from './ArchitecturalGeometry';
import { createStoneMaterial } from '../materials/StoneMaterial';
import { block, cord, dancer, scrollBand, createGuardian } from './NataSculpture';

function nataStone(){
 const m=createStoneMaterial(0xb29b7b),base=m.onBeforeCompile;
 m.onBeforeCompile=(shader,renderer)=>{base.call(m,shader,renderer);
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
   float nataNoise(vec3 p){vec3 f=fract(p);f=f*f*(3.-2.*f);vec3 i=floor(p);
    return mix(mix(mix(stoneNoise(i),stoneNoise(i+vec3(1,0,0)),f.x),mix(stoneNoise(i+vec3(0,1,0)),stoneNoise(i+vec3(1,1,0)),f.x),f.y),mix(mix(stoneNoise(i+vec3(0,0,1)),stoneNoise(i+vec3(1,0,1)),f.x),mix(stoneNoise(i+vec3(0,1,1)),stoneNoise(i+vec3(1,1,1)),f.x),f.y),f.z);
   }`);
  // The helper must follow the base material's stoneNoise definition in GLSL.
  const helperStart=shader.fragmentShader.indexOf('   float nataNoise');
  const helperEnd=shader.fragmentShader.indexOf('   }',helperStart)+4;
  const helper=shader.fragmentShader.slice(helperStart,helperEnd);
  shader.fragmentShader=shader.fragmentShader.slice(0,helperStart)+shader.fragmentShader.slice(helperEnd);
  shader.fragmentShader=shader.fragmentShader.replace('void main() {',helper+'\nvoid main() {');
  shader.fragmentShader=shader.fragmentShader.replace('diffuseColor.rgb *= .91 + .10*grain + .08*blocks;',`
   float weather=nataNoise(vStonePosition*3.)*.65+nataNoise(vStonePosition*17.)*.35;
   float pores=stoneNoise(floor(vStonePosition*180.));
   diffuseColor.rgb *= .55 + .14*grain + .09*blocks + .48*weather;
   diffuseColor.rgb *= mix(.51,1.,smoothstep(.27,.48,weather));
   diffuseColor.rgb *= pores>.965 ? .65 : 1.;`);
 };m.customProgramCacheKey=()=> 'nata-weathered-stone-v1';return m;
}
function square(half:number){return [new Vector2(-half,-half),new Vector2(half,-half),new Vector2(half,half),new Vector2(-half,half)];}
function shrine(g:Group,m:Material,x:number,y:number,scale=1,variant=0){
 const relief=new Group();relief.position.set(x,y,0);relief.scale.setScalar(scale);
 dancer(relief,m,variant);
 for(const s of [-1,1])block(relief,m,[s*.27,.38,.05],[.05,.95,.18]);
 g.add(relief);
}
function pilaster(g:Group,m:Material,x:number,y:number,height:number){
 block(g,m,[x,y+height/2,.10],[.34,height,.24]);
 for(let i=0;i<5;i++)block(g,m,[x,y+height*.58+i*.065,.18],[.56-i*.045,.046,.36-i*.018]);
 for(const sign of [-1,1])cord(g,m,[[x+sign*.12,y+.10,.25],[x+sign*.12,y+height*.52,.25]],.018,3);
}
function createPillar(stone:Material,dark:Material){
 const g=new Group();g.name='Natamandira compound carved pier';const height=spec.pillarHeight;
 block(g,stone,[0,height/2,0],[1.40,height,1.40]);
 for(const sign of [-1,1]){block(g,stone,[sign*.75,height/2,0],[.28,height-.14,.78]);block(g,stone,[0,height/2,sign*.75],[.78,height-.14,.28]);}
 for(const y of [.12,.27,1.15,1.32,2.62,2.80,3.03,4.33,4.49]){
  block(g,stone,[0,y,0],[1.75,.11,1.75]);block(g,stone,[0,y+.08,0],[1.61,.06,1.61]);
 }
 block(g,stone,[0,height-.10,0],[1.91,.20,1.91],'Weathered capital slab');
 for(let face=0;face<4;face++){
  const f=new Group();f.rotation.y=face*Math.PI/2;g.add(f);
  for(const y of [1.48,3.12]){
   block(f,dark,[0,y+.48,.715],[1.24,1.07,.035],'Recessed carving ground');
   for(const x of [-.34,.34]){const r=new Group();shrine(r,stone,x,y+.06,.82,face+(y>2?1:0));r.position.z=.75;f.add(r);}
  }
  scrollBand(f,stone,1.55,1.28,.91);scrollBand(f,stone,1.55,2.78,.91);
  for(const x of [-.59,.59])for(let row=0;row<19;row++){
   const y=1.51+row*.15;cord(f,stone,[[x-.025,y,.83],[x+.026,y+.07,.85],[x-.025,y+.13,.83]],.014,3);
  }
 }
 return batchSection(g);
}
export function createNatamandira(){
 const root=new Group();root.name='Natamandira / reference-based roofless hall';root.userData.evidence=spec.status;
 const stone=nataStone(),dark=new MeshStandardMaterial({color:0x665c4c,roughness:1});
 const base=new Group();base.name='Natamandira two carved platforms';const h=spec.platformHalf,H=spec.platformHeight;
 solid(base,profileSweep(square(h),[{y:0,scale:1.015},{y:.20,scale:1.015},{y:.34,scale:1},{y:H-.20,scale:1},{y:H-.08,scale:1.018},{y:H,scale:1.018}]),stone,'First platform');
 solid(base,profileSweep(square(spec.upperHalf),[{y:H,scale:1.02},{y:H+.10,scale:1.02},{y:H+.40,scale:1},{y:H+.50,scale:1.025}]),stone,'Second platform');
 for(let face=0;face<4;face++){
  const frieze=new Group();frieze.rotation.y=face*Math.PI/2;
  const panel=new Group();panel.position.set(0,H,spec.upperHalf+.025);frieze.add(panel);
  for(let j=-9;j<=9;j++){
   const x=j*.73;if(Math.abs(x)<1.75)continue;
   block(panel,dark,[x,.26,.025],[.61,.31,.045],'Second terrace relief niche');
   shrine(panel,stone,x,.12,.31,j+10);
   for(const side of [-1,1])block(panel,stone,[x+side*.28,.24,.07],[.045,.34,.13]);
  }
  base.add(frieze);
 }
 // Four side registers, recessed niches, projecting miniature shrine mouldings.
 for(let face=0;face<4;face++){
  const f=new Group();f.rotation.y=face*Math.PI/2;const facade=new Group();facade.position.z=h;f.add(facade);
  for(const side of [-1,1]){
   const length=h-1.85,center=side*(h+1.85)/2;
   for(const y of [.28,1.32,2.42,3.37]){
    block(facade,stone,[center,y,.12],[length,.12,.42]);
    const band=new Group();band.position.x=center;scrollBand(band,stone,length,y+.04,.35);facade.add(band);
   }
   for(let j=0;j<10;j++){
    const x=side*(2.18+j*.91);
    for(let row=0;row<3;row++){
     const y=.47+row*1.05;
     block(facade,dark,[x,y+.38,.016],[.69,.90,.035],'Niche shadow ground');
     if(j%3===1){pilaster(facade,stone,x,y,.88);shrine(facade,stone,x,y+.04,.47,j+row);}
     else shrine(facade,stone,x,y,.70,j+row+face);
    }
   }
  }
  base.add(f);
 }
 // Flagstone joints remain shallow; the floor remains continuous for walking.
 for(let x=-10.5;x<=10.5;x+=1.5)for(let z=-10.5;z<=10.5;z+=1.5){
  if(Math.abs(x)<7.8&&Math.abs(z)<7.8)continue;
  block(base,stone,[x,H+.012,z],[1.485,.024,1.485],'Outer terrace flagstone');
 }
 for(let x=-6.75;x<=6.75;x+=1.5)for(let z=-6.75;z<=6.75;z+=1.5)block(base,stone,[x,H+.512,z],[1.484,.024,1.484],'Hall floor flagstone');
 root.add(batchSection(base));
 // Local flight faces +X; fourteen climbable risers lead to the first terrace.
 for(const [face,run,width] of [[0,spec.eastStairRun,spec.eastStairWidth],[1,6.32,3.5],[3,6.4,3.7]] as const){
  const stair=new Group();stair.name=face===0?'Natamandira eastern stair':'Natamandira lateral stair';stair.rotation.y=face*Math.PI/2;
  for(let i=0;i<spec.stairCount;i++){
   const rise=H*(i+1)/spec.stairCount,depth=run/spec.stairCount;
   block(stair,stone,[h+run-(i+.5)*depth,rise/2,0],[depth+.005,rise,width],'Worn stone tread');
   // A shallow curved nose on the northern bottom three treads follows the reference.
   if(face===1&&i<3){const nose=solid(stair,new CylinderGeometry(width/2,width/2,rise,28,1,false,0,Math.PI),stone,'Northern curved step');nose.rotation.y=Math.PI/2;nose.position.set(h+run-(i+1)*depth,rise/2,0);}
  }
  if(face===0){
   for(const side of [-1,1])for(let i=0;i<spec.stairCount;i++){
    const rise=H*(i+1)/spec.stairCount;block(stair,stone,[h+run-(i+.5)*run/spec.stairCount,rise/2+.25,side*1.91],[run/spec.stairCount+.01,rise+.50,.64],'Eastern stair cheek wall');
   }
  }
  root.add(batchSection(stair));
 }
 // Western stair has twin lateral flights and a raised central landing, as in the reference.
 const west=new Group();west.name='Natamandira western split stair';
 block(west,stone,[-h-1.2,1.35,0],[2.4,2.7,4.5],'Western landing');
 for(const sign of [-1,1])for(let i=0;i<10;i++)block(west,stone,[-h-1.2,(i+1)*.135,sign*(6.5-(i+.5)*.425)],[2.4,(i+1)*.27,.43],'Western lateral tread');
 for(let i=0;i<3;i++)block(west,stone,[-h-.95+i*.38,2.7+(i+1)*.15,0],[.40,(i+1)*.30,3],'Western upper tread');
 root.add(batchSection(west));
 const upper=new Group();upper.name='Natamandira inner terrace stairs';
 for(let face=0;face<4;face++){
  const s=new Group();s.rotation.y=face*Math.PI/2;
  for(let i=0;i<2;i++)block(s,stone,[spec.upperHalf+.75-i*.5,H+(i+1)*.125,0],[.5,(i+1)*.25,3],'Second terrace step');upper.add(s);
 }root.add(batchSection(upper));
 const pillars=new Group();pillars.name='Natamandira sixteen piers / four central';
 const prototype=createPillar(stone,dark);
 for(const x of [-5.5,-1.85,1.85,5.5])for(const z of [-5.5,-1.85,1.85,5.5]){
  const p=prototype.clone(true);p.position.set(x,H+spec.upperRise+.024,z);p.userData.central=Math.abs(x)<2&&Math.abs(z)<2;pillars.add(p);
 }
 root.add(pillars);
 // Surviving lintels across perimeter pairs only: no continuous reconstructed roof.
 const lintels=new Group();lintels.name='Natamandira surviving perimeter lintels';
 for(const sign of [-1,1])for(const side of [-1,1]){
  block(lintels,stone,[sign*3.675,H+.5+spec.pillarHeight,side*5.5],[5.5,.48,1.42],'Perimeter lintel');
  block(lintels,stone,[side*5.5,H+.5+spec.pillarHeight,sign*3.675],[1.42,.48,5.5],'Perimeter lintel');
 }root.add(batchSection(lintels));
 for(const [i,side] of [-1,1].entries()){
  const guardian=createGuardian(stone,dark,i);guardian.rotation.y=Math.PI/2;guardian.position.set(h+spec.eastStairRun-1.35,0,side*3.04);
  root.add(batchSection(guardian));
  const post=new Group();post.name='Eastern stair flanking stone post';
  const x=h+spec.eastStairRun-3.5;
  block(post,stone,[x,1.65,side*2.28],[.85,3.30,.85]);
  for(const [y,r] of [[3.35,.57],[3.53,.65],[3.69,.48],[3.82,.58]]){const cap=solid(post,new CylinderGeometry(r,r,.15,20),stone,'Post moulding');cap.position.set(x,y,side*2.28);}root.add(batchSection(post));
 }
 root.position.x=spec.centreX;return root;
}
