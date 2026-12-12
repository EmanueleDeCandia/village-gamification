import type { Town } from '../borghi';
import { Kit, TAU, tone, type V } from './kit';
import { gateX, gateZ } from './land';

const dark = '#4b302a',
  cream = '#ffe4af',
  stone = '#eed1a2',
  red = '#d12822';

// Voussoirs around a round arch. A negative space is left under gateways.
export function arch(
  k: Kit,
  x: number,
  y: number,
  z: number,
  r: number,
  trim: number,
  depth: number,
  color: string,
  fill?: string,
  n = 12,
) {
  const pt = (a: number, radius: number, d: number): V => [
    x + Math.cos(a) * radius,
    y + Math.sin(a) * radius,
    z + d,
  ];
  for (let i = 0; i < n; i++) {
    const a = (i * Math.PI) / n,
      b = ((i + 1) * Math.PI) / n;
    const h = r + trim;
    k.quad(pt(a, r, 0), pt(a, h, 0), pt(b, h, 0), pt(b, r, 0), tone(color, i % 2 ? 0.92 : 1));
    if (depth > 0) {
      k.quad(pt(a, r, 0), pt(b, r, 0), pt(b, r, -depth), pt(a, r, -depth), tone(color, 0.68));
      k.quad(pt(a, h, 0), pt(b, h, 0), pt(b, h, -depth), pt(a, h, -depth), color);
    }
    if (fill) k.tri([x, y, z - 0.012], pt(a, r, -0.012), pt(b, r, -0.012), fill);
  }
}

export function flag(k: Kit, x: number, y: number, z: number, h: number, color = red) {
  k.cylinder(x, y + h * 0.5, z, 0.034 * h, h, '#6d4633', 0.018 * h, 7);
  k.rock(x, y + h, z, h * 0.053, h * 0.056, h * 0.053, '#ffc348');
  const v = (f: number, b: number): V => [
    x + h * f * 0.85,
    y + h * (0.95 - 0.32 * b + 0.085 * Math.sin(f * 5.8) - 0.055 * f),
    z + Math.sin(f * 6.7) * 0.109 * h,
  ];
  for (let j = 0; j < 7; j++) {
    const a = j / 7,
      b = (j + 1) / 7;
    k.quad(v(a, 0), v(b, 0), v(b, 1), v(a, 1), color);
  }
  k.tri(v(1, 0), v(1.32, 0.04), v(1, 0.55), color);
  k.tri(v(1, 1), v(1.23, 0.86), v(1, 0.55), color);
}

function standard(k: Kit, x: number, y: number, z: number, h: number) {
  const w = h * 0.54;
  k.rod([x - w * 0.63, y, z], [x + w * 0.63, y, z], 0.045, '#71473a');
  k.front(x, y - h * 0.45, z, w, h * 0.9, red);
  k.tri([x - w * 0.5, y - h * 0.9, z], [x + w * 0.5, y - h * 0.9, z], [x, y - h * 1.12, z], red);
  for (const s of [-1, 1]) k.front(x + w * 0.43 * s, y - h * 0.45, z + 0.01, w * 0.055, h * 0.9, '#ffc649');
  k.front(x, y - h * 0.46, z + 0.015, w * 0.13, h * 0.5, '#ffda68');
  k.front(x, y - h * 0.43, z + 0.017, w * 0.63, h * 0.072, '#ffda68');
}

function curtain(k: Kit, len: number, color: string, h = 1.36) {
  k.box(0, h - 2, 0, len + 0.16, 4, 0.68, color, 'stone', 0.51);
  k.box(0, h - 0.29, 0, len + 0.18, 0.13, 0.84, tone(color, 0.94), 'stone');
  k.box(0, h + 0.01, 0, len + 0.19, 0.15, 0.92, stone, 'stone');
  k.box(0, h - 0.34, -0.49, len, 0.4, 0.43, '#bc8452', 'stone');
  const n = Math.max(1, Math.round(len / 0.81));
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) * len) / n - len * 0.5;
    k.box(x, h + 0.297, 0.16, 0.48, 0.47, 0.49, color, 'stone');
    k.box(x, h + 0.54, 0.16, 0.53, 0.09, 0.55, stone);
    if (i % 3 === 1) k.front(x, h - 0.86, 0.345, 0.075, 0.37, '#54382b');
  }
}

function bastion(
  k: Kit,
  x: number,
  z: number,
  angle: number,
  h: number,
  color: string,
  r: number,
  square: boolean,
  pennant: boolean,
) {
  k.at(x, 0, z, angle, () => {
    if (square) {
      k.box(0, h - 2.5, 0, r * 1.9, 5, r * 1.9, color, 'stone', 0.54);
      k.box(0, h - 0.39, 0, r * 2.01, 0.15, r * 2.01, tone(color, 0.84), 'stone');
      k.box(0, h - 0.12, 0, 2.18 * r, 0.41, 2.18 * r, color, 'stone');
      k.box(0, h + 0.1, 0, 2.25 * r, 0.13, 2.25 * r, stone);
      for (let i = 0; i < 4; i++)
        k.at(0, 0, 0, (i * TAU) / 4, () => {
          for (let j = -1; j <= 1; j++)
            k.box(j * (r * 0.87), h + 0.41, r * 0.89, 0.44, 0.56, 0.43, color, 'stone');
          for (const s of [-1, 1]) k.front(s * r * 0.51, h - 1.04, r * 0.955, 0.1, 0.44, '#382326');
        });
    } else {
      k.cylinder(0, h - 2.25, 0, r * 1.15, 4.5, tone(color, 0.74), r, 16, 0.46);
      for (let i = 0; i < 20; i++)
        k.at(0, 0, 0, (i * TAU) / 20, () => {
          const w = r * 0.321;
          k.quad(
            [-w * 0.58, h - 4.5, r * 1.16],
            [w * 0.58, h - 4.5, r * 1.16],
            [w * 0.5, h, r],
            [-w * 0.5, h, r],
            color,
            'stone',
            [0.46, 0.46, 1, 1],
          );
          if (i % 4 === 0) k.front(0, h - 1.08, r * 1.05, 0.11, 0.4, dark);
        });
      k.cylinder(0, h - 0.28, 0, r * 1.018, 0.32, tone(color, 0.94), r * 1.14, 20);
      k.cylinder(0, h, 0, r * 1.16, 0.22, stone, r * 1.16, 20);
      k.cylinder(0, h + 0.12, 0, r * 0.89, 0.045, dark, r * 0.89, 20);
      for (let i = 0; i < 10; i++)
        k.at(0, 0, 0, (i * TAU) / 10, () => {
          k.box(0, h + 0.32, r * 0.93, r * 0.38, 0.52, 0.4, color, 'stone');
          k.box(0, h + 0.59, r * 0.93, r * 0.42, 0.09, 0.44, stone);
        });
    }
    if (pennant) flag(k, -0.18, h + 0.13, 0.08, 1.86);
    if (z > 2) standard(k, 0, h - 0.28, r * (square ? 0.97 : 1.109), 1.43);
  });
}

function gate(k: Kit, color: string) {
  k.at(gateX, 0, gateZ, -0.233, () => {
    const y = 0.96,
      r = 1.03;
    for (const s of [-1, 1]) {
      k.box(1.55 * s, 0.52, 0, 1.08, 5.36, 1.9, color, 'stone', 0.5);
      k.box(1.14 * s, 0.08, 0.961, 0.26, 1.81, 0.2, cream, 'stone');
      k.box(1.14 * s, 0.91, 0.98, 0.35, 0.15, 0.27, cream);
      k.box(1.82 * s, 0.29, 0.95, 0.32, 4.74, 0.23, tone(color, 1.04), 'stone');
      standard(k, 1.6 * s, 2.58, 1.125, 1.22);
      for (let i = 0; i < 5; i++) k.front(1.145 * s, 0.62 - i * 0.22, 1.07, 0.24, 0.022, '#946148');
    }
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 16,
        b = ((i + 1) * Math.PI) / 16;
      const ax = Math.cos(a) * r,
        bx = Math.cos(b) * r;
      const ay = Math.sin(a) * r + y,
        by = Math.sin(b) * r + y;
      for (const side of [-0.95, 0.95])
        k.quad([ax, ay, side], [bx, by, side], [bx, 3.2, side], [ax, 3.2, side], color, 'stone');
      k.quad([ax, ay, 0.95], [bx, by, 0.95], [bx, by, -0.95], [ax, ay, -0.95], dark);
    }
    arch(k, 0, y, 1.075, r, 0.245, 0.14, cream, undefined, 15);
    k.box(0, y + r + 0.125, 1.13, 0.24, 0.4, 0.24, cream);
    for (let i = -3; i <= 3; i++) k.box(i * 0.235, 1.95, 0.76, 0.046, 0.8, 0.067, dark);
    k.box(0, 1.69, 0.765, 1.69, 0.065, 0.067, dark);
    k.box(0, 3.03, 0, 4.44, 0.19, 2.15, cream, 'stone');
    k.box(0, 3.23, 0, 4.34, 0.28, 2.04, color, 'stone');
    for (const s of [-1, 1]) {
      for (let j = -2; j <= 2; j++) k.box(0.94 * j, 3.64, 0.807 * s, 0.56, 0.57, 0.46, color, 'stone');
      k.box(1.91 * s, 3.64, 0, 0.46, 0.57, 0.46, color, 'stone');
    }
    k.front(0, 2.6, 0.965, 0.54, 0.55, '#8a3e2f');
    k.front(0, 2.6, 0.99, 0.41, 0.41, cream);
    k.front(0, 2.6, 1.01, 0.26, 0.06, red);
    k.front(0, 2.6, 1.02, 0.06, 0.29, red);
  });
}

function bridge(k: Kit) {
  k.at(gateX, 0, gateZ, -0.233, () => {
    for (let i = 0; i < 4; i++) {
      const z = i * 3.65 + 2.57;
      k.box(0, -3.85, z - 1.825, 2.64, 6.5, 0.59, '#cb7046', 'brick');
      k.box(0, -0.63, z, 2.59, 0.66, 3.66, '#cc774b', 'brick');
      k.box(0, -0.27, z, 2.18, 0.09, 3.655, '#f2d397', 'paving');
      for (const side of [-1, 1]) {
        k.box(1.22 * side, -0.09, z, 0.26, 0.54, 3.656, '#d78856', 'brick');
        k.box(1.22 * side, 0.19, z, 0.31, 0.095, 3.666, cream);
        k.at(side * 1.4, 0, z, (side * Math.PI) / 2, () => arch(k, 0, -2.47, 0, 1.49, 0.42, 1.4, '#da895c'));
      }
    }
  });
}

export function fortifications(k: Kit, town: Town) {
  const color =
    town === 'tolentino'
      ? '#d58959'
      : town === 'sarnano'
        ? '#db9464'
        : town === 'sanginesio'
          ? '#eab774'
          : '#e8be8e';
  const path = [
    [-17.55, 2],
    [-17, -3],
    [-13, -7],
    [-8, -9.3],
    [-2, -10.7],
    [5, -10.5],
    [11.5, -8.5],
    [16.2, -5],
    [18, 0],
    [16.7, 4.6],
    [13.15, 7.5],
    [8.8, 9.35],
    [2.5, 10.45],
    [-4.85, 10.23],
    [-10.75, 8.83],
    [-13.4, 7],
    [-16.2, 4.5],
  ];
  path.forEach(([x, z], i) => {
    const [x1, z1] = path[(i + 1) % path.length];
    const a = -Math.atan2(z1 - z, x1 - x),
      len = Math.hypot(x1 - x, z1 - z);
    k.at((x + x1) / 2, 0, (z + z1) / 2, a, () => {
      if (i === 13)
        for (const s of [-1, 1]) k.at(s * (len / 4 + 1), 0, 0, 0, () => curtain(k, len / 2 - 1.96, color));
      else curtain(k, len, color, 1.3 + 0.1 * Math.sin(i * 4.2));
    });
    if ([0, 2, 4, 6, 8, 9, 11, 15].includes(i)) {
      const prominent = [0, 9, 11, 15].includes(i);
      bastion(
        k,
        x,
        z,
        Math.atan2(x * 0.46, z),
        prominent ? 2.61 : 2.36,
        color,
        prominent ? 1.17 : 1.02,
        i % 3 === 0,
        [0, 6, 9, 11, 15].includes(i),
      );
    }
  });
  gate(k, color);
  if (town === 'tolentino') bridge(k);
  if (town === 'sanginesio')
    k.at(6, 0.08, 10.14, 0.166, () => {
      k.box(0, -0.4, 1.32, 5.92, 0.49, 2.97, stone, 'stone');
      for (let j = -5; j <= 5; j++) {
        k.cylinder(j * 0.565, 0.18, 2.76, 0.069, 0.68, cream);
        if (j % 2) k.cylinder(j * 0.565, -2.66, 2.3, 0.29, 4.8, stone, 0.18, 10);
      }
      k.box(0, 0.56, 2.76, 5.83, 0.17, 0.18, stone);
    });
}
