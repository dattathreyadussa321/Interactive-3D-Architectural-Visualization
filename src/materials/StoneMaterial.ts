import { MeshStandardMaterial } from 'three';
/** Neutral rough stone study. Analytic colour grain is not a photographed texture or carving. */
export function createStoneMaterial(color=0xa58b6b):MeshStandardMaterial {
  const material=new MeshStandardMaterial({color,roughness:.94,metalness:0});
  material.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vStonePosition;').replace('#include <begin_vertex>','#include <begin_vertex>\nvStonePosition = position;');
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
      varying vec3 vStonePosition;
      float stoneNoise(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}`)
      .replace('#include <color_fragment>',`#include <color_fragment>
      float grain=stoneNoise(floor(vStonePosition*65.0));
      float blocks=stoneNoise(floor(vStonePosition*vec3(0.65,2.8,0.65)));
      diffuseColor.rgb *= .91 + .10*grain + .08*blocks;`);
  };
  material.customProgramCacheKey=()=> 'konark-neutral-stone-v1';return material;
}
