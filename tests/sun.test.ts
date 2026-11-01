import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Scene, Vector3, type WebGLRenderer } from 'three';
import SunCalc from 'suncalc';
import { solarPosition, SunSystem } from '../src/scene/SunSystem.ts';

test('SunCalc published upstream validation fixture remains valid', () => {
  const p = SunCalc.getPosition(new Date('2013-03-05T00:00:00Z'), 50.5, 30.5);
  assert.ok(Math.abs(p.azimuth - (-2.5003175907168385)) < 1e-12);
  assert.ok(Math.abs(p.altitude - (-0.7000406838781611)) < 1e-12);
});
test('IST date conversion, cardinal mapping and finite unit vectors at five required times', () => {
  for (const hour of [6, 9, 12, 15, 18]) {
    const p = solarPosition(hour * 60);
    assert.equal(p.date.toISOString(), `2026-10-22T${String(hour - 6).padStart(2, '0')}:30:00.000Z`);
    assert.ok(Math.abs(p.direction.length() - 1) < 1e-12);
    assert.ok(p.azimuth >= 0 && p.azimuth < 360);
    console.log(`${hour}:00 IST: az=${p.azimuth.toFixed(3)}°, el=${p.elevation.toFixed(3)}°`);
  }
  assert.ok(solarPosition(540).direction.x > 0, 'morning sun east');
  assert.ok(solarPosition(900).direction.x < 0, 'afternoon sun west');
  assert.ok(solarPosition(720).direction.z > 0, 'October noon sun south');
  assert.ok(solarPosition(1080).elevation < 0, '6 PM below horizon');
  assert.throws(() => solarPosition(NaN), RangeError);
  assert.throws(() => solarPosition(359), RangeError);
});
test('lighting updates target-relative position, shadow invalidation and below-horizon state', () => {
  // Renderer stub tests state only: this does not validate GPU rendering.
  const renderer = { shadowMap: { needsUpdate: false } } as WebGLRenderer;
  const system = new SunSystem(new Scene(), renderer);
  system.setTime(540);
  const morning = system.light.position.clone();
  assert.ok(system.light.castShadow);
  assert.ok(renderer.shadowMap.needsUpdate);
  assert.ok(system.light.shadow.needsUpdate);
  assert.ok(new Vector3().subVectors(morning, system.light.target.position).normalize().distanceTo(solarPosition(540).direction) < 1e-12);
  system.setTime(900);
  assert.ok(morning.distanceTo(system.light.position) > 100);
  system.setShadows(false); assert.equal(system.light.castShadow, false);
  system.setTime(720); assert.equal(system.light.castShadow, false);
  system.setShadows(true); assert.equal(system.light.castShadow, true);
  system.setTime(1080); assert.equal(system.light.castShadow, false); assert.equal(system.light.intensity, 0);
});
