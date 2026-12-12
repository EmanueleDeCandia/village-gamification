import * as THREE from 'three';

export function seeded(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export function painting(size: number, draw: (g: CanvasRenderingContext2D, n: number) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  draw(canvas.getContext('2d')!, size);
  const map = new THREE.CanvasTexture(canvas);
  map.anisotropy = 4;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}

export type Surface =
  | 'plain'
  | 'stone'
  | 'brick'
  | 'stucco'
  | 'coppi'
  | 'grass'
  | 'paving'
  | 'clock'
  | 'rose'
  | 'shade'
  | 'pool';
export const spans: Record<Surface, [number, number]> = {
  plain: [1, 1],
  stone: [4, 3.3],
  brick: [3.25, 2.35],
  stucco: [4, 4],
  coppi: [2.55, 3.24],
  grass: [6, 6],
  paving: [4.6, 4.6],
  clock: [0, 0],
  rose: [0, 0],
  shade: [0, 0],
  pool: [1, 1],
};

function ornament(g: CanvasRenderingContext2D, n: number, clock: boolean) {
  g.translate(n / 2, n / 2);
  g.scale(n / 256, n / 256);
  const circle = (r: number, color: string, x = 0, y = 0) => {
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fillStyle = color;
    g.fill();
  };
  const dark = '#392936';
  circle(128, '#51302b');
  circle(122, '#f4c785');
  circle(116, dark);
  if (clock) {
    circle(108, '#fff4d6');
    g.font = 'bold 20px serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    for (let i = 0; i < 60; i++) {
      g.fillStyle = dark;
      g.fillRect(-1.3, -107, 2.6, i % 5 ? 6 : 12);
      if (i % 5 === 0)
        g.fillText(['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'][i / 5], 0, -78);
      g.rotate(Math.PI / 30);
    }
    circle(58, '#d5a24f');
    circle(55, '#fff2c9');
    g.fillStyle = dark;
    g.rotate(-Math.PI * 0.3);
    g.fillRect(-6, -58, 12, 74);
    g.rotate(Math.PI * 0.63);
    g.fillRect(-4, -81, 8, 100);
    circle(12, dark);
    circle(6, '#f6b234');
  } else {
    circle(109, '#ffdf9c');
    circle(100, '#3e3941');
    for (let i = 0; i < 12; i++) {
      circle(21, '#9a6243', 0, -77);
      circle(16, '#303951', 0, -77);
      g.fillStyle = '#f0c88e';
      g.fillRect(-5, -73, 10, 48);
      circle(9, '#ffdc9a', 0, -75);
      circle(6, '#ffdea4', 0, -44);
      g.rotate(Math.PI / 6);
    }
    circle(34, '#f2c481');
    circle(26, '#6b3924');
    circle(18, '#303854');
    circle(9, '#ffc971');
  }
}

export function surfaceMap(type: Surface) {
  if (type === 'plain' || type === 'pool') return null;
  if (type === 'clock' || type === 'rose') return painting(256, (g, n) => ornament(g, n, type === 'clock'));
  if (type === 'shade')
    return painting(64, (g, n) => {
      const gradient = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
      gradient.addColorStop(0, 'rgba(49,25,21,.72)');
      gradient.addColorStop(0.58, 'rgba(50,22,24,.38)');
      gradient.addColorStop(1, 'rgba(48,23,32,0)');
      g.fillStyle = gradient;
      g.fillRect(0, 0, n, n);
    });
  const run = seeded(773);
  return painting(type === 'stucco' ? 256 : 512, (g, n) => {
    const rgb = (k: number) => `rgb(${k},${k - 2},${k - 4})`;
    g.fillStyle = type === 'grass' ? '#dfdfc9' : '#eee9e2';
    g.fillRect(0, 0, n, n);
    if (type === 'stone' || type === 'brick' || type === 'paving') {
      const brick = type === 'brick';
      const rows = brick ? 16 : type === 'paving' ? 10 : 12;
      const dy = n / rows;
      g.fillStyle = type === 'paving' ? '#ada393' : '#cabaa6';
      g.fillRect(0, 0, n, n);
      for (let i = 0; i < rows; i++) {
        let x = -44 * run();
        while (x < n) {
          const w = brick ? 50 + run() * 19 : 55 + run() * 64;
          const y = i * dy;
          const k = 204 + 50 * run();
          g.fillStyle = rgb(k);
          g.beginPath();
          g.roundRect(x + 1, y + 1, w - 2, dy - 2, brick ? 1.25 : run() * 5);
          g.fill();
          g.fillStyle = 'rgba(255,255,251,.45)';
          g.fillRect(x + 3, y + 1, w - 6, 2);
          g.fillStyle = 'rgba(75,47,32,.23)';
          g.fillRect(x + 1, y + dy - 2, w - 2, 2);
          for (let l = 0; l < 12; l++) {
            g.fillStyle = rgb(k + run() * 28 - 16);
            g.fillRect(x + run() * (w - 9), y + 4 + run() * (dy - 10), 2 + run() * 10, 1 + run() * 5);
          }
          x += w;
        }
      }
    }
    if (type === 'coppi') {
      const dx = n / 16,
        dy = n / 12;
      g.fillStyle = '#8e6653';
      g.fillRect(0, 0, n, n);
      for (let i = 0; i < 12; i++)
        for (let j = 0; j < 16; j++) {
          const x = j * dx,
            y = i * dy;
          const k = 226 + run() * 42;
          const l = g.createLinearGradient(x, 0, x + dx, 0);
          l.addColorStop(0, rgb(k * 0.69));
          l.addColorStop(0.25, rgb(k * 1.12));
          l.addColorStop(0.42, rgb(k));
          l.addColorStop(0.67, `rgb(${k * 0.75},${k * 0.66},${k * 0.61})`);
          l.addColorStop(1, rgb(k * 0.9));
          g.fillStyle = l;
          g.fillRect(x, y, dx, dy - 1.5);
          g.fillStyle = 'rgba(255,225,172,.4)';
          g.fillRect(x + 1, y + dy - 4, dx * 0.6, 2);
        }
    }
    if (type === 'grass' || type === 'stucco') {
      for (let i = 0; i < 2600; i++) {
        const r = run() ** 4 * 12 + 1;
        g.fillStyle = run() < 0.5 ? 'rgba(255,255,255,.16)' : 'rgba(115,98,77,.04)';
        g.beginPath();
        g.arc(run() * n, run() * n, r, 0, 6.29);
        g.fill();
      }
      if (type === 'grass')
        for (let i = 0; i < 2400; i++) {
          g.fillStyle = run() < 0.6 ? 'rgba(255,255,215,.6)' : 'rgba(40,56,21,.24)';
          g.fillRect(run() * n, run() * n, run() * 4 + 1, run() * 2 + 1);
        }
    }
    const pixels = g.getImageData(0, 0, n, n);
    for (let i = 0; i < pixels.data.length; i += 4) {
      const grain = (run() - 0.5) * (type === 'stucco' ? 11 : 28);
      for (let c = 0; c < 3; c++) pixels.data[i + c] += grain;
    }
    g.putImageData(pixels, 0, 0);
  });
}
