import { Box3, Group, Raycaster, Vector3 } from 'three';
import { createStoneMaterial } from '../materials/StoneMaterial';
import { dimension as d } from '../survey/ReconstructionParameters';
import { createPlinth,plinthHeight } from './Plinth';
import { createWalls } from './WallBay';
import { createDoorway } from './Doorway';
import { createRoof } from './JagamohanaRoof';
import { createStaircase } from './Staircase';
import { createChariotWheel } from './ChariotWheel';
import wheelLayout from '../../data/wheel-layout.json';
import { createInterpretiveInterior } from './InterpretiveInterior';
import { createSanctuary,createLandscape } from './SiteContext';
import { createNatamandira } from './Natamandira';
import { createHorseStudies } from './HorseStudies';
export function createTemple(interpretive=false){
 const architecture=new Group();architecture.name='Stage 2 surviving jagamohana study';
 const stone=createStoneMaterial(),dark=createStoneMaterial(0x655b4a),chlorite=createStoneMaterial(0x716f5c);
 const plinth=createPlinth(stone);
 architecture.add(plinth,createWalls(plinthHeight(),stone,dark,interpretive),createDoorway(plinthHeight(),chlorite,dark,'east',interpretive),createRoof(plinthHeight()+d('wall.height'),stone));
 if(interpretive)architecture.add(createInterpretiveInterior(plinthHeight(),stone));
 architecture.add(createDoorway(plinthHeight(),chlorite,dark,'north',interpretive),createDoorway(plinthHeight(),chlorite,dark,'south',interpretive));
 for(const side of ['east','north','south'] as const)architecture.add(createStaircase(plinthHeight(),side,stone));
 const wheel=new Group();wheel.name='Provisional repeated wheel arrangement';
 const prototype=createChariotWheel(stone),ray=new Raycaster();plinth.updateWorldMatrix(true,true);
 // Layout fit: two separated wheel bays either side of each lateral approach.
 // Fractions of the known provisional platform width avoid an independent false survey dimension.
 for(const sign of [-1,1])for(const fraction of wheelLayout.halfWidthFractions) {
  const x=d('plinth.halfWidth')*fraction,y=d('wheel.diameter')/2+d('plinth.basement');
  let attachment=-Infinity;
  for(let sample=0;sample<32;sample++){
   const angle=sample*Math.PI/16,radius=d('wheel.diameter')/2;
   ray.set(new Vector3(x+radius*Math.cos(angle),y+radius*Math.sin(angle),sign*40),new Vector3(0,0,-sign));
   const hit=ray.intersectObject(plinth,true)[0];if(!hit)throw Error('Wheel attachment missed plinth');
   attachment=Math.max(attachment,hit.point.z*sign);
  }
  const instance=prototype.clone(true);instance.rotation.y=sign<0?Math.PI:0;
  instance.position.set(x,y,sign*(attachment+d('wheel.depth')/2-wheelLayout.embeddingMeters));
  instance.userData.placementStatus='User-requested repeated arrangement; photo-fit topology only, no surviving identity';
  wheel.add(instance);
 }architecture.add(wheel);
 architecture.add(createSanctuary(plinthHeight(),stone));
 architecture.add(createNatamandira());
 architecture.add(createHorseStudies());
 const bounds=new Box3().setFromObject(architecture);
 const scene=new Group();scene.add(architecture,createLandscape(dark));
 return {scene,architecture,bounds,wheel};
}
