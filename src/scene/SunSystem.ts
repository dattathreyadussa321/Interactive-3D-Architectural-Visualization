import SunCalc from 'suncalc';
import { BufferGeometry, Color, DirectionalLight, HemisphereLight, Line, LineBasicMaterial, MathUtils, Scene, Vector3, WebGLRenderer } from 'three';

// UNESCO N19 53 15 E86 5 40.992; a site coordinate, not a surveyed model origin.
export const KONARK = { latitude: 19.8875, longitude: 86.09472 };
export const REFERENCE_DATE = '2026-10-22';
export function solarPosition(minutesIST: number) {
  if (!Number.isFinite(minutesIST) || minutesIST < 360 || minutesIST > 1080) throw new RangeError('Time must be 360–1080 minutes IST');
  const date = new Date(Date.parse(`${REFERENCE_DATE}T00:00:00+05:30`) + minutesIST * 60_000);
  const p = SunCalc.getPosition(date, KONARK.latitude, KONARK.longitude);
  // SunCalc 1.9: radians, south=0, positive toward west. Convert to north-clockwise.
  const azimuth = (MathUtils.radToDeg(p.azimuth) + 180) % 360;
  const az = MathUtils.degToRad(azimuth);
  const direction = new Vector3(Math.sin(az) * Math.cos(p.altitude), Math.sin(p.altitude), -Math.cos(az) * Math.cos(p.altitude));
  return { date, azimuth, elevation: MathUtils.radToDeg(p.altitude), direction };
}

export class SunSystem {
  readonly light = new DirectionalLight(0xffffff, 3);
  readonly sky = new HemisphereLight(0xb7d2ec, 0x6a5946, 0.8);
  readonly path: Line;
  minutes = 720;
  shadowsEnabled = true;
  position = solarPosition(this.minutes);
  private readonly warm = new Color(0xffad61);
  private readonly noon = new Color(0xfff6e9);
  constructor(private readonly scene: Scene, private readonly renderer: WebGLRenderer) {
    this.light.target.position.set(0, 8, 0);
    this.light.shadow.mapSize.set(2048, 2048);
    // Fixed coverage avoids zoom-induced swimming. Final temple requires a coverage review.
    Object.assign(this.light.shadow.camera, { left: -65, right: 65, top: 65, bottom: -65, near: 1, far: 300 });
    this.light.shadow.camera.updateProjectionMatrix();
    this.light.shadow.bias = -0.00015;
    this.light.shadow.normalBias = 0.035;
    this.light.shadow.autoUpdate = false;
    scene.add(this.light, this.light.target, this.sky);
    const points: Vector3[] = [];
    for (let m = 360; m <= 1080; m += 5) {
      const p = solarPosition(m);
      if (p.elevation >= 0) points.push(p.direction.multiplyScalar(55).add(this.light.target.position));
    }
    this.path = new Line(new BufferGeometry().setFromPoints(points), new LineBasicMaterial({ color: 0xe7be7c }));
    this.path.visible = false;
    scene.add(this.path);
    this.setTime(this.minutes);
  }
  setTime(minutes: number): void {
    this.position = solarPosition(minutes);
    this.minutes = minutes;
    const elevation = this.position.elevation;
    this.light.position.copy(this.position.direction).multiplyScalar(150).add(this.light.target.position);
    this.light.target.updateMatrixWorld();
    // Approximate atmospheric attenuation; artistic exposure scale, not measured lux.
    const height = Math.max(0, this.position.direction.y);
    this.light.intensity = height > 0 ? 3.5 * Math.exp(-0.14 / Math.max(height, 0.001)) : 0;
    this.light.color.copy(this.warm).lerp(this.noon, MathUtils.smoothstep(elevation, 0, 40));
    const daylight = MathUtils.smoothstep(elevation, -8, 12);
    this.sky.intensity = MathUtils.lerp(0.08, 0.8, daylight);
    this.scene.background = new Color(0x172333).lerp(new Color(0x9baeb8), daylight);
    this.light.castShadow = this.shadowsEnabled && elevation > 0;
    this.invalidateShadows();
  }
  setShadows(enabled: boolean): void {
    this.shadowsEnabled = enabled;
    this.light.castShadow = enabled && this.position.elevation > 0;
    // Keep renderer shadow support enabled to avoid material recompilation on each toggle.
    this.invalidateShadows();
  }
  invalidateShadows(): void {
    this.light.shadow.needsUpdate = true;
    this.renderer.shadowMap.needsUpdate = true;
  }
  bindUI(): void {
    const slider = document.querySelector<HTMLInputElement>('#time')!;
    const label = document.querySelector<HTMLOutputElement>('#time-label')!;
    const readout = document.querySelector<HTMLElement>('#sun-position')!;
    const update = () => {
      this.setTime(Number(slider.value));
      label.value = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit' }).format(this.position.date);
      readout.textContent = `Azimuth ${this.position.azimuth.toFixed(1)}° · Elevation ${this.position.elevation.toFixed(1)}°${this.position.elevation <= 0 ? ' · Below horizon' : ''}`;
    };
    slider.addEventListener('input', update);
    document.querySelector<HTMLInputElement>('#shadows')!.addEventListener('change', e => this.setShadows((e.target as HTMLInputElement).checked));
    document.querySelector<HTMLInputElement>('#sun-path')!.addEventListener('change', e => { this.path.visible = (e.target as HTMLInputElement).checked; });
    update();
  }
}
