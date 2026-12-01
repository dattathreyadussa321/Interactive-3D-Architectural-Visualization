import { BufferGeometry, Float32BufferAttribute, Mesh, Object3D, Vector3, Camera } from 'three';

/** Vertex clustering retains every occupied surface region, not a subset of triangles. */
export function clusterGeometry(source: BufferGeometry, divisions: number): BufferGeometry {
  source.computeBoundingBox();
  const box = source.boundingBox!, size = box.getSize(new Vector3());
  const cell = Math.max(size.x, size.y, size.z) / divisions;
  if (!cell) return source.clone();
  const p = source.getAttribute('position'), bins = new Map<string, number>();
  const sums: number[][] = [], mapping: number[] = [];
  for (let i=0;i<p.count;i++) {
    const xyz=[p.getX(i),p.getY(i),p.getZ(i)];
    const key=xyz.map((v,a)=>Math.round((v-box.min.getComponent(a))/cell)).join(',');
    let id=bins.get(key);
    if(id===undefined){id=sums.length;bins.set(key,id);sums.push([0,0,0,0]);}
    xyz.forEach((v,a)=>sums[id!][a]+=v);sums[id][3]++;mapping.push(id);
  }
  const vertices=sums.flatMap(s=>s.slice(0,3).map(v=>v/s[3]));
  const indices:number[]=[], seen=new Set<string>();
  const count=source.index?.count??p.count;
  for(let i=0;i<count;i+=3){
    const ids=[0,1,2].map(k=>mapping[source.index?source.index.getX(i+k):i+k]);
    if(new Set(ids).size<3)continue;
    const key=[...ids].sort((a,b)=>a-b).join(',');if(seen.has(key))continue;seen.add(key);indices.push(...ids);
  }
  const result=new BufferGeometry();result.setAttribute('position',new Float32BufferAttribute(vertices,3));result.setIndex(indices);
  const flat=result.toNonIndexed();flat.computeVertexNormals();flat.computeBoundingSphere();result.dispose();return flat;
}

export class DetailLevels {
  enabled=true;
  private items:{mesh:Mesh;high:BufferGeometry;low:BufferGeometry;center:Vector3;level:number}[]=[];
  constructor(root:Object3D,detailOnly=false){
    root.updateWorldMatrix(true,true);
    const cache=new Map<BufferGeometry,BufferGeometry>();
    root.traverse(object=>{
      if(!(object instanceof Mesh)||object.geometry.getAttribute('position').count<3000)return;
      // Preserve thin structural roof courses and wall openings exactly.
      if(detailOnly&&!/Natamandira|guardian|wheel|horse/i.test(object.name))return;
      const high=object.geometry;
      let low=cache.get(high);if(!low){low=clusterGeometry(high,55);cache.set(high,low);}
      high.computeBoundingSphere();const center=high.boundingSphere!.center.clone().applyMatrix4(object.matrixWorld);
      this.items.push({mesh:object,high,low,center,level:0});
    });
  }
  update(camera:Camera):boolean {
    let changed=false;
    for(const item of this.items){
      const distance=camera.position.distanceTo(item.center);
      // Hysteresis prevents flicker around the transition distance.
      const level=this.enabled&&(distance>(item.level?48:58))?1:0;
      if(level!==item.level){item.level=level;item.mesh.geometry=level?item.low:item.high;changed=true;}
    }
    return changed;
  }
  get summary(){return {sections:this.items.length,simplified:this.items.filter(i=>i.level===1).length};}
}
