import type { WebGLRenderer } from 'three';
export class PerformanceHUD {
  private start = performance.now();
  private frames = 0;
  private calls = 0;
  private triangles = 0;
  constructor(private readonly renderer: WebGLRenderer, private readonly element: HTMLOutputElement) {}
  update(now: number): void {
    this.frames++;
    this.calls = Math.max(this.calls, this.renderer.info.render.calls);
    this.triangles = Math.max(this.triangles, this.renderer.info.render.triangles);
    if (now - this.start >= 1000) {
      const fps = this.frames * 1000 / (now - this.start);
      this.element.value = `${fps.toFixed(1)} FPS\n${this.calls} peak calls/frame\n${this.triangles.toLocaleString()} peak triangles/frame\nWebGL 2 · PCF soft · 2048²`;
      this.start = now; this.frames = 0; this.calls = 0; this.triangles = 0;
    }
  }
}
