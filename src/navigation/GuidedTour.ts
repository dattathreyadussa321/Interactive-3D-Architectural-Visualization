import { CatmullRomCurve3, PerspectiveCamera, Vector3 } from 'three';

// Exterior overview route stays outside the architectural platforms; no sealed doorway crossing.
export const tourPoints=[new Vector3(84,8,0),new Vector3(82,9,25),new Vector3(48,10,32),new Vector3(15,10,37),new Vector3(-25,13,36),new Vector3(-60,14,25),new Vector3(-60,16,-30),new Vector3(-10,16,-35),new Vector3(45,13,-32),new Vector3(82,10,-25),new Vector3(84,8,0)];
export class GuidedTour {
  readonly path=new CatmullRomCurve3(tourPoints,false,'centripetal');
  active=false;paused=false;progress=0;duration=75;
  start(){this.active=true;this.paused=false;this.progress=0;}
  stop(){this.active=false;this.paused=false;}
  update(dt:number,camera:PerspectiveCamera){
    if(!this.active||this.paused)return;
    this.progress=Math.min(1,this.progress+Math.min(dt,.1)/this.duration);
    camera.position.copy(this.path.getPointAt(this.progress));
    const x=camera.position.x;
    camera.lookAt(x>35?new Vector3(52,4,0):x< -20?new Vector3(-33,8,0):new Vector3(0,14,0));
    if(this.progress===1)this.stop();
  }
}
