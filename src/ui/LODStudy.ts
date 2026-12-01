import { WebGLRenderer } from 'three';
export interface StudyRow {lod:boolean;frames:number;fps:number;meanMs:number;p95Ms:number;drawCalls:number;triangles:number}
export function summarize(lod:boolean,times:number[],calls:number[],triangles:number[]):StudyRow {
  const sorted=[...times].sort((a,b)=>a-b),mean=times.reduce((a,b)=>a+b,0)/times.length;
  return {lod,frames:times.length,fps:1000/mean,meanMs:mean,p95Ms:sorted[Math.min(sorted.length-1,Math.floor(sorted.length*.95))],drawCalls:Math.max(...calls),triangles:Math.max(...triangles)};
}
export class LODStudy {
  active=false;result:object|null=null;
  private start=0;private previous=0;private phase=0;private times:number[]=[];private calls:number[]=[];private triangles:number[]=[];private rows:StudyRow[]=[];
  constructor(private renderer:WebGLRenderer,private output:HTMLOutputElement,private setLOD:(on:boolean)=>void,private finish:()=>void){}
  begin(now:number){this.active=true;this.result=null;this.rows=[];this.phase=0;this.beginPhase(now);}
  private beginPhase(now:number){this.start=now;this.previous=0;this.times=[];this.calls=[];this.triangles=[];this.setLOD(this.phase===1);this.output.value=`Comparing LOD ${this.phase?'on':'off'}: warming up, then sampling 6 seconds…`;}
  cancel(){if(!this.active)return;this.active=false;this.output.value='Comparison cancelled: keep the tab visible and view unchanged.';this.finish();}
  update(now:number){
    if(!this.active)return;if(document.hidden){this.cancel();return;}
    if(now-this.start<1000)return;
    if(this.previous){this.times.push(now-this.previous);this.calls.push(this.renderer.info.render.calls);this.triangles.push(this.renderer.info.render.triangles);}this.previous=now;
    if(now-this.start<7000||!this.times.length)return;
    this.rows.push(summarize(this.phase===1,this.times,this.calls,this.triangles));
    if(this.phase===0){this.phase=1;this.beginPhase(now);return;}
    this.active=false;const gl=this.renderer.getContext();
    this.result={timestamp:new Date().toISOString(),view:'Fixed whole-site orthographic view',sun:'12:00 IST; 22 October 2026',canvas:[this.renderer.domElement.width,this.renderer.domElement.height],pixelRatio:this.renderer.getPixelRatio(),renderer:gl.getParameter(gl.RENDERER),scope:'Animation-frame intervals, not GPU timer queries. Fixed camera and lighting, 1s warmup + 6s sample per mode.',rows:this.rows};
    this.output.value=JSON.stringify(this.result,null,2);this.finish();
  }
  download(){if(!this.result)return;const url=URL.createObjectURL(new Blob([JSON.stringify(this.result,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='konark-demo2-lod-study.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
}
