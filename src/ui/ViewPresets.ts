import { OrthographicCamera, PerspectiveCamera, Vector3 } from 'three';
export type ViewName='perspective'|'east'|'north'|'south'|'aerial'|'site'|'nata'|'nata-east'|'guardian'|'horse';
export class ViewPresets {
 readonly perspective=new PerspectiveCamera(48,1,.1,600);
 readonly orthographic=new OrthographicCamera(-40,40,30,-30,.1,600);
 active:PerspectiveCamera|OrthographicCamera=this.perspective;
 name:ViewName='perspective';readonly target=new Vector3(0,17,0);
 select(name:ViewName){
   this.name=name;this.active=['perspective','nata','nata-east','guardian','horse'].includes(name)?this.perspective:this.orthographic;
   this.active.up.set(0,1,0);this.target.set(0,17,0);
   const positions={perspective:[48,44,78],east:[105,17,0],north:[0,17,-105],south:[0,17,105],aerial:[-15,120,.001],site:[6,170,.001],nata:[83,23,33],'nata-east':[86,7.2,0],guardian:[75,4.1,7],horse:[15,5.3,37]};
   if(name==='perspective')this.target.set(-14,15,0);
   if(name==='nata')this.target.set(52,3.8,0);
   if(name==='nata-east')this.target.set(62,4.2,0);
   if(name==='guardian')this.target.set(69,2.3,3.04);
   if(name==='horse')this.target.set(8,2.6,29.5);
   if(name==='aerial'||name==='site'){this.target.set(name==='site'?6:-15,0,0);this.active.up.set(0,0,-1);}
   this.active.position.fromArray(positions[name]);this.active.lookAt(this.target);this.resize(innerWidth,innerHeight);return this.active;
 }
 resize(width:number,height:number){
   this.perspective.aspect=width/height;this.perspective.updateProjectionMatrix();
   const span=this.name==='site'?64:this.name==='aerial'?43:29;
   this.orthographic.left=-span*width/height;this.orthographic.right=span*width/height;this.orthographic.top=span;this.orthographic.bottom=-span;this.orthographic.updateProjectionMatrix();
 }
}
