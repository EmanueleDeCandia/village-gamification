import * as THREE from 'three';
import { TAU, type V } from './kit';
import { painting } from './textures';

const Y = new THREE.Vector3(0, 1, 0);
const X = new THREE.Vector3(1, 0, 0);
const engineRed = '#f42c17';

export function helicopter() {
  const craft = new THREE.Group(),
    rotor = new THREE.Group(),
    tailRotor = new THREE.Group();
  const enamel = (color: string, shininess = 48) =>
    new THREE.MeshPhongMaterial({ color, specular: '#756a65', shininess, side: THREE.DoubleSide });
  const red = enamel(engineRed),
    gold = enamel('#ffac16'),
    white = enamel('#fff6df'),
    graphite = enamel('#172134'),
    rubber = enamel('#101827', 18),
    steel = enamel('#56606d');
  const lamp = new THREE.MeshBasicMaterial({ color: '#fff4bf' });
  const glass = new THREE.MeshPhongMaterial({
    color: 0xffffff,
    specular: '#657888',
    shininess: 37,
    side: THREE.DoubleSide,
    map: painting(256, (g, n) => {
      const gradient = g.createLinearGradient(0, 0, 0, n);
      gradient.addColorStop(0, '#274460');
      gradient.addColorStop(0.34, '#458bba');
      gradient.addColorStop(0.57, '#87dbf5');
      gradient.addColorStop(0.615, '#225579');
      gradient.addColorStop(1, '#0c1b30');
      g.fillStyle = gradient;
      g.fillRect(0, 0, n, n);
      g.fillStyle = 'rgba(224,253,255,.34)';
      g.beginPath();
      g.moveTo(70, 0);
      g.lineTo(110, 0);
      g.lineTo(236, 186);
      g.lineTo(209, 192);
      g.fill();
      g.beginPath();
      g.moveTo(134, 0);
      g.lineTo(146, 0);
      g.lineTo(232, 133);
      g.lineTo(226, 137);
      g.fill();
    }),
  });
  const add = (geometry: THREE.BufferGeometry, material: THREE.Material, p: V, parent = craft) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(...p);
    parent.add(mesh);
    return mesh;
  };
  const box = (p: V, size: V, m: THREE.Material, parent = craft) =>
    add(new THREE.BoxGeometry(...size), m, p, parent);
  const ball = (p: V, scale: V, m: THREE.Material, parent = craft) => {
    const mesh = add(new THREE.SphereGeometry(1, 22, 14), m, p, parent);
    mesh.scale.set(...scale);
    return mesh;
  };
  const pipe = (a: V, b: V, ra: number, rb: number, m: THREE.Material, parent = craft) => {
    const from = new THREE.Vector3(...a),
      to = new THREE.Vector3(...b),
      axis = to.clone().sub(from);
    const mesh = add(
      new THREE.CylinderGeometry(rb, ra, axis.length(), 12),
      m,
      from.lerp(to, 0.5).toArray(),
      parent,
    );
    mesh.quaternion.setFromUnitVectors(Y, axis.normalize());
    return mesh;
  };
  const fin = (pts: [number, number][], depth: number, m: THREE.Material) => {
    const face = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
    return add(
      new THREE.ExtrudeGeometry(face, {
        depth,
        bevelEnabled: true,
        bevelSegments: 2,
        bevelSize: 0.035,
        bevelThickness: 0.04,
      }),
      m,
      [0, 0, -depth * 0.5],
    );
  };
  // Trim and the individual curved panes follow the same ellipsoid as the pressure cabin.
  const windowPanel = (
    side: number,
    from: number,
    to: number,
    top: number,
    bottom: number,
    lift: number,
    m: THREE.Material,
  ) => {
    const p: number[] = [],
      uv: number[] = [],
      idx: number[] = [];
    const u = 16,
      v = 11;
    for (let j = 0; j <= v; j++)
      for (let i = 0; i <= u; i++) {
        const x = i / u,
          y = j / v;
        const angle = from + (to - from) * x,
          phi = top + (bottom - top) * y;
        p.push(
          -(2.131 + lift) * Math.cos(angle) * Math.sin(phi) - 0.58,
          (1.261 + lift) * Math.cos(phi) - 0.04,
          side * (1.306 + lift) * Math.sin(angle) * Math.sin(phi),
        );
        uv.push(x, 1 - y);
        if (i < u && j < v) {
          const start = j * (u + 1) + i;
          idx.push(start, start + 1, start + u + 1, start + 1, start + u + 2, start + u + 1);
        }
      }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    add(geo, m, [0, 0, 0]);
  };
  ball([-0.58, -0.04, 0], [2.13, 1.26, 1.305], red);
  ball([-0.41, -0.61, 0], [1.68, 0.743, 1.126], red);
  ball([0.39, 0.737, 0], [1.33, 0.526, 0.854], red);
  ball([-0.76, -1.103, 0], [1.327, 0.279, 0.78], rubber);
  for (const s of [-1, 1]) {
    for (const [a, b, top, bottom] of [
      [0.01, 1.201, 0.503, 1.793],
      [1.256, 1.747, 0.55, 1.73],
      [1.847, 2.339, 0.633, 1.657],
    ]) {
      windowPanel(s, a - 0.008, b + 0.008, top - 0.028, bottom + 0.03, 0.017, graphite);
      windowPanel(s, a + 0.022, b - 0.019, top + 0.048, bottom - 0.034, 0.033, glass);
    }
    windowPanel(s, 0, Math.PI, 1.933, 2.146, 0.023, white);
    windowPanel(s, 0.016, Math.PI, 2.19, 2.253, 0.023, gold);
    pipe([-0.067, -0.43, s * 1.244], [0.225, -0.412, s * 1.197], 0.036, 0.04, graphite);
    pipe([0.982, 0.849, s * 0.607], [1.68, 1.03, s * 0.606], 0.222, 0.232, steel);
    pipe([1.659, 1.026, s * 0.606], [1.71, 1.051, s * 0.606], 0.193, 0.193, rubber);
    for (let j = 0; j < 4; j++)
      box([0.131 + j * 0.129, 0.915, 0.781 * s], [0.057, 0.217, 0.046], rubber).rotation.z = -0.28;
    // landing skids, stirrups and braces
    pipe([-2.183, -1.91, s * 1.077], [1.27, -1.91, s * 1.077], 0.087, 0.087, graphite);
    pipe([-2.159, -1.91, s * 1.077], [-2.466, -1.712, s * 1.077], 0.079, 0.067, graphite);
    pipe([-1.338, -0.964, 0.638 * s], [-1.51, -1.92, 1.077 * s], 0.087, 0.094, steel);
    pipe([0.455, -0.922, 0.609 * s], [0.81, -1.91, 1.077 * s], 0.087, 0.094, steel);
    pipe([-1.422, -1.414, 0.873 * s], [0.661, -1.414, 0.873 * s], 0.049, 0.049, steel);
    ball([-1.943, -0.951, s * 0.396], [0.153, 0.149, 0.172], lamp);
  }
  // Long tapered boom, white bands, swept stabilizer and tail blades.
  pipe([0.727, 0.084, 0], [5.47, 0.857, 0], 0.633, 0.164, red);
  pipe([3.831, 0.59, 0], [4.161, 0.643, 0], 0.343, 0.315, white);
  pipe([4.24, 0.65, 0], [4.38, 0.678, 0], 0.305, 0.291, white);
  fin(
    [
      [4.52, 0.729],
      [5.258, 2.269],
      [5.76, 2.259],
      [5.487, 0.672],
      [5.888, -0.18],
      [5.499, -0.268],
      [4.94, 0.467],
    ],
    0.127,
    red,
  );
  fin(
    [
      [5.136, 2.015],
      [5.784, 2.015],
      [5.813, 2.242],
      [5.23, 2.253],
    ],
    0.155,
    white,
  );
  box([4.666, 0.645, 0], [0.58, 0.094, 2.139], red).rotation.z = 0.087;
  pipe([5.26, 0.84, -0.265], [5.26, 0.84, 0.341], 0.164, 0.164, rubber);
  tailRotor.position.set(5.26, 0.84, 0.362);
  craft.add(tailRotor);
  for (let i = 0; i < 3; i++) {
    const mount = new THREE.Group();
    mount.rotation.z = (i * TAU) / 3;
    tailRotor.add(mount);
    box([0, 0.48, 0], [0.137, 0.938, 0.055], graphite, mount);
    box([0, 0.944, 0], [0.147, 0.146, 0.055], gold, mount);
  }
  ball([0, 0, 0.034], [0.204, 0.204, 0.168], white, tailRotor);
  pipe([-0.33, 1.013, 0], [-0.33, 1.51, 0], 0.391, 0.264, rubber);
  pipe([-0.33, 1.46, 0], [-0.33, 1.949, 0], 0.129, 0.129, steel);
  for (const s of [-1, 1])
    pipe([-0.33 + s * 0.216, 1.459, 0], [-0.33 + s * 0.334, 1.859, 0], 0.039, 0.039, rubber);
  rotor.position.set(-0.33, 1.937, 0);
  craft.add(rotor);
  ball([0, 0.047, 0], [0.372, 0.163, 0.372], red, rotor);
  for (let j = 0; j < 4; j++) {
    const blade = new THREE.Group();
    rotor.add(blade);
    blade.rotation.y = (j * TAU) / 4;
    box([2.45, 0, 0], [4.432, 0.061, 0.227], graphite, blade).rotation.x = 0.128;
    box([4.8, 0, 0], [0.28, 0.059, 0.23], gold, blade);
    pipe([0.029, 0.02, 0], [0.683, 0.014, 0], 0.105, 0.082, steel, blade);
  }
  const blur = new THREE.MeshBasicMaterial({
    color: 0x19314a,
    transparent: true,
    opacity: 0.095,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  for (const [a, b] of [
    [0.7, 4.9],
    [4.75, 4.88],
    [3.1, 3.19],
  ]) {
    const disk = add(new THREE.RingGeometry(a, b, 96), blur, [-0.33, 1.94, 0]);
    disk.rotateOnAxis(X, Math.PI * 0.5);
  }
  craft.scale.setScalar(1.02);
  return { craft, rotor, tailRotor };
}

export function aircraftPose(angle: number, scale = 1) {
  const radius = 15.43 * scale,
    depth = 4.82;
  return {
    x: Math.cos(angle) * radius,
    y: 13.85,
    z: Math.sin(angle) * depth,
    yaw: Math.atan2(2.05 * Math.cos(angle), 15.43 * Math.sin(angle)),
  };
}
