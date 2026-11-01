import { Box3, Mesh, Object3D, Ray, Vector3 } from 'three';
type Triangle={a:Vector3;b:Vector3;c:Vector3;centre:Vector3};
type Node={box:Box3;left?:Node;right?:Node;triangles?:Triangle[]};
/** Static world-space BVH: exact rendered triangles, no invented collision footprint. */
export class CollisionIndex {
 private root:Node;
 private ray=new Ray();private hit=new Vector3();private boxHit=new Vector3();
 constructor(surfaces:Object3D[]){
  const triangles:Triangle[]=[];
  for(const surface of surfaces){surface.updateWorldMatrix(true,true);surface.traverse(object=>{
   if(!(object instanceof Mesh))return;
   const geometry=object.geometry,position=geometry.getAttribute('position'),index=geometry.index;
   const count=index?index.count:position.count;
   for(let i=0;i<count;i+=3){
    const point=(offset:number)=>new Vector3().fromBufferAttribute(position,index?index.getX(offset):offset).applyMatrix4(object.matrixWorld);
    const a=point(i),b=point(i+1),c=point(i+2);
    triangles.push({a,b,c,centre:a.clone().add(b).add(c).multiplyScalar(1/3)});
   }
  });}
  const build=(items:Triangle[]):Node=>{
   const box=new Box3();for(const t of items){box.expandByPoint(t.a);box.expandByPoint(t.b);box.expandByPoint(t.c);}
   if(items.length<=12)return {box,triangles:items};
   const size=box.getSize(new Vector3()),axis=size.x>=size.y&&size.x>=size.z?'x':size.y>=size.z?'y':'z';
   items.sort((a,b)=>a.centre[axis]-b.centre[axis]);const mid=Math.floor(items.length/2);
   return {box,left:build(items.slice(0,mid)),right:build(items.slice(mid))};
  };
  this.root=build(triangles);
 }
 distance(origin:Vector3,direction:Vector3,far:number):number{
  this.ray.set(origin,direction);let nearest=far,found=false;
  const visit=(node:Node)=>{
   if(!this.ray.intersectBox(node.box,this.boxHit))return;
   if(!node.box.containsPoint(origin)&&origin.distanceToSquared(this.boxHit)>nearest*nearest)return;
   if(node.triangles){for(const t of node.triangles){
    if(this.ray.intersectTriangle(t.a,t.b,t.c,true,this.hit)){
     const distance=origin.distanceTo(this.hit);if(distance<=nearest){nearest=distance;found=true;}
    }
   }}else{visit(node.left!);visit(node.right!);}
  };visit(this.root);return found?nearest:Infinity;
 }
}
