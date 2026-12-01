import { Camera, Vector3 } from 'three';

export const heritageStops = [
  {title:'Eastern guardians',p:[69,4,3],text:'Lion-over-elephant studies flank the Natamandira eastern stair. Rounded forms and spline contours build the paws, mane and harness. Reference: supplied eastern stair photographs.'},
  {title:'Natamandira',p:[52,8,0],text:'A detached, roofless dance hall with sixteen piers, including four central piers. The nominal first-platform side is 22.5552 m. Sources: Ganguly p466 and TheKonark.in Natamandapa.'},
  {title:'Carved terraces',p:[57,2,11.5],text:'Three registers of niches, dancers and shrine frames are shallow modelled reliefs. Geometry creates depth and cast shadows; these are reference studies, not scanned carvings.'},
  {title:'Eastern approach',p:[24,3,0],text:'The Jagamohana stairs rise to the 5.0292 m platform datum. Seventeen model steps are derived from the selected platform height and rise target.'},
  {title:'Chariot wheels',p:[12.9,2,19],text:'The selected wheel diameter is 2.9464 m, from Ganguly p447. Eight model instances attach to the plinth using surface raycasts; sixteen spokes alternate broad and narrow forms.'},
  {title:'Pidha roof',p:[0,25,0],text:'Three roof groups contain 6 + 6 + 5 courses separated by kanti sections. Swept polygons use unequal heights and setbacks. Reference: Ganguly p459 and Mitra roof photographs.'},
  {title:'Sanctuary remains',p:[-33,10,0],text:'The western sanctuary is shown as surviving wall massing on a shared platform. No lost tower is restored. References: Mitra p18 and p56; plan dimensions are model-fitted.'},
  {title:'Southern horses',p:[8,4,29],text:'Two sculptural studies represent the southern horse setting described by Mitra pp26–27 and p63. The western rider has no reconstructed head. Forms and placement are model-fitted.'},
  {title:'Sun and orientation',p:[-10,2,-31],text:'East is +X and north is −Z. SunCalc supplies solar direction for 22 October 2026 at Konark; the 6 AM–6 PM IST slider updates sunlight and shadows.'},
];
export class HeritageHotspots {
  private buttons:HTMLButtonElement[]=[];
  private enabled=true;
  constructor(private layer:HTMLElement,private panel:HTMLElement){
    const select=document.querySelector<HTMLSelectElement>('#heritage-select')!;
    heritageStops.forEach((stop,i)=>{
      const button=document.createElement('button');button.className='hotspot';button.textContent=String(i+1);button.title=stop.title;button.setAttribute('aria-label',stop.title);button.onclick=()=>this.show(i);layer.append(button);this.buttons.push(button);
      const option=new Option(`${i+1}. ${stop.title}`,String(i));select.add(option);
    });select.onchange=()=>{if(select.value!=='')this.show(Number(select.value));};
    document.querySelector('#hotspot-close')!.addEventListener('click',()=>panel.hidden=true);
  }
  show(index:number){const stop=heritageStops[index];this.panel.hidden=false;this.panel.querySelector('h2')!.textContent=stop.title;this.panel.querySelector('p')!.textContent=stop.text;}
  setVisible(value:boolean){this.enabled=value;this.layer.hidden=!value;}
  update(camera:Camera){
    if(!this.enabled)return;camera.updateMatrixWorld();
    heritageStops.forEach((stop,i)=>{
      const p=new Vector3(...stop.p).project(camera),button=this.buttons[i];
      button.hidden=p.z< -1||p.z>1||Math.abs(p.x)>.95||Math.abs(p.y)>.92;
      button.style.transform=`translate(${(p.x+1)*innerWidth/2}px,${(1-p.y)*innerHeight/2}px)`;
    });
  }
}
