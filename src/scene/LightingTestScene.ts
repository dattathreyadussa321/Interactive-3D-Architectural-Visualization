import { BoxGeometry, CylinderGeometry, Group, Mesh, MeshStandardMaterial, TorusGeometry } from 'three';

/** Engineering fixtures only. These are deliberately NOT a temple reconstruction. */
export function createLightingTestScene(): Group {
  const group = new Group();
  const stone = new MeshStandardMaterial({ color: 0x967655, roughness: 0.88, metalness: 0 });
  const box = (x: number, y: number, z: number, w: number, h: number, d: number) => {
    const mesh = new Mesh(new BoxGeometry(w, h, d), stone);
    mesh.position.set(x, y, z); mesh.castShadow = true; mesh.receiveShadow = true; group.add(mesh);
  };
  box(0, -0.25, 0, 220, 0.5, 220);
  box(0, 1, 0, 16, 2, 16);
  box(-3, 4, -2, 5, 4, 5);
  for (let i = 0; i < 10; i++) box(8 + (9 - i) * 0.4, (i + 1) * 0.1, 0, 0.4, (i + 1) * 0.2, 5);
  for (const z of [-5, 5]) {
    const column = new Mesh(new CylinderGeometry(0.55, 0.7, 6, 12), stone);
    column.position.set(4, 5, z); column.castShadow = true; column.receiveShadow = true; group.add(column);
  }
  const wheel = new Mesh(new TorusGeometry(1.3, 0.15, 12, 64), stone);
  wheel.position.set(0, 1.5, 8.2); wheel.castShadow = true; wheel.receiveShadow = true; group.add(wheel);
  for (let i = 0; i < 8; i++) {
    const spoke = new Mesh(new BoxGeometry(2.6, 0.1, 0.18), stone);
    spoke.position.copy(wheel.position); spoke.rotation.z = i * Math.PI / 8;
    spoke.castShadow = true; spoke.receiveShadow = true; group.add(spoke);
  }
  return group;
}
