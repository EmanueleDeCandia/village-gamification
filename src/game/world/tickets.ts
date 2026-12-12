import * as THREE from 'three';
import { TAU } from './kit';
import { painting } from './textures';
import type { Ticket } from '../borghi';

export function stars() {
  return painting(128, (g, n) => {
    const r = n * 0.5;
    const bg = g.createRadialGradient(r, r, 0, r, r, r);
    bg.addColorStop(0, '#fff9da');
    bg.addColorStop(0.13, '#fff6ac');
    bg.addColorStop(0.4, '#ffe36270');
    bg.addColorStop(1, '#ffb30000');
    g.fillStyle = bg;
    g.fillRect(0, 0, n, n);
    g.beginPath();
    g.moveTo(r, 0);
    g.quadraticCurveTo(r, r, r * 2, r);
    g.quadraticCurveTo(r, r, r, r * 2);
    g.quadraticCurveTo(r, r, 0, r);
    g.quadraticCurveTo(r, r, r, 0);
    g.fillStyle = 'white';
    g.fill();
  });
}

function foil() {
  return painting(256, (g, n) => {
    const grad = g.createLinearGradient(0, 0, n, n);
    grad.addColorStop(0, '#ffbd16');
    grad.addColorStop(0.33, '#fff293');
    grad.addColorStop(0.59, '#ffcc1a');
    grad.addColorStop(1, '#ffa400');
    g.fillStyle = grad;
    g.fillRect(0, 0, n, n);
    g.strokeStyle = '#c36509';
    g.lineWidth = 7;
    g.beginPath();
    g.roundRect(11, 17, 234, 222, 13);
    g.stroke();
    g.setLineDash([13, 12]);
    g.lineWidth = 5;
    for (const x of [58, 198]) {
      g.beginPath();
      g.moveTo(x, 20);
      g.lineTo(x, 234);
      g.stroke();
    }
    g.fillStyle = '#b85507';
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i * TAU) / 10;
      g.lineTo(n / 2 + Math.sin(a) * (i % 2 ? 28 : 56), n / 2 - Math.cos(a) * (i % 2 ? 46 : 89));
    }
    g.closePath();
    g.fill();
    g.strokeStyle = '#fff7a5';
    g.setLineDash([]);
    g.lineWidth = 4;
    g.stroke();
  });
}

function die() {
  const s = new THREE.Shape();
  s.moveTo(-0.89, -0.61);
  s.lineTo(0.89, -0.61);
  s.quadraticCurveTo(1, -0.61, 1, -0.5);
  s.lineTo(1, -0.159);
  s.bezierCurveTo(0.781, -0.159, 0.781, 0.159, 1, 0.159);
  s.lineTo(1, 0.5);
  s.quadraticCurveTo(1, 0.61, 0.89, 0.61);
  s.lineTo(-0.89, 0.61);
  s.quadraticCurveTo(-1, 0.61, -1, 0.5);
  s.lineTo(-1, 0.159);
  s.bezierCurveTo(-0.781, 0.159, -0.781, -0.159, -1, -0.159);
  s.lineTo(-1, -0.5);
  s.quadraticCurveTo(-1, -0.61, -0.89, -0.61);
  const mesh = new THREE.ExtrudeGeometry(s, {
    depth: 0.085,
    bevelThickness: 0.026,
    bevelSize: 0.037,
    bevelSegments: 2,
    curveSegments: 5,
  });
  const p = mesh.getAttribute('position'),
    uv = mesh.getAttribute('uv');
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + 1) / 2, (p.getY(i) + 0.61) / 1.22);
  mesh.center();
  return mesh;
}

// Assets shared by all tickets throughout a flight. The hit plane is a little larger
// than the embossed face, so tickets remain tappable even when seen edge-on.
export function makeTickets(deck: Ticket[], root: THREE.Group) {
  const edge = new THREE.MeshPhongMaterial({ color: 0xdf7d0a, specular: 0xffd95d, shininess: 16 });
  const map = foil(),
    glint = stars(),
    geometry = die(),
    target = new THREE.PlaneGeometry(2.28, 1.76);
  const none = new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide });
  return deck.map((ticket, index) => {
    const base = new THREE.Group();
    root.add(base);
    base.visible = false;
    const material = new THREE.MeshPhongMaterial({
      map,
      emissiveMap: map,
      emissive: 0xffec88,
      emissiveIntensity: 0.2,
      shininess: 48,
      specular: 0xffe39b,
    });
    const body = new THREE.Mesh(geometry, [material, edge]);
    base.add(body);
    const hit = new THREE.Mesh(target, none);
    hit.userData.index = index;
    base.add(hit);
    const light = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glint,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    light.position.set(0.78, 0.44, 0.19);
    body.add(light);
    return { ticket, base, body, hit, light, material, age: 0, x: 0, z: 0, released: false, done: false };
  });
}
export type Flying = ReturnType<typeof makeTickets>[number];

export function shimmer(item: Flying, t: number) {
  const { kind } = item.ticket;
  const phase = t * 2.72 + item.hit.userData.index * 1.339;
  item.body.rotation.set(0.276 * Math.cos(phase * 1.57), 1.12 * Math.sin(phase), 0.434 * Math.cos(phase * 0.71));
  const shine = Math.pow(0.5 + 0.5 * Math.sin(phase * 2 + 0.56), 6);
  const power = kind === 'gold' ? 1.65 : kind === 'silver' ? 1.15 : 0.72;
  item.material.emissiveIntensity = 0.196 + power * shine * 0.455;
  item.light.scale.setScalar(power * (0.65 + shine * 1.33));
  item.light.material.opacity = Math.min(1, (0.14 + shine) * power);
}
