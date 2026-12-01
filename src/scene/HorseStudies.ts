import { CatmullRomCurve3, Group, Material, TorusGeometry, TubeGeometry, Vector3 } from 'three';
import { createStoneMaterial } from '../materials/StoneMaterial';
import { block, cord, stoneForm } from './NataSculpture';
import { batchSection, solid } from './ArchitecturalGeometry';
type P=[number,number,number];

/** Continuous tapered anatomical form, with radii interpolated along a spline. */
function muscle(g:Group,m:Material,points:P[],radii:number[],name:string){
 const curve=new CatmullRomCurve3(points.map(p=>new Vector3(...p))),segments=24,radial=10;
 const geometry=new TubeGeometry(curve,segments,1,radial,false),a=geometry.getAttribute('position');
 for(let i=0;i<=segments;i++){
  const t=i/segments,center=curve.getPointAt(t),f=t*(radii.length-1),k=Math.min(radii.length-2,Math.floor(f)),radius=radii[k]+(radii[k+1]-radii[k])*(f-k);
  for(let j=0;j<=radial;j++){const index=i*(radial+1)+j;const p=new Vector3().fromBufferAttribute(a,index).sub(center).multiplyScalar(radius).add(center);a.setXYZ(index,p.x,p.y,p.z);}
 }
 geometry.computeVertexNormals();return solid(g,geometry,m,name);
}
function collar(g:Group,m:Material,p:P,radius:number,rotation=0){
 const ring=solid(g,new TorusGeometry(radius,.035,6,24),m,'Carved harness collar');ring.position.set(...p);ring.rotation.x=rotation;return ring;
}
function rosette(g:Group,m:Material,p:P,side:number){
 const ring=collar(g,m,p,.12);ring.rotation.y=Math.PI/2;
 for(let i=0;i<8;i++){const a=i*Math.PI/4;stoneForm(g,m,[p[0]+side*.025,p[1]+.075*Math.sin(a),p[2]+.075*Math.cos(a)],[.027,.035,.035],i,8);}
}
/** Mitra pp26–27 and p63: rearing war stallions; fitted carving study, not a scan. */
export function createHorseStudies(){
 const root=new Group();root.name='Southern horse sculpture studies';
 const stone=createStoneMaterial(0x91816a),recess=createStoneMaterial(0x544e42);
 for(const side of [-1,1]){
  const g=new Group();g.name=side<0?'Western horse / headless rider study':'Eastern horse study';
  block(g,stone,[0,.16,.2],[2.8,.32,4.9],'Lower pedestal');
  block(g,stone,[0,.36,.2],[2.64,.12,4.74],'Worn pedestal cap');
  // Rising torso, muscular haunches and chest. Front is local +Z.
  stoneForm(g,stone,[0,2.35,-.25],[.68,.85,1.35],1,24).rotation.x=.15;
  stoneForm(g,stone,[0,2.76,.65],[.72,.93,.73],2,24);
  for(const s of [-1,1]){
   stoneForm(g,stone,[s*.43,2.25,-1.12],[.42,.65,.60],s,20);
   stoneForm(g,stone,[s*.43,2.82,.65],[.36,.64,.47],s,20);
   muscle(g,stone,[[s*.47,2.2,-1.05],[s*.6,1.45,-1.30],[s*.56,.9,-1.64],[s*.55,.56,-1.57]],[.30,.21,.13,.15],'Hind leg with hock');
   stoneForm(g,stone,[s*.56,.51,-1.48],[.24,.16,.32],1,16);
   // Lifted forelegs bend forward at the knee, then descend over the supporting figure.
   const shift=side<0&&s<0?.1:0;
   muscle(g,stone,[[s*.52,2.9,.72],[s*.64,2.72,1.32],[s*.62,2.62,1.84],[s*.61,1.75+shift,2.02]],[.27,.24,.21,.13],'Raised foreleg');
   stoneForm(g,stone,[s*.62,2.61,1.8],[.22,.23,.26],1,16);
   stoneForm(g,stone,[s*.61,1.65+shift,2.06],[.21,.18,.28],1,16);
   for(let row=0;row<3;row++)collar(g,stone,[s*.61,1.93+shift+row*.08,1.99],.145,Math.PI/2);
   cord(g,recess,[[s*.56,1.56+shift,2.27],[s*.64,1.55+shift,2.27]],.012,3);
  }
  muscle(g,stone,[[0,2.8,.67],[0,3.45,.83],[0,4.1,1.06],[0,4.32,1.47]],[.61,.52,.39,.32],'Arched stallion neck');
  stoneForm(g,stone,[0,4.22,1.53],[.39,.51,.48],2,24).rotation.x=-.3;
  muscle(g,stone,[[0,4.23,1.68],[0,4.02,1.94],[0,3.78,2.12]],[.29,.25,.29],'Long tapered muzzle');
  stoneForm(g,stone,[0,3.69,2.13],[.30,.17,.26],4,20);
  for(const s of [-1,1]){
   stoneForm(g,stone,[s*.25,4.67,1.25],[.125,.30,.14],s,16).rotation.z=-s*.22;
   stoneForm(g,recess,[s*.25,4.69,1.36],[.065,.19,.026],s,12);
   stoneForm(g,stone,[s*.33,4.29,1.68],[.09,.12,.15],s,18);
   stoneForm(g,recess,[s*.394,4.30,1.70],[.014,.055,.075],s,14);
   cord(g,stone,[[s*.39,4.23,1.79],[s*.42,4.35,1.72],[s*.36,4.39,1.57]],.025,10);
   stoneForm(g,recess,[s*.255,3.81,2.25],[.055,.075,.025],s,14).rotation.y=s*.6;
   cord(g,stone,[[s*.29,3.73,2.25],[s*.31,3.83,2.24],[s*.24,3.91,2.20]],.023,10);
   cord(g,recess,[[s*.27,3.64,2.21],[s*.16,3.62,2.35],[0,3.62,2.38]],.012,10);
   // Brow band, cheek straps, rosette fittings and two restrained reins.
   cord(g,stone,[[s*.22,4.51,1.35],[s*.38,4.30,1.50],[s*.32,3.92,1.99]],.043,16);
   rosette(g,stone,[s*.39,4.30,1.49],s);
   cord(g,stone,[[s*.33,3.91,2.0],[s*.76,3.55,1.10],[s*.8,3.08,.15],[s*.48,3.2,-.35]],.027,24);
   // Breast collar and beaded ornamental border follow the shoulder mass.
   cord(g,stone,[[s*.38,3.62,.76],[s*.69,3.12,1.13],[s*.55,2.62,1.31],[0,2.4,1.38]],.065,20);
   for(let i=0;i<11;i++){const t=i/10;stoneForm(g,stone,[s*(.69-.16*t),3.1-.48*t,1.17+.17*t],[.045,.045,.045],i,8);}
   rosette(g,stone,[s*.72,3.04,.96],s);
  }
  cord(g,stone,[[-.29,4.4,1.88],[0,4.48,1.97],[.29,4.4,1.88]],.04,14);
  cord(g,stone,[[-.3,3.94,2.07],[0,3.98,2.32],[.3,3.94,2.07]],.043,14);
  // Mane locks follow the rear crest, with a visible carved center ridge.
  for(let i=0;i<20;i++){
   const t=i/19,y=3.0+t*1.47,z=.38+t*.70;
   for(const s of [-1,1])cord(g,stone,[[0,y+.08,z-.12],[s*.21,y+.06,z-.17],[s*.36,y-.10,z-.08]],.04,7);
  }
  muscle(g,stone,[[0,2.65,-1.4],[.15,2.05,-1.8],[.20,1.13,-1.96],[.08,.65,-2.05]],[.17,.18,.13,.055],'Flowing carved tail');
  for(let i=-2;i<=2;i++)cord(g,stone,[[i*.035,2.45,-1.58],[.16+i*.035,1.65,-1.92],[.1+i*.025,.78,-2.08]],.016,18);
  // Saddle cloth, border folds and girth; damage represented without adding a rider head.
  for(const s of [-1,1]){
   stoneForm(g,stone,[s*.64,2.45,-.32],[.08,.58,.72],2,16);
   cord(g,stone,[[s*.71,2.85,-.98],[s*.74,2.0,-.90],[s*.76,1.97,.23],[s*.71,2.80,.37]],.045,18);
   for(let i=0;i<9;i++)cord(g,stone,[[s*.75,2.12,-.82+i*.12],[s*.76,1.91,-.81+i*.12]],.023,4);
  }
  if(side<0){
   stoneForm(g,stone,[0,3.5,-.35],[.34,.55,.25],4,20);
   block(g,stone,[0,3.99,-.35],[.25,.08,.22],'Broken rider neck surface');
   for(const s of [-1,1]){
    muscle(g,stone,[[s*.22,3.23,-.38],[s*.76,2.8,-.20],[s*.77,2.1,.12]],[.22,.18,.12],'Rider leg');
    muscle(g,stone,[[s*.29,3.77,-.32],[s*.48,3.42,.1],[s*.43,3.29,.64]],[.13,.12,.09],'Rider arm');
   }
  }
  // Supporting human figure and rock mass visible beneath the forelegs in the book photograph.
  stoneForm(g,stone,[0,.76,1.70],[.87,.40,.82],3,18);
  stoneForm(g,stone,[.04,1.02,1.92],[.43,.49,.28],2,20).rotation.z=.16*side;
  stoneForm(g,stone,[.03,1.48,2.04],[.23,.27,.22],2,20);
  stoneForm(g,stone,[.03,1.48,2.25],[.065,.10,.055],2,12);
  for(const s of [-1,1]){
   cord(g,stone,[[s*.32,1.24,1.96],[s*.65,.84,2.07],[s*.68,.51,2.34]],.12,14);
   for(let i=0;i<4;i++)cord(g,stone,[[s*.67+i*.04,.52,2.35],[s*.67+i*.04,.46,2.52]],.025,4);
   cord(g,stone,[[s*.08,1.58,2.23],[s*.14,1.59,2.20]],.018,4);
  }
  g.position.set(side*8,0,29);g.rotation.y=side*.18;
  root.add(batchSection(g));
 }
 root.userData.provenance='Mitra pp26–27 and 63: rearing southern war stallions, harness details and supporting figures. Model-fitted carving studies; western rider remains headless.';
 return root;
}
