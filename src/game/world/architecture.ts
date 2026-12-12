import type { Town } from '../borghi';
import { arch, flag } from './defences';
import { ground } from './land';
import { Kit, TAU, tone, type Tint, type V } from './kit';
import type { Surface } from './textures';

const chalk = '#fff0c1',
  sandstone = '#f0c08c',
  wood = '#78422b',
  ink = '#39272a',
  glass = '#2b3840';
const ceramics = ['#ca4423', '#e65e2b', '#c04424', '#e86a36', '#b43d21', '#f0763a', '#ab482e'];
const walls = {
  serrapetrona: ['#f7d290', '#f4ba7c', '#ffe0a9', '#efa763', '#f9dc9c', '#f9c481', '#efb488', '#ffe8bc'],
  tolentino: ['#efaa6d', '#e58b58', '#eb996c', '#f8c382', '#ffe4b2', '#de8357', '#ffd594'],
  sanginesio: ['#fbe1ae', '#eeb97a', '#fad895', '#eed0a0', '#fbc886', '#ffe0bb', '#e8a275'],
  sarnano: ['#e98b55', '#e49b68', '#f5b46e', '#ffa974', '#ffc88d', '#d57852', '#f19c5a'],
};

// Eaves, planks, inclined tile planes and round ridge tiles. hip=0 makes a gable.
export function roof(
  k: Kit,
  w: number,
  d: number,
  h: number,
  rise: number,
  hip: number,
  color: string,
  wall: Tint,
  surface: Surface = 'stucco',
) {
  const x = w * 0.5 + 0.17,
    z = d * 0.5 + 0.17,
    ridge = x * (1 - hip),
    y = h + 0.095;
  k.box(0, h - 0.12, 0, w + 0.13, 0.142, d + 0.13, tone(wall, 1.09));
  k.box(0, h + 0.01, 0, w + 0.28, 0.13, d + 0.28, '#713422');
  const edge = tone(color, 1.18);
  for (const s of [-1, 1]) {
    const l: V = [-x, y, z * s],
      r: V = [x, y, z * s];
    if (hip === 1) k.tri(l, r, [0, y + rise, 0], color, 'coppi');
    else k.quad(l, r, [ridge, y + rise, 0], [-ridge, y + rise, 0], color, 'coppi', [0.98, 0.98, 1.14, 1.14]);
    k.rod(l, r, 0.061, color, 5);
    if (hip === 0) {
      k.tri([(s * w) / 2, h, d * 0.5], [(s * w) / 2, h, -d * 0.5], [(s * w) / 2, y + rise, 0], wall, surface);
      for (const side of [-1, 1]) k.rod([s * x, y, side * z], [s * x, y + rise, 0], 0.075, color, 6);
    } else {
      k.tri([x * s, y, z], [x * s, y, -z], [ridge * s, y + rise, 0], color, 'coppi');
      for (const side of [-1, 1]) k.rod([x * s, y, side * z], [ridge * s, y + rise, 0], 0.064, edge, 6);
    }
  }
  if (ridge > 0) k.rod([-ridge, y + rise, 0], [ridge, y + rise, 0], 0.082, edge, 7);
}

function shutteredWindow(k: Kit, x: number, y: number, shutter: string, shutters: boolean, flowers: boolean) {
  k.front(x, y, 0.014, 0.53, 0.81, '#b77954');
  k.front(x, y, 0.025, 0.438, 0.71, ink);
  k.front(x, y - 0.03, 0.031, 0.33, 0.58, glass);
  k.front(x, y - 0.015, 0.042, 0.035, 0.6, '#936447');
  k.front(x, y + 0.085, 0.046, 0.358, 0.03, '#7d5741');
  k.box(x, y - 0.415, 0.054, 0.617, 0.082, 0.14, chalk);
  if (shutters)
    for (const side of [-1, 1]) {
      k.front(x + 0.3 * side, y, 0.043, 0.164, 0.735, shutter);
      for (const i of [-1, 1]) k.front(x + 0.3 * side, y + 0.215 * i, 0.05, 0.164, 0.027, tone(shutter, 0.56));
    }
  if (flowers) {
    k.box(x, y - 0.36, 0.15, 0.53, 0.137, 0.16, '#994024');
    for (let j = -1; j <= 1; j++) {
      k.rock(x + j * 0.167, y - 0.26, 0.16, 0.126, 0.098, 0.1, '#43802b');
      k.rock(x + j * 0.157, y - 0.218, 0.22, 0.08, 0.083, 0.066, j === 0 ? '#fd7993' : '#ef272b');
    }
  }
}

export function door(
  k: Kit,
  x: number,
  y: number,
  z: number,
  w: number,
  height: number,
  col: string,
  trim: string,
) {
  const top = y + height - w * 0.5;
  k.front(x, (y + top) * 0.5, z - 0.012, w, top - y, col);
  arch(k, x, top, z, w * 0.5, w * 0.13, 0.038, trim, col, 9);
  for (const side of [-1, 1]) {
    k.box(x + side * w * 0.565, (top + y) * 0.5, z, w * 0.133, top - y, 0.07, trim);
    k.box(x + side * w * 0.57, top, z, w * 0.197, w * 0.069, 0.13, chalk);
  }
  k.front(x, (y + top) * 0.5, z + 0.004, w * 0.036, top - y, ink);
  for (const s of [-1, 1])
    k.front(x, (y + top) * 0.5 + s * (top - y) * 0.3, z + 0.012, w * 0.81, 0.049, tone(col, 0.64));
}

function balcony(k: Kit, x: number, y: number) {
  k.box(x, y, 0.21, 1.54, 0.104, 0.46, chalk);
  k.box(x, y + 0.42, 0.44, 1.54, 0.04, 0.04, ink);
  for (let j = -4; j <= 4; j++) k.front(x + 0.183 * j, y + 0.211, 0.444, 0.027, 0.39, ink);
  for (const side of [-1, 1]) k.box(x + 0.74 * side, y + 0.42, 0.22, 0.033, 0.04, 0.45, ink);
}

export function awning(
  k: Kit,
  x: number,
  y: number,
  z: number,
  w: number,
  drop: number,
  d: number,
  color: string,
) {
  for (let i = 0; i < 9; i++) {
    const a = x - w / 2 + (i * w) / 9,
      b = a + w / 9;
    const col = i % 2 === 1 ? '#fff0c9' : color;
    k.quad([a, y - drop, z + d], [b, y - drop, z + d], [b, y, z], [a, y, z], col);
    k.front((a + b) * 0.5, y - drop - 0.073, z + d, w / 9, 0.15, col);
    k.tri(
      [a, y - drop - 0.144, z + d],
      [b, y - drop - 0.144, z + d],
      [(a + b) * 0.5, y - drop - 0.215, z + d],
      col,
    );
  }
}

export type Building = [x: number, z: number, w: number, d: number, height: number, angle: number];
export function house(k: Kit, town: Town, [x, z, w, d, h, angle]: Building, i: number) {
  const base = ground(x, z) - 0.02,
    color = k.pick(walls[town]);
  const tile = k.pick(ceramics);
  const material: Surface = i % 4 === 2 ? 'stone' : town === 'sarnano' || i % 6 === 0 ? 'brick' : 'stucco';
  const shutter = k.pick(['#265540', '#367468', '#275048', '#284745', '#75412c', '#34606a', '#7a382a']);
  const gable = i % 3 === 0 || i === 8,
    hip = gable ? 0 : 0.42 + k.random() * 0.26;
  const rise = Math.min(1.34, 0.23 * d + 0.18 + k.random() * 0.22);
  k.at(x, base, z, angle, () => {
    k.box(0, h * 0.5 - 0.56, 0, w, h + 1.12, d, color, material, 0.55);
    k.box(0, 0.056, 0, w + 0.056, 0.274, d + 0.05, tone(color, 0.78), 'stone');
    if (i % 4 === 1) k.box(0, h - 1.5, 0, w + 0.069, 0.071, d + 0.069, sandstone);
    roof(k, w, d, h, rise, hip, tile, color, material);
    const levels = Math.max(1, Math.floor((h - 0.58) / 1.35));
    for (let j = 0; j < 4; j++)
      k.at(0, 0, 0, (j * TAU) / 4, () => {
        const width = j % 2 === 0 ? w : d;
        const n = Math.max(1, Math.floor((width - 0.33) / 1.06));
        k.at(0, 0, (j % 2 === 0 ? d : w) / 2, 0, () => {
          k.front(0, h - 0.295, 0.003, width, 0.218, color, material, [0.99, 0.99, 0.48, 0.48]);
          for (let b = 0; b < n; b++) {
            const xx = ((b - (n - 1) * 0.5) * (width - 0.13)) / n;
            for (let row = 0; row < levels; row++)
              shutteredWindow(
                k,
                xx,
                h - 0.91 - 1.29 * row,
                shutter,
                width / n > 1 && i % 4 !== 3,
                j < 2 && b % 2 === 0 && i % 3 === 0,
              );
            if (h > 2.87 && (j !== 0 || b !== Math.floor(n * 0.5))) {
              if (i % 3 === 1 || j === 0) {
                k.front(xx, 0.78, 0.027, 0.44, 0.63, ink);
                k.front(xx, 0.44, 0.037, 0.51, 0.074, chalk);
              }
            }
          }
          if (j === 0 && h >= 2.65) {
            const xx = n % 2 === 0 ? ((width - 0.13) * 0.5) / n : 0;
            door(k, xx, -0.32, 0.05, 0.76, 1.74, wood, chalk);
            if (i % 4 === 3) balcony(k, xx, h - 1.34);
            if (i % 5 === 4 || i === 17 || i === 26)
              awning(k, 0, 1.65, 0.075, width * 0.82, 0.34, 0.92, i % 2 ? '#ce3526' : '#de8527');
          }
          if (gable && j % 2 === 1) {
            k.front(0, h + 0.27, 0.01, 0.21, 0.25, ink);
            k.front(0, h + 0.415, 0.02, 0.26, 0.059, chalk);
          }
        });
      });
    if (i % 6 !== 4) {
      const cx = (i % 2 === 0 ? 1 : -1) * w * 0.249,
        cz = d * (i % 4 === 0 ? -0.14 : 0.09);
      const ch = h + rise + 0.51 + k.random() * 0.39;
      k.box(cx, ch - 1, cz, 0.316, 2, 0.339, i % 2 === 0 ? '#e69b65' : chalk, 'brick');
      k.box(cx, ch, cz, 0.43, 0.13, 0.44, sandstone);
      k.box(cx, ch + 0.115, cz, 0.284, 0.13, 0.29, ink);
      k.box(cx, ch + 0.219, cz, 0.46, 0.11, 0.47, tile);
    }
    if (i % 4 === 0) k.box(-w * 0.5 + 0.25, h + rise * 0.6, -0.1, 0.23, 1, 0.23, '#d67c4c', 'brick');
  });
}

function bellWindow(k: Kit, x: number, y: number, z: number, s: number) {
  const w = 0.72 * s;
  k.front(x, y + 0.54 * s, z, w, 1.11 * s, ink);
  k.front(x, y + 0.63 * s, z + 0.015, 0.54 * s, 0.86 * s, '#221c25');
  arch(k, x, y + 1.09 * s, z + 0.061, w * 0.5, 0.1 * s, 0.058, chalk, ink, 10);
  k.cylinder(x, y + 0.94 * s, z + 0.048, 0.197 * s, 0.418 * s, '#956231', 0.09 * s, 9);
  k.cylinder(x, y + 0.726 * s, z + 0.046, 0.239 * s, 0.064 * s, '#f6b657', 0.2 * s, 9);
  k.rock(x, y + 0.64 * s, z + 0.055, 0.059, 0.08, 0.057, '#ffd477');
  for (const side of [-1, 1]) {
    k.box(x + side * (w * 0.5 + 0.055 * s), y + 0.53 * s, z + 0.045, 0.107 * s, 1.13 * s, 0.159 * s, chalk);
    k.box(x + side * (w * 0.5 + 0.055 * s), y + 1.022 * s, z + 0.045, 0.21 * s, 0.113 * s, 0.191 * s, chalk);
  }
}

export function campanile(k: Kit, town: Town) {
  const h = town === 'tolentino' ? 10.37 : 9.48;
  const color = town === 'tolentino' || town === 'sarnano' ? '#e8965e' : '#f3bc79';
  const trim = town === 'sarnano' ? '#f7c482' : '#ffe3ad';
  const w = 2.58;
  k.at(-2.19, 1.436, -1.76, -0.285, () => {
    k.box(0, h * 0.5, 0, w, h, w, color, town === 'serrapetrona' ? 'stone' : 'brick', 0.7);
    for (const [y, width, t, shade] of [
      [0.22, 0.21, 0.44, 0.91],
      [4.1, 0.093, 0.13, 1],
      [h - 4.94, 0.11, 0.16, 0.87],
      [h - 2.41, 0.205, 0.211, 0.94],
      [h - 2.19, 0.25, 0.117, 1],
      [h - 0.23, 0.18, 0.13, 0.92],
      [h - 0.044, 0.36, 0.152, 1],
    ]) {
      k.box(0, y, 0, w + width, t, w + width, tone(trim, shade));
    }
    for (let side = 0; side < 4; side++)
      k.at(0, 0, 0, TAU * 0.25 * side, () => {
        const z = w / 2;
        for (const s of [-1, 1]) {
          k.box((w / 2 - 0.131) * s, h * 0.5, z, 0.235, h, 0.095, trim, 'stone');
          for (let j = 0; j < 16; j++)
            k.front((z - 0.18) * s, 0.36 + j * 0.563, z + 0.052, 0.33, 0.174, tone(trim, 0.91));
          k.front(s * 0.46, 3.33, z + 0.02, 0.123, 0.58, ink);
          k.front(s * 0.46, 3.02, z + 0.04, 0.23, 0.065, trim);
          bellWindow(k, s * 0.446, h - 2.056, z + 0.021, 1.041);
        }
        k.front(0, h - 3.568, z + 0.022, 1.956, 1.954, '#af7146', 'stone');
        k.front(0, h - 3.568, z + 0.047, 1.89, 1.89, '#ffffff', 'clock');
        k.box(0, h - 4.601, z + 0.037, 1.994, 0.096, 0.141, trim);
        if (side === 0) door(k, 0, 0, z + 0.15, 1.036, 2.11, wood, chalk);
        if (town === 'tolentino')
          for (const a of [-1, 0, 1]) k.box(a * 1.127, h + 0.307, z - 0.08, 0.48, 0.564, 0.48, color, 'brick');
      });
    if (town === 'tolentino') {
      k.box(0, h + 0.01, 0, 2.06, 0.23, 2.06, '#88472c');
      flag(k, 0, h + 0.1, 0, 2.22);
    } else {
      const rise = town === 'sanginesio' ? 2.62 : town === 'sarnano' ? 1.41 : 1.83;
      roof(k, w + 0.055, w + 0.055, h + 0.19, rise, 1, '#c64421', color);
      for (const a of [-1, 1])
        for (const b of [-1, 1]) {
          k.box(a * 1.369, h + 0.31, b * 1.369, 0.19, 0.48, 0.19, trim);
          k.cylinder(a * 1.369, h + 0.69, b * 1.369, 0.144, 0.373, trim, 0, 5);
        }
      k.cylinder(0, h + 0.31 + rise, 0, 0.135, 0.293, trim);
      flag(k, 0, h + 0.41 + rise, 0, 1.5);
    }
  });
}

export function church(k: Kit, town: Town) {
  const pale = town === 'sarnano' ? '#efab6c' : town === 'tolentino' ? '#f4c487' : '#ffe1ad';
  const tile = town === 'sanginesio' ? '#b84a28' : '#d94e28';
  const accent = town === 'sanginesio' ? '#c16d47' : '#cf854f';
  const height = town === 'sanginesio' ? 6.56 : 5.82,
    rise = 1.86,
    depth = 6.14,
    width = 4.61,
    z = depth * 0.5;
  k.at(2.62, 1.46, -2.61, 0.236, () => {
    for (let i = 0; i < 4; i++)
      k.box(
        0,
        0.051 + 0.09 * i,
        z + 0.55 - 0.163 * i,
        width + 0.86 - i * 0.19,
        0.104,
        1.15 - i * 0.194,
        chalk,
        'stone',
      );
    k.box(
      0,
      height * 0.5 + 0.09,
      0,
      width,
      height - 0.04,
      depth,
      pale,
      town === 'sarnano' ? 'brick' : 'stone',
      0.86,
    );
    k.at(0, 0, 0, Math.PI / 2, () => roof(k, depth, width, height, rise, 0, tile, pale, 'stone'));
    for (const side of [-1, 1]) {
      const x = (width * 0.5 - 0.18) * side;
      k.box(x, height * 0.5, z + 0.057, 0.38, height, 0.325, chalk, 'stone');
      k.box(x, 0.52, z + 0.184, 0.511, 0.66, 0.37, pale, 'brick');
      for (const y of [1.03, 3.48, height - 0.11]) k.box(x, y, z + 0.11, 0.52, 0.212, 0.427, chalk);
      k.box(side * 2.596, 1.77, -0.42, 1.24, 3.54, depth - 0.78, pale, 'stone');
      k.quad(
        [side * 3.4, 3.55, z - 0.678],
        [side * 3.4, 3.55, -z - 0.08],
        [side * 2.176, 4.26, -z - 0.08],
        [side * 2.176, 4.26, z - 0.678],
        tile,
        'coppi',
      );
      k.at(side * 3.237, 1.44, -0.4, (side * Math.PI) / 2, () => {
        for (const a of [-1.5, 0, 1.5]) {
          k.front(a, 0.46, 0.01, 0.48, 0.97, glass);
          arch(k, a, 0.934, 0.04, 0.24, 0.085, 0.03, chalk, glass);
          k.box(a + 0.77, 0.24, 0.015, 0.22, 3.029, 0.263, sandstone, 'stone');
        }
      });
      k.rod(
        [0, height + rise + 0.1, z + 0.173],
        [side * (width / 2 + 0.19), height + 0.1, z + 0.173],
        0.124,
        chalk,
        6,
      );
      k.rod(
        [0, height + rise - 0.36, z + 0.05],
        [side * (width / 2 - 0.2), height + 0.071, z + 0.05],
        0.071,
        accent,
        6,
      );
      k.rod([0, 3.51, z + 0.433], [side * 1.358, 2.73, z + 0.433], 0.098, accent);
      k.box(side * 1.407, 1.54, z + 0.054, 0.164, 2.219, 0.16, chalk);
      for (const j of [0, 1, 2]) {
        const dx = 1.58 - j * 0.416;
        k.front(side * dx, height + 0.121 + j * 0.235, z + 0.017, 0.18, 0.26, '#9a694a');
        arch(k, side * dx, height + 0.243 + j * 0.235, z + 0.031, 0.09, 0.057, 0.011, chalk, '#996448', 5);
      }
    }
    k.box(0, height - 0.26, z + 0.074, width + 0.16, 0.12, 0.166, chalk);
    k.box(0, 3.61, z + 0.046, width, 0.122, 0.145, chalk);
    k.front(0, height - 1.311, z + 0.09, 1.904, 1.904, '#ffffff', 'rose');
    k.front(0, height + 0.742, z + 0.034, 0.389, 0.506, '#62362e');
    arch(k, 0, height + 0.986, z + 0.054, 0.193, 0.103, 0.063, chalk, '#663929');
    door(k, 0, 0.293, z + 0.219, 1.57, 2.35, '#643022', accent);
    arch(k, 0, 1.89, z + 0.277, 1.035, 0.141, 0.192, chalk);
    for (const s of [-1, 1]) {
      k.cylinder(1.113 * s, 1.111, z + 0.32, 0.124, 1.61, chalk, 0.124, 8);
      k.box(1.113 * s, 1.949, z + 0.317, 0.352, 0.196, 0.352, sandstone);
      for (let i = 0; i < 3; i++) k.front(0.365 * s, 0.644 + 0.433 * i, z + 0.24, 0.507, 0.28, '#52251e');
      k.rock(s * 0.137, 1.307, z + 0.252, 0.057, 0.057, 0.043, '#ffb434');
    }
    const top = height + rise;
    k.box(0, top + 0.542, z - 0.08, 0.088, 1.016, 0.113, '#6a4229');
    k.box(0, top + 0.742, z - 0.08, 0.67, 0.098, 0.117, '#6a4229');
    if (town === 'tolentino') {
      k.cylinder(0, height + 0.09, -2.88, 2.227, 1.29, sandstone, 2.227, 16);
      k.rock(0, height + 0.65, -2.88, 2.37, 2.431, 2.37, '#549386', 2);
      k.cylinder(0, height + 3.149, -2.88, 0.38, 0.91, chalk, 0.38, 12);
      k.cylinder(0, height + 3.844, -2.88, 0.49, 0.661, '#508777', 0);
    } else {
      k.at(2.48, 0, -2.21, -0.13, () => {
        const h = town === 'sarnano' ? 8.92 : 7.27;
        k.box(0, h * 0.5, 0, 1.86, h, 1.86, sandstone, 'brick');
        k.box(0, h - 1.674, 0, 2.004, 0.21, 2.004, chalk);
        for (let j = 0; j < 4; j++) k.at(0, 0, 0, (j * TAU) / 4, () => bellWindow(k, 0, h - 1.462, 0.94, 0.837));
        roof(k, 1.87, 1.87, h, town === 'sarnano' ? 0.93 : 1.54, 1, tile, pale);
      });
    }
  });
}
