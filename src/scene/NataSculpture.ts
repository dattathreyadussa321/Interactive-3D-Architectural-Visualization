import { BoxGeometry, CatmullRomCurve3, Group, Material, SphereGeometry, TubeGeometry, Vector3, TorusGeometry, Mesh } from 'three';
import { solid } from './ArchitecturalGeometry';
type P = [number,number,number];
/** Local sculpture coordinates: +Z is the front. Modelled relief, not photo decals. */
export function stoneForm(g:Group,m:Material,p:P,s:P,seed=0,segments=16){
 const geo=new SphereGeometry(1,segments,Math.max(8,Math.floor(segments*.7))),a=geo.getAttribute('position');
 for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i);const n=1+.026*Math.sin(x*19+y*23+seed)*Math.sin(z*17-y*13+seed)+.012*Math.sin(x*43+y*31+z*37);a.setXYZ(i,x*n,y*n,z*n);}geo.computeVertexNormals();
 const mesh=solid(g,geo,m,'Weathered sculpted stone');mesh.position.set(...p);mesh.scale.set(...s);return mesh;
}
export function cord(g:Group,m:Material,points:P[],radius=.025,segments=16){
 return solid(g,new TubeGeometry(new CatmullRomCurve3(points.map(p=>new Vector3(...p))),segments,radius,5,false),m,'Carved contour');
}
export function block(g:Group,m:Material,p:P,s:P,name='Carved masonry'){
 const mesh=solid(g,new BoxGeometry(...s),m,name);mesh.position.set(...p);return mesh;
}
function ring(g:Group,m:Material,p:P,r:number,t:number,sx=1,sy=1){const mesh=solid(g,new TorusGeometry(r,t,5,18),m,'Relief bead / scroll');mesh.position.set(...p);mesh.scale.set(sx,sy,1);return mesh;}
/** Small varied figure relief with bent limbs, jewelry, skirt and canopy; no named iconography. */
export function dancer(g:Group,m:Material,variant:number){
 const bend=variant%2?1:-1;
 stoneForm(g,m,[.03*bend,.67,.13],[.105,.13,.09],variant,10);
 stoneForm(g,m,[0,.41,.11],[.13,.21,.10],variant,10).rotation.z=-bend*.14;
 stoneForm(g,m,[0,.24,.12],[.19,.08,.11],variant,10);
 cord(g,m,[[0,.49,.15],[-.18,.43,.17],[-.25,.62+(variant%3)*.08,.14]],.046,7);
 cord(g,m,[[.08,.52,.14],[.21,.65,.15],[.16,.82,.13]],.043,7);
 cord(g,m,[[-.07,.22,.13],[-.16,.1,.15],[-.11,-.06,.16]],.05,6);
 cord(g,m,[[.07,.23,.14],[.23,.1,.18],[.08,.02,.18]],.047,6);
 stoneForm(g,m,[-.09,-.06,.15],[.09,.026,.075],1,8);
 ring(g,m,[.02,.48,.205],.075,.012,1,.7);
 for(let i=0;i<7;i++)cord(g,m,[[i*.045-.135,.27,.21],[i*.055-.165,.18,.20]],.012,2);
 block(g,m,[0,-.12,.10],[.43,.09,.33]);block(g,m,[0,.90,.08],[.48,.08,.35]);
 for(const sign of [-1,1])ring(g,m,[sign*.09,.99,.12],.065,.015);
 cord(g,m,[[-.24,.96,.1],[0,1.10,.1],[.24,.96,.1]],.025,9);
}
/** Scroll band built as shallow alternating volutes. */
export function scrollBand(g:Group,m:Material,length:number,y:number,z:number){
 for(let x=-length/2+.12;x<length/2;x+=.28){
  const points:P[]=[];for(let i=0;i<=12;i++){const t=i/12*Math.PI*2.25,r=.085*(1-i/19);points.push([x+r*Math.cos(t),y+r*Math.sin(t),z]);}cord(g,m,points,.013,12);
 }
}
export function createGuardian(stone:Material,recess:Material,variant:number){
 const g=new Group();g.name=variant?'Eastern guardian / south study':'Eastern guardian / north study';
 // Broken rectangular plinth, elephant crouched beneath lion; all proportions photo-fit.
 block(g,stone,[0,.16,0],[2.25,.32,3.25],'Guardian pedestal');
 stoneForm(g,stone,[0,.85,-.15],[.82,.69,1.25],3,28);
 stoneForm(g,stone,[0,.72,.92],[.65,.58,.62],2,28);
 for(const side of [-1,1]){
  stoneForm(g,stone,[side*.51,.42,.45],[.32,.31,.63],side,20);
  stoneForm(g,stone,[side*.48,.83,.98],[.37,.49,.16],1,22).rotation.z=side*.22;
  for(let toe=0;toe<3;toe++)stoneForm(g,stone,[side*.50+(toe-1)*.12,.28,.96],[.07,.065,.1],toe,10);
  cord(g,stone,[[side*.35,.68,1.29],[side*.36,.43,1.48],[side*.48,.37,1.49]],.055,14);
  ring(g,stone,[side*.33,1.02,1.40],.075,.022,1,.7);
 }
 cord(g,stone,[[0,.96,1.34],[.06,.65,1.53],[.12,.32,1.64],[-.05,.23,1.80],[-.31,.29,1.73]],.16,24);
 for(let row=0;row<12;row++){
  const y=.40+row*.043,z=1.63-(y-.40)*.40;
  cord(g,stone,[[-.085,y,z],[.04,y-.018,z+.075],[.17,y,z]],.012,7);
 }
 // Small recumbent human form visible at the elephant's feet.
 stoneForm(g,stone,[-.52,.27,1.48],[.17,.15,.18],4,14);
 cord(g,stone,[[-.36,.25,1.5],[.02,.23,1.50],[.37,.26,1.39]],.11,12);
 cord(g,stone,[[.27,.23,1.4],[.52,.22,1.63],[.74,.23,1.43]],.065,10);
 // Lion's haunch and continuous rising chest.
 stoneForm(g,stone,[0,1.94,-.48],[.79,.78,1.17],4,32);
 stoneForm(g,stone,[0,2.43,.35],[.88,.88,.71],6,32);
 for(const side of [-1,1]){
  cord(g,stone,[[side*.58,2.13,-.75],[side*.79,1.18,-1.02],[side*.86,.48,-1.02],[side*.69,.34,-.74]],.20,24);
  stoneForm(g,stone,[side*.70,.34,-.72],[.30,.13,.40],side,18);
  cord(g,stone,[[side*.64,2.72,-.08],[side*.85,2.76,.43],[side*.79,2.79,.89]],.20,18);
  stoneForm(g,stone,[side*.78,2.75,.91],[.31,.18,.28],side,22);
  for(let toe=0;toe<4;toe++){
   const x=side*.78+(toe-1.5)*.13;stoneForm(g,stone,[x,2.72,1.09],[.081,.14,.12],toe,12);
   cord(g,recess,[[x-.036,2.82,1.16],[x-.04,2.73,1.19]],.009,3);
  }
 }
 // Thick mane silhouette, broad mask, flared cheeks, raised brows and restrained stone eyes.
 stoneForm(g,stone,[0,3.35,.03],[.79,.91,.65],4,32);
 stoneForm(g,stone,[.02,3.64,.50],[.62,.76,.46],variant,40);
 for(const side of [-1,1]){
  stoneForm(g,stone,[side*.67,3.95,.18],[.20,.34,.18],2,22).rotation.z=-side*.30;
  stoneForm(g,recess,[side*.67,3.96,.32],[.095,.20,.035],2,16);
  stoneForm(g,stone,[side*.25,3.75,.86],[.19,.21,.075],1,24);
  ring(g,stone,[side*.25,3.76,.927],.113,.026,1,1.06);
  stoneForm(g,stone,[side*.25,3.76,.94],[.075,.086,.028],2,20);
  cord(g,stone,[[side*.08,3.89,.90],[side*.25,3.99,.87],[side*.44,3.92,.80]],.036,12);
  stoneForm(g,stone,[side*.37,3.38,.79],[.29,.22,.24],5,26).rotation.z=side*.25;
  cord(g,stone,[[side*.16,3.39,1.03],[side*.40,3.38,1.05],[side*.57,3.53,.90]],.066,14);
  for(let j=0;j<6;j++)cord(g,stone,[[side*(.30+j*.038),3.37,.995-j*.025],[side*(.34+j*.035),3.27,.94-j*.022]],.012,4);
  stoneForm(g,recess,[side*.15,3.48,1.116],[.075,.038,.022],1,12);
  // Leaf-like mane locks: short tapering ridges wrapped around the side and neck.
  for(let row=0;row<12;row++)for(let j=0;j<7;j++){
   const y=2.64+row*.106,angle=.34+j*.28;
   const x=side*(.70+.08*Math.sin(row*.28))*Math.sin(angle),z=.04+.64*Math.cos(angle);
   cord(g,stone,[[x,y,z],[x+side*.05,y+.04,z+.035],[x+side*.025,y+.09,z-.008]],.027,4);
  }
 }
 stoneForm(g,stone,[0,3.55,1.00],[.23,.14,.16],5,26);
 stoneForm(g,recess,[0,3.20,.90],[.40,.14,.06],2,22);
 cord(g,stone,[[-.40,3.22,.95],[0,3.07,1.02],[.40,3.22,.95]],.055,18);
 for(let t=0;t<10;t++)stoneForm(g,stone,[(t-4.5)*.068,3.25,1.00],[.026,.064,.035],t,8);
 stoneForm(g,stone,[variant?.06:-.02,3.07,1.02],[.095,variant?.21:.14,.055],6,18).rotation.z=variant?-.14:.08;
 // Diadem, rows of carved lobes and worn floral forehead marks.
 for(let row=0;row<2;row++){
  const points:P[]=[];for(let i=0;i<=24;i++){const t=-1.35+i/24*2.7;points.push([Math.sin(t)*.66,4.21+row*.08,.38+Math.cos(t)*.36]);}cord(g,stone,points,.048,28);
 }
 for(let i=0;i<15;i++){const t=-1.35+i/14*2.7;stoneForm(g,stone,[Math.sin(t)*.67,4.35+.035*Math.cos(t),.38+Math.cos(t)*.36],[.055,.105,.075],i,10);}
 ring(g,stone,[0,4.01,.93],.075,.023);
 // Chest collar and flank harness follow the form, rather than float in front.
 for(const side of [-1,1])cord(g,stone,[[side*.64,3.15,.55],[side*.73,2.72,.76],[side*.55,2.08,.87],[0,1.79,.81]],.026,24);
 for(let row=0;row<2;row++)cord(g,stone,[[-.73,2.05+row*.08,-.85],[-.81,2.09+row*.08,0],[0,1.80+row*.08,.90],[.81,2.09+row*.08,0],[.73,2.05+row*.08,-.85]],.024,30);
 cord(g,stone,[[.61,1.70,-1.14],[.72,2.12,-1.40],[.43,2.63,-1.35],[.14,2.57,-1.18]],.085,24);
 // Original photographs show different wear and expressions; avoid exact mirror copies.
 if(variant)g.children.filter(o=>o instanceof Mesh).forEach(o=>{o.position.y*=.98;});
 g.userData.status='Reference-based sculptural approximation; unseen surfaces inferred';return g;
}
