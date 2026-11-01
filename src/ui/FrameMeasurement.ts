import type { WebGLRenderer } from 'three';
export class FrameMeasurement {
 private samples:number[]=[];private previous=0;private start=0;private active=false;
 private calls=0;private triangles=0;
 constructor(private renderer:WebGLRenderer,private output:HTMLOutputElement){}
 begin(){this.samples=[];this.previous=0;this.start=performance.now();this.active=true;this.calls=0;this.triangles=0;this.output.value='Measuring real animation frames for 6 seconds…';}
 update(now:number){
   if(!this.active)return;
   if(this.previous)this.samples.push(now-this.previous);this.previous=now;
   this.calls=Math.max(this.calls,this.renderer.info.render.calls);this.triangles=Math.max(this.triangles,this.renderer.info.render.triangles);
   if(now-this.start<6000)return;this.active=false;
   const sorted=[...this.samples].sort((a,b)=>a-b),mean=this.samples.reduce((a,b)=>a+b,0)/this.samples.length;
   const gl=this.renderer.getContext(),extension=gl.getExtension('WEBGL_debug_renderer_info');
   this.output.value=JSON.stringify({date:new Date().toISOString(),sampleCount:sorted.length,durationMs:now-this.start,meanFrameMs:mean,p95FrameMs:sorted[Math.floor(sorted.length*.95)],fps:1000/mean,peakDrawCalls:this.calls,peakTriangles:this.triangles,geometries:this.renderer.info.memory.geometries,textures:this.renderer.info.memory.textures,canvas:[this.renderer.domElement.width,this.renderer.domElement.height],devicePixelRatio:this.renderer.getPixelRatio(),renderer:extension?gl.getParameter(extension.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),visibility:document.visibilityState,scope:'requestAnimationFrame intervals; not GPU timer-query duration'},null,2);
 }
}
