import type { Town } from '../borghi';
import { Kit, mix, TAU, tone, type V } from './kit';

export const slope = (x: number, z: number) => Math.hypot(x / 17.65, z / 10.55);
export function ground(x: number, z: number) {
  const r = slope(x, z);
  const noise =
    Math.sin(x * 0.47 + z * 0.25) * 0.38 +
    Math.cos(z * 0.65 - x * 0.31) * 0.32 +
    Math.sin(x * 0.19 - z * 0.28) * 0.76;
  if (r < 0.55) return 1.42;
  if (r < 1) return 1.42 - (r - 0.55) * 4.08;
  return -0.416 - (r - 1) * 8.4 + Math.min(1, (r - 1) * 1.8) * noise;
}

// Occlusion discs follow the slope instead of cutting through it on steep rows.
function contact(k: Kit, x: number, z: number, r: number, rz = r) {
  const corner = (u: number, v: number): V => [u, ground(u, v) + 0.117, v];
  k.quad(
    corner(x - r, z + rz),
    corner(x + r, z + rz),
    corner(x + r, z - rz),
    corner(x - r, z - rz),
    '#8b9a80',
    'shade',
  );
}

export function cypress(k: Kit, x: number, y: number, z: number, h: number) {
  contact(k, x, z, h * 0.24);
  const leaf = k.pick(['#2c6438', '#305632', '#266038', '#315d2f', '#275537', '#37642e']);
  const w = h * (0.105 + k.random() * 0.035);
  k.cylinder(x, y + 0.17 * h, z, w * 0.21, 0.46 * h, '#64422c', w * 0.16, 6);
  k.cylinder(x, y + h * 0.35, z, w * 0.57, h * 0.35, tone(leaf, 0.78), w, 8, 0.5);
  k.cylinder(x, y + h * 0.64, z, w * 1.03, h * 0.51, leaf, w * 0.38, 8, 0.35);
  k.cylinder(x + w * 0.06, y + h * 0.86, z, w * 0.56, h * 0.31, tone(leaf, 1.13), 0, 7, 0.26);
  k.rock(x - w * 0.24, y + 0.48 * h, z + w * 0.12, w * 0.89, h * 0.23, w * 0.87, leaf, 0, 0.44);
}

export function tree(k: Kit, x: number, y: number, z: number, h: number, olive = false) {
  const color = olive
    ? k.pick(['#799647', '#8a9f5b', '#95ae55'])
    : k.pick(['#7a9c26', '#689731', '#48823a', '#4b8533', '#86a233', '#63972d', '#3e7933', '#9eae32']);
  const w = h * (0.25 + k.random() * 0.13);
  k.cylinder(x, y + h * 0.24, z, h * 0.059, h * 0.6, '#6f452b', h * 0.034, 6);
  const a = k.random() * TAU;
  contact(k, x, z, w * 1.42, w * 1.16);
  k.rock(x, y + h * 0.69, z, w, h * 0.36, w, color, h > 1.35 ? 1 : 0, 0.66);
  for (let j = 0; j < 4; j++) {
    const r = w * (0.47 + 0.29 * k.random());
    const angle = a + (j * TAU) / 4;
    k.rock(
      x + Math.sin(angle) * w * 0.63,
      y + h * (0.52 + k.random() * 0.23),
      z + Math.cos(angle) * w * 0.63,
      r,
      r * 1.11,
      r,
      tone(color, 0.69 + k.random() * 0.52),
      0,
      0.68,
    );
  }
}

export function shrub(k: Kit, x: number, y: number, z: number, r: number) {
  contact(k, x, z, r * 1.55, r * 1.17);
  const color = k.pick(['#79982c', '#648d31', '#47702c', '#86a734', '#567d27']);
  k.rock(x, y + r * 0.21, z, r, r, r, color, 0, 0.55);
  k.rock(x - r * 0.56, y + r * 0.26, z + r * 0.16, r * 0.67, r * 0.74, r * 0.69, tone(color, 1.12), 0, 0.48);
}

export const gateX = -7.8,
  gateZ = 9.53;
export const laneX = (z: number) => {
  const d = z - gateZ;
  return gateX - d * 0.24 - (d > 0 ? 3.45 * (1 - Math.cos(d * 0.45)) : d * 0.33);
};

function road(
  k: Kit,
  path: (i: number) => [number, number],
  start: number,
  end: number,
  width: number,
  paving = false,
  step = 0.24,
) {
  let prev: V[] = [];
  for (let i = start; i < end; i += step) {
    const [x, z] = path(i),
      [nx, nz] = path(i + 0.01);
    const dir = Math.atan2(nx - x, nz - z);
    const curve = [-0.59, -0.47, 0.47, 0.59].map((m): V => {
      const u = x + m * width * Math.cos(dir),
        v = z - m * width * Math.sin(dir);
      return [u, ground(u, v) + 0.09, v];
    });
    if (prev.length)
      for (let j = 0; j < 3; j++) {
        k.quad(
          prev[j],
          prev[j + 1],
          curve[j + 1],
          curve[j],
          j === 1 ? '#ffdda2' : '#c2a878',
          paving ? 'paving' : 'stucco',
          undefined,
          true,
        );
      }
    prev = curve;
  }
}

function vineyards(k: Kit) {
  for (const side of [-1, 1]) {
    for (let row = 0; row < 14; row++) {
      const a = side * (0.36 + row * 0.116);
      const at = (r: number): V => {
        const x = Math.sin(a) * r * 17.65,
          z = Math.cos(a) * r * 10.55;
        return [x, ground(x, z), z];
      };
      const width = 0.45;
      for (let i = 0; i < 18; i++) {
        const start = 1.21 + (row % 3) * 0.023;
        const [x, y, z] = at(start + i * 0.05),
          [X, Y, Z] = at(start + (i + 1) * 0.05);
        if (side < 0 && (Math.abs(laneX(z) - x) < 2.5 || x > -7)) continue;
        const mul = i % 4 === 0;
        if (mul) k.cylinder(x, y + 0.36, z, 0.048, 1, '#83553a', 0.04, 5);
        const dx = Math.cos(a) * width,
          dz = -Math.sin(a) * width;
        k.quad(
          [x - dx, y + 0.07, z - dz],
          [x + dx, y + 0.07, z + dz],
          [X + dx, Y + 0.07, Z + dz],
          [X - dx, Y + 0.07, Z - dz],
          '#b78549',
          'grass',
          undefined,
          true,
        );
        const color = k.pick(['#71932a', '#7b9624', '#8f9f24', '#688e31', '#92ac2d']);
        k.rock(x, y + 0.43, z, 0.43, 0.36, 0.45, color, 0, 0.67);
        if (i % 2 === 0) contact(k, x, z, 0.64, 0.69);
        if (i % 3 === 0) k.rock(x, y + 0.29, z + 0.26, 0.09, 0.16, 0.09, '#64344b');
      }
    }
  }
}

export function landscape(k: Kit, town: Town) {
  // A level piazza, a first terrace within the curtain wall and the steeper cultivated hillside.
  const v = (x: number, z: number): V => [x, ground(x, z), z];
  for (let j = -40; j < 40; j++)
    for (let i = -60; i < 60; i++) {
      const step = 0.72,
        x = i * step,
        z = j * step,
        r = slope(x, z);
      if (r > 2.4 + 0.1 * Math.sin(x * 0.25 + z * 0.41)) continue;
      const a = v(x, z),
        b = v(x + step, z),
        c = v(x + step, z + step),
        d = v(x, z + step);
      if (r < 0.965) {
        k.quad(a, b, c, d, r < 0.61 ? '#efd5a9' : '#d9ad79', 'paving', undefined, true);
      } else {
        const field =
          (Math.sin(x * 0.68 + z * 0.42) + Math.sin(z * 0.92 + x * 0.24) + Math.cos(x * 0.31 - z * 0.6)) * 0.145 +
          0.5;
        const base = town === 'sarnano' ? '#5c7a52' : '#5b7f30';
        const tint = mix(base, town === 'tolentino' ? '#dfb953' : '#b6c747', field);
        k.quad(a, b, c, d, tone(tint, 0.91 + 0.14 * k.random()), 'grass', undefined, true);
      }
    }
  road(k, (i) => [laneX(i), i], 3.4, town === 'tolentino' ? 10.42 : 24, 1.82, true);
  if (town !== 'serrapetrona') road(k, (i) => [i, 6 + 4 * Math.sin(i * 0.23)], 14, 34, 1.22);
  road(k, (i) => [Math.cos(i) * 19.795, Math.sin(i) * 11.77], -1.58, 2.053, 0.84, true, 0.018);
  if (town === 'serrapetrona') vineyards(k);
  for (let i = 0; i < 22; i++) {
    const z = 11.38 + Math.floor(i / 2) * 1.32,
      x = laneX(z) + (i % 2 === 0 ? -1 : 1) * (2.08 + 0.38 * Math.sin(1.4 * z));
    if (town !== 'tolentino') cypress(k, x, ground(x, z) - 0.16, z, 2.5 + k.random() * 1.25);
  }
  for (let i = 0; i < 285; i++) {
    const a = k.random() * TAU,
      r = 1.07 + k.random() * 1.24;
    const x = Math.sin(a) * 17.65 * r,
      z = Math.cos(a) * 10.55 * r,
      y = ground(x, z);
    if (Math.abs(laneX(z) - x) < 3 && z > 8) continue;
    if (Math.abs(x - gateX + 0.237 * (z - gateZ)) < 3 && town === 'tolentino' && z > 8) continue;
    if (z > 1 && town === 'serrapetrona' && r > 1.21 && r < 1.77 && k.random() < 0.94) continue;
    if (z > 1 && x > 0 && town === 'sanginesio' && r < 1.4) continue;
    const h = (1.43 + k.random() * 2.45) * (z > 6 && r < 1.21 ? 0.54 : 1);
    if (i % 6 === 0) cypress(k, x, y - 0.2, z, h * 1.25);
    else tree(k, x, y - 0.22, z, h, i % 7 === 0);
  }
  for (let i = 0; i < 190; i++) {
    const angle = k.random() * TAU,
      r = 1.014 + k.random() * 0.071;
    const x = Math.sin(angle) * 17.7 * r,
      z = Math.cos(angle) * 10.55 * r;
    if (z > 6 && Math.abs(x - gateX) < 1.27) continue;
    shrub(k, x, ground(x, z) - 0.14, z, 0.29 + 0.52 * k.random());
  }
  for (let i = 0; i < 560; i++) {
    const a = k.random() * TAU,
      r = 1.13 + k.random() * 0.7;
    const x = Math.sin(a) * 17.65 * r,
      z = Math.cos(a) * 10.55 * r,
      y = ground(x, z);
    if (z > 6 && Math.abs(laneX(z) - x) < 1.26) continue;
    const color = k.pick(['#f9ed9b', '#e14b29', '#ffd94b', '#fff8de', '#748c32', '#9aa727']);
    const size = 0.033 + 0.068 * k.random();
    k.tri([x - size, y, z], [x + size, y, z], [x, y + size * 2.2, z], color);
  }
}
