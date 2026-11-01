import { Box3Helper, Color, Scene, Vector3 } from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createRenderer } from './Renderer';
import { SunSystem } from '../scene/SunSystem';
import { createLightingTestScene } from '../scene/LightingTestScene';
import { PerformanceHUD } from '../ui/PerformanceHUD';
import { createTemple } from '../scene/TempleBuilder';
import { ViewPresets, type ViewName } from '../ui/ViewPresets';
import { FrameMeasurement } from '../ui/FrameMeasurement';
import { FirstPersonController } from '../navigation/FirstPersonController';
import { CollisionSystem } from '../navigation/CollisionSystem';

export class Application {
  readonly renderer = createRenderer();
  readonly scene = new Scene();
  readonly views = new ViewPresets();
  get camera() { return this.views.active; }
  readonly sun = new SunSystem(this.scene, this.renderer);
  constructor() {
    document.querySelector('#viewport')!.append(this.renderer.domElement);
    let controls: OrbitControls;
    let walker: FirstPersonController | undefined;
    const switchView = (name: ViewName) => {
      walker?.exit();
      this.views.perspective.fov=48;this.views.perspective.updateProjectionMatrix();
      controls?.dispose(); this.views.select(name);
      controls = new OrbitControls(this.camera, this.renderer.domElement);
      controls.target.copy(this.views.target); controls.enableDamping = true;
      controls.enableRotate = ['perspective','nata','nata-east','guardian'].includes(name);
      controls.maxPolarAngle = controls.enableRotate ? Math.PI * 0.499 : Math.PI; controls.minDistance = name==='guardian'?2:12; controls.maxDistance = 180;
      controls.update();
      document.querySelector<HTMLSelectElement>('#view')!.value=name;
      document.querySelector<HTMLOutputElement>('#view-label')!.value = `${name} / ${controls.enableRotate?'perspective':'orthographic'}`;
    };
    switchView('nata');
    document.querySelector<HTMLSelectElement>('#view')!.addEventListener('change', e => switchView((e.target as HTMLSelectElement).value as ViewName));
    const fixture = new URLSearchParams(location.search).get('scene') === 'lighting-fixture';
    const interpretive = new URLSearchParams(location.search).get('interior') !== 'sealed';
    const temple = fixture ? null : createTemple(interpretive);
    const mode = document.querySelector<HTMLInputElement>('#interpretive-interior')!;
    mode.checked=interpretive;
    document.querySelector<HTMLElement>('#interior-notice')!.hidden=!interpretive;
    mode.addEventListener('change',()=>{const url=new URL(location.href);url.searchParams.set('interior',mode.checked?'interpretive':'sealed');location.href=url.href;});
    this.scene.add(temple ? temple.scene : createLightingTestScene());
    if (temple) walker = new FirstPersonController(this.views.perspective, this.renderer.domElement,
      new CollisionSystem([temple.scene]), document.querySelector<HTMLElement>('#navigation-status')!);
    document.querySelector<HTMLButtonElement>('#walk')!.disabled = !temple;
    document.querySelector('#walk')!.addEventListener('click', () => {
      if (!walker) return;
      if (!walker.active) { switchView('perspective'); controls.enabled = false; walker.setStart(30); }
      document.querySelector<HTMLSelectElement>('#view')!.value = 'perspective';
      document.querySelector<HTMLOutputElement>('#view-label')!.value = interpretive ? 'First person · interpretive interior' : 'First person · exterior';
      this.views.perspective.fov=65;this.views.perspective.updateProjectionMatrix();
      walker.enter(); (document.activeElement as HTMLElement)?.blur();
    });
    document.querySelector('#walk-nata')!.addEventListener('click',()=>{
      if(!walker)return;
      switchView('perspective');controls.enabled=false;walker.setStart(74);
      this.views.perspective.fov=65;this.views.perspective.updateProjectionMatrix();
      walker.enter();(document.activeElement as HTMLElement)?.blur();
      document.querySelector<HTMLOutputElement>('#view-label')!.value='Natamandira eastern stair · first person';
    });
    document.querySelector('#orbit')!.addEventListener('click', () => {
      switchView('perspective');
      document.querySelector<HTMLElement>('#navigation-status')!.textContent = 'Orbit: drag to rotate · scroll to zoom';
    });
    document.querySelector('#reset-position')!.addEventListener('click', () => {
      if (walker?.active) walker.reset(); else switchView('perspective');
    });
    if (temple) {
      const centre = temple.bounds.getCenter(new Vector3()), size = temple.bounds.getSize(new Vector3());
      this.sun.light.target.position.set(centre.x, Math.min(18, centre.y), centre.z);
      const extent = Math.max(size.x, size.y, size.z) * .8 + 12;
      Object.assign(this.sun.light.shadow.camera, {left:-extent,right:extent,top:extent,bottom:-extent,near:1,far:300});
      this.sun.light.shadow.camera.updateProjectionMatrix();
      this.sun.light.shadow.mapSize.set(4096,4096);
      this.sun.light.shadow.normalBias=.06;
      this.sun.path.position.copy(this.sun.light.target.position).sub(new Vector3(0,8,0));
      const debug = new Box3Helper(temple.bounds, new Color(0xdcb568)); debug.visible=false; this.scene.add(debug);
      document.querySelector<HTMLInputElement>('#debug-bounds')!.addEventListener('change', e => {
        debug.visible=(e.target as HTMLInputElement).checked;
        document.querySelector<HTMLElement>('#provisional-note')!.hidden=!debug.visible;
      });
      document.querySelector<HTMLInputElement>('#reference-wheel')!.addEventListener('change', e => {temple.wheel.visible=(e.target as HTMLInputElement).checked;this.sun.invalidateShadows();});
    }
    this.sun.bindUI();
    const resize = () => {
      this.renderer.setSize(innerWidth, innerHeight);
      this.views.resize(innerWidth, innerHeight);
    };
    addEventListener('resize', resize); resize();
    const hud = new PerformanceHUD(this.renderer, document.querySelector<HTMLOutputElement>('#performance')!);
    const measurement = new FrameMeasurement(this.renderer, document.querySelector<HTMLOutputElement>('#measurement')!);
    document.querySelector('#measure')!.addEventListener('click', () => measurement.begin());
    let sweepStart: number | null = null;
    document.querySelector('#measure-sun')!.addEventListener('click', () => {measurement.begin();sweepStart=performance.now();});
    this.renderer.domElement.addEventListener('webglcontextlost', e => {
      e.preventDefault(); this.renderer.setAnimationLoop(null);
      const status = document.querySelector<HTMLElement>('#status')!;
      status.hidden = false; status.textContent = 'WebGL context lost. Reload to restore the scene.';
    });
    document.querySelector('#capture')!.addEventListener('click', () => {
      this.renderer.render(this.scene, this.camera);
      this.renderer.domElement.toBlob(blob => {
        if (!blob) return;
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
        a.download = `konark-stage2-${this.views.name}-${this.sun.minutes}-IST.png`; a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      });
    });
    let previousFrame = performance.now();
    this.renderer.setAnimationLoop(now => {
      const dt = (now - previousFrame) / 1000; previousFrame = now;
      if (sweepStart !== null) {
        const fraction=Math.min(1,(now-sweepStart)/6000); this.sun.setTime(360+fraction*720);
        if(fraction===1){sweepStart=null;this.sun.setTime(Number(document.querySelector<HTMLInputElement>('#time')!.value));}
      }
      if (walker?.active) walker.update(dt); else controls.update();
      this.renderer.render(this.scene, this.camera); hud.update(now); measurement.update(now);
      document.querySelector<HTMLElement>('#status')!.hidden = true;
    });
  }
}
