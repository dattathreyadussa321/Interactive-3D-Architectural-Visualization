import { BufferGeometry, Float32BufferAttribute, ShapeUtils, Vector2, Mesh, Group, Material } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { dimension as d } from '../survey/ReconstructionParameters';

/** Five rathas on each face; metre-valued boundaries come from the provisional layer. */
export function panchaRatha(half=d('wall.halfCore'), pocketLevel:number|null=null): Vector2[] {
  const scale=half/d('wall.halfCore');
  const core=d('wall.halfCore'), a=d('wall.anurathaInner'), b=d('wall.anurathaOuter'), c=d('wall.cornerInner'), r=d('wall.rahaHalfWidth');
  const ranges=[[-core,-c,d('wall.kanikaProjection')],[-c,-b,0],[-b,-a,d('wall.anurathaProjection')],[-a,-r,0],[-r,r,d('wall.rahaProjection')],[r,a,0],[a,b,d('wall.anurathaProjection')],[b,c,0],[c,core,d('wall.kanikaProjection')]];
  const points:Vector2[]=[];
  for(let face=0;face<4;face++){
    const angle=face*Math.PI/2;
    const point=(t:number,offset:number)=>{
      const x=(core+offset)*scale,z=t*scale;
      points.push(new Vector2(x*Math.cos(angle)-z*Math.sin(angle),x*Math.sin(angle)+z*Math.cos(angle)));
    };
    for(const [lo,hi,offset] of ranges){
      point(lo,offset);
      const door=face===0?'door':face===1?'door.south':face===3?'door.north':null;
      const widthKey=face===0?'door.width':`${door}Width`,heightKey=face===0?'door.height':`${door}Height`;
      if(door!==null && pocketLevel!==null && pocketLevel<d(heightKey) && lo===-r){
        const w=d(widthKey)/2;
        point(-w,offset);point(-w,offset-d('door.depth'));point(w,offset-d('door.depth'));point(w,offset);
      }
      point(hi,offset);
    }
  }
  return points;
}
/** Solid sweep of a horizontal polygon through independently supplied vertical profile rings. */
export function profileSweep(outline:Vector2[],rings:{y:number;scale:number}[],bareRaha=false,hole:Vector2[]=[]):BufferGeometry {
  const positions:number[]=[],indices:number[]=[];const all=[...outline,...hole],n=all.length;
  for(const ring of rings)for(const p of all){
    // Mitra p48: stripped central raha veneer. Keep these surfaces plain rather than wrapping invented ornament over them.
    const limit=d('wall.rahaHalfWidth'),radial=d('wall.halfCore')+d('wall.rahaProjection')-d('door.depth');
    const stripped=bareRaha&&((p.x>=radial&&Math.abs(p.y)<=limit)||(Math.abs(p.y)>=radial&&Math.abs(p.x)<=limit));
    const scale=stripped||hole.includes(p)?1:ring.scale;positions.push(p.x*scale,ring.y,p.y*scale);
  }
  for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++){
    const next=i<outline.length?(i+1)%outline.length:outline.length+(i-outline.length+1)%hole.length;
    const a=j*n+i,b=j*n+next,c=(j+1)*n+i,e=(j+1)*n+next;
    indices.push(a,c,b,b,c,e);
  }
  const triangles=ShapeUtils.triangulateShape(outline,hole.length?[hole]:[]);
  for(const [a,b,c] of triangles){indices.push(a,b,c);const k=(rings.length-1)*n;indices.push(k+c,k+b,k+a);}
  const geometry=new BufferGeometry();geometry.setAttribute('position',new Float32BufferAttribute(positions,3));geometry.setIndex(indices);geometry.computeVertexNormals();
  // Non-indexed flat edges keep mouldings crisp and avoid averaging across right-angle projections.
  const flat=geometry.toNonIndexed();flat.computeVertexNormals();geometry.dispose();return flat;
}
export function solid(group:Group,geometry:BufferGeometry,material:Material,name:string){
  const mesh=new Mesh(geometry,material);mesh.name=name;mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);return mesh;
}
/** Merge only inside a named architectural section, preserving spatial culling and debug ownership. */
export function batchSection(group:Group):Group {
  group.updateMatrixWorld(true);const batches=new Map<Material,BufferGeometry[]>();
  group.traverse(o=>{if(o instanceof Mesh && !Array.isArray(o.material)){
    let g=o.geometry.clone();if(g.index){const flat=g.toNonIndexed();g.dispose();g=flat;}
    g.deleteAttribute('uv');g.applyMatrix4(o.matrixWorld);const items=batches.get(o.material)??[];items.push(g);batches.set(o.material,items);
  }});
  const result=new Group();result.name=group.name;result.userData={...group.userData};
  for(const [mat,geometries] of batches){const merged=mergeGeometries(geometries,false);if(!merged)throw Error('Incompatible architecture batch');solid(result,merged,mat,group.name);geometries.forEach(g=>g.dispose());}
  const disposed=new Set<BufferGeometry>();group.traverse(o=>{if(o instanceof Mesh&&!disposed.has(o.geometry)){o.geometry.dispose();disposed.add(o.geometry);}});
  return result;
}
