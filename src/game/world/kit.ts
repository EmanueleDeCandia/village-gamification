import * as THREE from 'three';
import { seeded, spans, surfaceMap, type Surface } from './textures';

export type V = [number, number, number];
export type Tint = string | THREE.Color;
type Batch = { xyz: number[]; normal: number[]; tint: number[]; uv: number[]; index: number[] };
const up = new THREE.Vector3(0, 1, 0);
const length = (a: V, b: V) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const mix = (a: Tint, b: Tint, f: number) => new THREE.Color(a).lerp(new THREE.Color(b), f);
export const tone = (color: Tint, brightness: number) => new THREE.Color(color).multiplyScalar(brightness);
export const TAU = Math.PI * 2;

/** Static world compiler. Local transforms, indexed primitives and vertex colours are
 * baked into a single buffer per surface rather than one draw call per window. */
export class Kit {
  readonly random: () => number;
  readonly group = new THREE.Group();
  readonly roofs: THREE.Mesh[] = [];
  private readonly batches = new Map<Surface, Batch>();
  private readonly forms = new Map<string, THREE.BufferGeometry>();
  private readonly colors = new Map<string, THREE.Color>();
  private x = 0;
  private y = 0;
  private z = 0;
  private c = 1;
  private s = 0;
  private e1 = new THREE.Vector3();
  private e2 = new THREE.Vector3();
  private vertex = new THREE.Vector3();
  private normal = new THREE.Vector3();

  constructor(seed: number) {
    this.random = seeded(seed);
  }
  pick<T>(items: readonly T[]): T {
    return items[Math.floor(this.random() * items.length)];
  }
  private color(t: Tint) {
    if (typeof t !== 'string') return t;
    if (!this.colors.has(t)) this.colors.set(t, new THREE.Color(t));
    return this.colors.get(t)!;
  }
  private batch(surface: Surface) {
    if (!this.batches.has(surface))
      this.batches.set(surface, { xyz: [], normal: [], tint: [], uv: [], index: [] });
    return this.batches.get(surface)!;
  }
  at(x: number, y: number, z: number, yaw: number, work: () => void) {
    const px = this.x,
      py = this.y,
      pz = this.z,
      c = this.c,
      s = this.s;
    this.x += x * c + z * s;
    this.y += y;
    this.z += z * c - x * s;
    this.c = c * Math.cos(yaw) - s * Math.sin(yaw);
    this.s = s * Math.cos(yaw) + c * Math.sin(yaw);
    work();
    this.x = px;
    this.y = py;
    this.z = pz;
    this.c = c;
    this.s = s;
  }
  private face(p: V[], color: Tint, surface: Surface, shade?: number[], worldUV = false) {
    const b = this.batch(surface),
      index = b.xyz.length / 3;
    const col = this.color(color);
    const [u, v] = spans[surface];
    const w = u ? length(p[0], p[1]) / u : 1,
      h = v ? length(p[0], p[p.length - 1]) / v : 1;
    const normal = this.e1
      .fromArray(p[1])
      .sub(this.vertex.fromArray(p[0]))
      .cross(this.e2.fromArray(p[2]).sub(this.vertex))
      .normalize();
    for (let i = 0; i < p.length; i++) {
      const [x, y, z] = p[i];
      b.xyz.push(this.x + this.c * x + this.s * z, this.y + y, this.z + this.c * z - this.s * x);
      b.normal.push(this.c * normal.x + this.s * normal.z, normal.y, this.c * normal.z - this.s * normal.x);
      const k = shade?.[i] ?? 1;
      b.tint.push(col.r * k, col.g * k, col.b * k);
      if (worldUV) b.uv.push(x / u, z / v);
      else b.uv.push(i === 2 && p.length === 3 ? w * 0.5 : i === 1 || i === 2 ? w : 0, i < 2 ? 0 : h);
    }
    b.index.push(index, index + 1, index + 2);
    if (p.length === 4) b.index.push(index, index + 2, index + 3);
  }
  quad(a: V, b: V, c: V, d: V, color: Tint, surface: Surface = 'plain', shade?: number[], worldUV = false) {
    this.face([a, b, c, d], color, surface, shade, worldUV);
  }
  tri(a: V, b: V, c: V, color: Tint, surface: Surface = 'plain', shade?: number[]) {
    this.face([a, b, c], color, surface, shade);
  }
  front(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    color: Tint,
    surface: Surface = 'plain',
    shade?: number[],
  ) {
    const l = x - w / 2,
      r = x + w / 2,
      d = y - h / 2,
      t = y + h / 2;
    this.quad([l, d, z], [r, d, z], [r, t, z], [l, t, z], color, surface, shade);
  }
  box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: Tint,
    surface: Surface = 'plain',
    bottom = 1,
  ) {
    const l = x - w / 2,
      r = x + w / 2,
      a = z - d / 2,
      b = z + d / 2,
      t = y + h / 2,
      f = y - h / 2;
    const shade = bottom === 1 ? undefined : [bottom, bottom, 1, 1];
    this.quad([l, f, b], [r, f, b], [r, t, b], [l, t, b], color, surface, shade);
    this.quad([r, f, a], [l, f, a], [l, t, a], [r, t, a], color, surface, shade);
    this.quad([r, f, b], [r, f, a], [r, t, a], [r, t, b], color, surface, shade);
    this.quad([l, f, a], [l, f, b], [l, t, b], [l, t, a], color, surface, shade);
    this.quad([l, t, b], [r, t, b], [r, t, a], [l, t, a], color, surface);
    this.quad([l, f, a], [r, f, a], [r, f, b], [l, f, b], color, surface);
  }
  private form(
    key: string,
    build: () => THREE.BufferGeometry,
    x: number,
    y: number,
    z: number,
    sx: number,
    sy: number,
    sz: number,
    tint: Tint,
    q?: THREE.Quaternion,
    fade = 0,
  ) {
    if (!this.forms.has(key)) this.forms.set(key, build());
    const geo = this.forms.get(key)!;
    const b = this.batch('plain'),
      first = b.xyz.length / 3;
    const p = geo.getAttribute('position'),
      n = geo.getAttribute('normal'),
      col = this.color(tint);
    for (let i = 0; i < p.count; i++) {
      const v = this.vertex.fromBufferAttribute(p, i);
      const k = 1 - fade * Math.max(0, 0.55 - v.y * 0.6);
      v.set(v.x * sx, v.y * sy, v.z * sz);
      const dir = this.normal.fromBufferAttribute(n, i);
      dir.set(dir.x / sx, dir.y / sy, dir.z / sz).normalize();
      if (q) {
        v.applyQuaternion(q);
        dir.applyQuaternion(q);
      }
      b.xyz.push(
        this.x + this.c * (v.x + x) + this.s * (v.z + z),
        this.y + y + v.y,
        this.z + this.c * (v.z + z) - this.s * (v.x + x),
      );
      b.normal.push(this.c * dir.x + this.s * dir.z, dir.y, this.c * dir.z - this.s * dir.x);
      b.tint.push(col.r * k, col.g * k, col.b * k);
      b.uv.push(0, 0);
    }
    const index = geo.getIndex();
    if (index) for (let i = 0; i < index.count; i++) b.index.push(first + index.getX(i));
    else for (let i = 0; i < p.count; i++) b.index.push(first + i);
  }
  cylinder(x: number, y: number, z: number, r: number, h: number, color: Tint, top = r, sides = 10, fade = 0) {
    const ratio = Math.round((top / r) * 100) / 100;
    this.form(
      `c${sides}:${ratio}`,
      () => (ratio === 0 ? new THREE.ConeGeometry(1, 1, sides) : new THREE.CylinderGeometry(ratio, 1, 1, sides)),
      x,
      y,
      z,
      r,
      h,
      r,
      color,
      undefined,
      fade,
    );
  }
  rod(a: V, b: V, r: number, color: Tint, sides = 6) {
    const axis = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const h = axis.length();
    if (h === 0) return;
    const q = new THREE.Quaternion().setFromUnitVectors(up, axis.normalize());
    this.form(
      `c${sides}:1`,
      () => new THREE.CylinderGeometry(1, 1, 1, sides),
      (a[0] + b[0]) / 2,
      (a[1] + b[1]) / 2,
      (a[2] + b[2]) / 2,
      r,
      h,
      r,
      color,
      q,
    );
  }
  rock(x: number, y: number, z: number, w: number, h: number, d: number, color: Tint, detail = 0, fade = 0.42) {
    this.form(
      `i${detail}`,
      () => new THREE.IcosahedronGeometry(1, detail),
      x,
      y,
      z,
      w,
      h,
      d,
      color,
      undefined,
      fade,
    );
  }
  shadow(x: number, y: number, z: number, w: number, d: number) {
    this.quad([x - w, y, z + d], [x + w, y, z + d], [x + w, y, z - d], [x - w, y, z - d], '#ffffff', 'shade');
  }
  compile() {
    for (const [name, b] of this.batches) {
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(b.xyz, 3));
      geometry.setAttribute('normal', new THREE.Float32BufferAttribute(b.normal, 3));
      geometry.setAttribute('color', new THREE.Float32BufferAttribute(b.tint, 3));
      geometry.setAttribute('uv', new THREE.Float32BufferAttribute(b.uv, 2));
      geometry.setIndex(b.index);
      const map = surfaceMap(name);
      const common = { map, vertexColors: true, side: THREE.DoubleSide };
      const material =
        name === 'shade'
          ? new THREE.MeshBasicMaterial({ ...common, transparent: true, depthWrite: false })
          : new THREE.MeshLambertMaterial({
              ...common,
              alphaTest: name === 'rose' || name === 'clock' ? 0.5 : 0,
            });
      material.shadowSide = THREE.DoubleSide;
      const mesh = new THREE.Mesh(geometry, material);
      mesh.name = name;
      mesh.castShadow = !['grass', 'shade', 'clock', 'rose', 'pool'].includes(name);
      mesh.receiveShadow = name !== 'shade';
      if (name === 'coppi') this.roofs.push(mesh);
      this.group.add(mesh);
    }
    for (const shape of this.forms.values()) shape.dispose();
    this.batches.clear();
    this.forms.clear();
    this.colors.clear();
  }
}

export function disposeTree(group: THREE.Object3D) {
  const materials = new Set<THREE.Material>();
  const geometries = new Set<THREE.BufferGeometry>();
  group.traverse((child) => {
    if (child instanceof THREE.Mesh || child instanceof THREE.Sprite || child instanceof THREE.Line) {
      if (!(child instanceof THREE.Sprite)) geometries.add(child.geometry);
      for (const material of Array.isArray(child.material) ? child.material : [child.material])
        materials.add(material);
    }
  });
  for (const item of materials) {
    if ('map' in item && item.map instanceof THREE.Texture) item.map.dispose();
    item.dispose();
  }
  geometries.forEach((item) => item.dispose());
  group.removeFromParent();
}
