'use client';

import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { Ticket, Town } from './borghi';
import { buildVillage } from './world/village';
import { disposeTree, TAU } from './world/kit';
import { aircraftPose, helicopter } from './world/helicopter';
import { makeTickets, shimmer, type Flying } from './world/tickets';

export type ViewAction = 'in' | 'out' | 'reset';
export interface FlightApi {
  launch: (deck: Ticket[]) => boolean;
  slow: () => boolean;
  view: (action: ViewAction) => void;
}
interface Props {
  api: RefObject<FlightApi | null>;
  town: Town;
  paused: boolean;
  ready: (fallback: boolean) => void;
  caught: (point: { x: number; y: number }) => void;
  finish: (tickets: Ticket[]) => void;
  seconds: (seconds: number) => void;
}

const D = 60,
  H = 34.6,
  elevation = 0.429;
const initialAngle = 0.425;
const startOrbit = 0.029;
const releaseSpacing = 0.448;
const clamp = THREE.MathUtils.clamp;
const ease = (v: number) => v * v * (3 - 2 * v);
const blend = THREE.MathUtils.lerp;

function fallbackAltitude(x: number, z: number) {
  if (Math.abs(x + 2.2) < 1.38 && Math.abs(z + 1.76) < 1.47) return 11.7;
  if (Math.abs(x - 2.67) < 2.41 && z < 0.68) return 8.44;
  return Math.abs(x) > 5.32 || z > 6.65 ? 4.767 : 1.5;
}

export default function FlightScene(props: Props) {
  const mount = useRef<HTMLDivElement>(null);
  const { api: apiRef, town } = props;
  const latest = useRef(props);
  useLayoutEffect(() => {
    latest.current = props;
  });

  useEffect(() => {
    const host = mount.current!;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera((2 * Math.atan(H / (2 * D)) * 180) / Math.PI, 1, 0.1, 180);
    const landscape = document.createElement('canvas');
    const canvas = document.createElement('canvas');
    landscape.className = 'village-canvas';
    canvas.className = 'flight-canvas';
    canvas.setAttribute(
      'aria-label',
      'Borgo interattivo. Trascina per ruotare, usa la rotella o due dita per lo zoom. Tocca i biglietti in volo.',
    );
    const groundLayer = landscape.getContext('2d')!;
    let renderer: THREE.WebGLRenderer | null = null;
    try {
      if (canvas.getContext('webgl2', { antialias: true, alpha: true, powerPreference: 'high-performance' })) {
        renderer = new THREE.WebGLRenderer({
          canvas,
          alpha: true,
          antialias: true,
          powerPreference: 'high-performance',
        });
      }
    } catch {
      /* Devices without GPU acceleration use the local panorama. */
    }
    const fallback = !renderer;
    host.classList.remove('has-view', 'over-label');
    const gl = renderer?.getContext();
    const info = gl?.getExtension('WEBGL_debug_renderer_info');
    const software = !!(
      info &&
      gl &&
      /swiftshader|llvmpipe|software/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL))
    );
    host.append(landscape, canvas);
    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.dampingFactor = software ? 0.374 : 0.122;
    controls.enablePan = false;
    controls.rotateSpeed = 0.52;
    controls.zoomSpeed = 0.855;
    controls.minPolarAngle = 0.22;
    controls.maxPolarAngle = Math.PI * 0.454;
    controls.target.set(0, 3.34, 0);
    if (fallback) {
      controls.minAzimuthAngle = -0.34;
      controls.maxAzimuthAngle = 0.34;
      controls.minPolarAngle = 1;
      controls.maxPolarAngle = 1.29;
    }
    const sun = new THREE.DirectionalLight(0xffedce, 3.48);
    sun.position.set(-32, 35, 21);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -26, right: 26, bottom: -24, top: 24, near: 1, far: 100 });
    sun.shadow.normalBias = 0.024;
    sun.shadow.bias = -0.000145;
    sun.shadow.radius = 1.6;
    sun.shadow.camera.updateProjectionMatrix();
    scene.add(sun, new THREE.AmbientLight(0xb9d3ff, 1.29), new THREE.HemisphereLight(0xfffaeb, 0xffb385, 0.56));
    const village = renderer ? buildVillage(town) : null;
    if (renderer && village) {
      renderer.setClearColor(0, 0);
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.shadowMap.autoUpdate = false;
      renderer.shadowMap.needsUpdate = true;
      scene.add(village.group);
    }
    const dynamics = new THREE.Group();
    scene.add(dynamics);
    const { craft, tailRotor, rotor } = helicopter();
    dynamics.add(craft);
    let packet: THREE.Group;
    let width = 1,
      height = 1,
      pixelRatio = 1,
      home = D,
      range = 1,
      modelScale = 1;
    let dirty = true,
      notified = false,
      alive = true;
    let changing = false,
      subsample = false,
      label: DOMRect | undefined;
    const markDirty = () => {
      dirty = true;
    };
    const moved = () => {
      dirty = true;
      if (notified) changing = true;
    };
    controls.addEventListener('change', moved);
    // The initial angle is also exported from this exact scene with 24% overscan.
    // Software rasterizers can reuse its static layer until the first camera move.
    // The live 3D aircraft, collision meshes and ray picking are unaffected.
    const pan = new Image(),
      heli = new Image();
    let cachedHome = software;
    const film = fallback ? canvas.getContext('2d') : null;
    if (fallback || software) {
      pan.onload = markDirty;
      pan.onerror = () => {
        cachedHome = false;
        markDirty();
      };
      pan.src = `/art/${town}-view.webp`;
    }
    if (fallback) heli.src = '/art/volo.webp';
    const cameraAxis = new THREE.Vector3(0, Math.sin(elevation), Math.cos(elevation));
    const homeEye = new THREE.Vector3();
    const resize = () => {
      if (notified && width === host.clientWidth && height === host.clientHeight) return;
      width = Math.max(1, host.clientWidth);
      height = Math.max(1, host.clientHeight);
      label = host.parentElement?.querySelector('.location')?.getBoundingClientRect();
      camera.aspect = width / height;
      const last = home;
      home = D * clamp(1.23 / camera.aspect, 1, 1.23);
      range = clamp((((camera.aspect * home * H) / D) * 0.434 - 4.838) / 15.43, 0.26, 1);
      modelScale = camera.aspect < 0.795 ? 0.648 : 1;
      controls.minDistance = fallback ? home * 0.66 : 16;
      controls.maxDistance = fallback ? home : home * 1.435;
      homeEye.copy(cameraAxis).multiplyScalar(home).add(controls.target);
      if (!notified) camera.position.copy(homeEye);
      else
        camera.position
          .sub(controls.target)
          .multiplyScalar(home / last)
          .add(controls.target);
      camera.updateProjectionMatrix();
      controls.update();
      pixelRatio = Math.min(
        Math.max(devicePixelRatio, software ? 1 : 1.35),
        2.25,
        Math.sqrt(3350000 / (width * height)),
      );
      subsample = false;
      if (renderer) {
        renderer.setPixelRatio(pixelRatio);
        renderer.setSize(width, height, false);
      } else {
        canvas.width = Math.round(width * pixelRatio);
        canvas.height = Math.round(height * pixelRatio);
      }
      landscape.width = canvas.width;
      landscape.height = canvas.height;
      markDirty();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    resize();
    document.fonts.ready.then(() => {
      if (alive) label = host.parentElement?.querySelector('.location')?.getBoundingClientRect();
    });
    let tween: { t: number; duration: number; from: THREE.Spherical; to: THREE.Spherical } | null = null;
    const cancelTween = () => {
      tween = null;
    };
    controls.addEventListener('start', cancelTween);
    const view = (action: ViewAction) => {
      const from = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
      const to = from.clone();
      if (action === 'reset') to.setFromVector3(cameraAxis.clone().multiplyScalar(home));
      else
        to.radius = clamp(
          (tween?.to.radius ?? from.radius) * (action === 'in' ? 0.812 : 1.232),
          controls.minDistance,
          controls.maxDistance,
        );
      tween = { t: 0, duration: action === 'reset' ? 0.56 : 0.252, from, to };
    };
    const pick = new THREE.Raycaster(),
      mouse = new THREE.Vector2();
    let active = false,
      captures: Ticket[] = [],
      items: Flying[] = [];
    let angle = initialAngle,
      orbitSpeed = startOrbit,
      elapsed = 0,
      slowMotion = 0;
    let down: { x: number; y: number; id: number; ticket?: Flying } | undefined;
    const atPointer = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      mouse.set(
        ((event.clientX - box.left) / box.width) * 2 - 1,
        1 - ((event.clientY - box.top) / box.height) * 2,
      );
      pick.setFromCamera(mouse, camera);
      const possible = items.filter((o) => o.base.visible && !o.done).map((o) => o.hit);
      const hit = pick.intersectObjects(possible, false)[0];
      return hit ? items[hit.object.userData.index] : undefined;
    };
    const finish = () => {
      active = false;
      down = undefined;
      if (slowMotion) latest.current.seconds(0);
      slowMotion = 0;
      canvas.style.cursor = '';
      disposeTree(packet);
      items = [];
      latest.current.finish(captures);
    };
    const pointerDown = (e: PointerEvent) => {
      down =
        e.isPrimary && e.button === 0
          ? { x: e.clientX, y: e.clientY, id: e.pointerId, ticket: active ? atPointer(e) : undefined }
          : undefined;
      if (down?.ticket) {
        // Prevent a tap on a ticket from accidentally orbiting the camera.
        e.stopImmediatePropagation();
        canvas.setPointerCapture(e.pointerId);
      }
    };
    const cancelPointer = () => {
      down = undefined;
    };
    const pointerMove = (e: PointerEvent) => {
      if (active && e.pointerType === 'mouse') canvas.style.cursor = atPointer(e) ? 'pointer' : 'crosshair';
    };
    const pointerUp = (e: PointerEvent) => {
      const start = down;
      down = undefined;
      if (
        !active ||
        !start ||
        start.id !== e.pointerId ||
        latest.current.paused ||
        Math.hypot(e.clientX - start.x, e.clientY - start.y) > 10
      )
        return;
      const item = start.ticket ?? atPointer(e);
      if (!item || item.done || !item.base.visible || captures.length >= 2) return;
      item.done = true;
      item.base.visible = false;
      captures.push(item.ticket);
      latest.current.caught({ x: e.clientX, y: e.clientY });
      if (captures.length === 2 || items.every((o) => o.done)) finish();
    };
    canvas.addEventListener('pointerdown', pointerDown, true);
    canvas.addEventListener('pointermove', pointerMove);
    canvas.addEventListener('pointerup', pointerUp);
    canvas.addEventListener('pointercancel', cancelPointer);
    apiRef.current = {
      view,
      launch(deck) {
        if (active || deck.length !== 12) return false;
        active = true;
        captures = [];
        elapsed = 0;
        packet = new THREE.Group();
        dynamics.add(packet);
        items = makeTickets(deck, packet);
        if (
          Math.abs(controls.getAzimuthalAngle()) > 0.14 ||
          Math.abs(controls.getPolarAngle() - Math.PI / 2 + elevation) > 0.12 ||
          Math.abs(controls.getDistance() - home) > 1
        )
          view('reset');
        canvas.style.cursor = 'crosshair';
        return true;
      },
      slow() {
        if (!active || slowMotion > 0) return false;
        slowMotion = 3;
        latest.current.seconds(3);
        return true;
      },
    };

    const projected = new THREE.Vector3();
    function drawPanorama() {
      if (!pan.naturalWidth) return;
      const ratio = (((1.24 * D) / controls.getDistance()) * landscape.height) / pan.naturalHeight;
      const w = ratio * pan.naturalWidth,
        h = ratio * pan.naturalHeight;
      groundLayer.clearRect(0, 0, landscape.width, landscape.height);
      groundLayer.drawImage(
        pan,
        (landscape.width - w) * 0.5 + Math.sin(controls.getAzimuthalAngle()) * w * 0.18,
        (landscape.height - h) * 0.5 + (controls.getPolarAngle() - Math.PI / 2 + elevation) * h * 0.29,
        w,
        h,
      );
      host.classList.add('has-view');
    }
    function drawSprites() {
      if (!film) return;
      film.clearRect(0, 0, canvas.width, canvas.height);
      const sprite = (
        o: THREE.Object3D,
        image: CanvasImageSource,
        w: number,
        h: number,
        sx: number,
        sy: number,
        rotation = 0,
      ) => {
        projected.copy(o.position).project(camera);
        const unit = (canvas.height * D) / (camera.position.distanceTo(o.position) * H);
        film.save();
        film.translate(((projected.x + 1) * canvas.width) / 2, ((1 - projected.y) * canvas.height) / 2);
        film.rotate(rotation);
        film.scale(sx * unit, sy * unit);
        if (w === 2) {
          film.beginPath();
          film.roundRect(-1, -h * 0.5, 2, h, 0.105);
          film.clip();
        }
        film.drawImage(image, -w * 0.5, -h * 0.5, w, h);
        film.restore();
      };
      if (heli.naturalWidth)
        sprite(craft, heli, 11.47, 6.188, modelScale * (Math.sin(angle) < 0 ? -1 : 1), modelScale);
      for (const item of items)
        if (item.base.visible) {
          const s = item.base.scale.x;
          const map = item.material.map!.image as HTMLCanvasElement;
          sprite(
            item.base,
            map,
            2,
            1.22,
            s * (0.3 + 0.7 * Math.cos(item.body.rotation.y)),
            s,
            -item.body.rotation.z,
          );
          sprite(
            item.base,
            item.light.material.map!.image as HTMLCanvasElement,
            item.light.scale.x,
            item.light.scale.y,
            0.5,
            0.5,
          );
        }
    }
    function updateFlight(dt: number) {
      const speed = active && elapsed < releaseSpacing * 11 + 0.69 ? 0.482 : startOrbit;
      orbitSpeed = blend(orbitSpeed, speed, 1 - Math.exp(-dt * 3.03));
      angle = (angle + dt * orbitSpeed) % TAU;
      const pose = aircraftPose(angle, range);
      // The portrait camera is farther away; retain a gap above the roofline.
      if (modelScale < 1) pose.y += 0.89;
      craft.position.set(pose.x, pose.y, pose.z);
      if (label) {
        camera.updateMatrixWorld();
        projected.copy(craft.position).project(camera);
        const cx = (1 + projected.x) * width * 0.5,
          cy = (1 - projected.y) * height * 0.5;
        const unit = ((height * D) / (H * camera.position.distanceTo(craft.position))) * modelScale;
        const cover =
          cx < width * 0.65 &&
          cx < label.right + 5.63 * unit &&
          cx > label.left - 5.63 * unit &&
          cy < label.bottom + 2.29 * unit &&
          cy > label.top - 2.29 * unit;
        host.classList.toggle('over-label', cover);
      }
      craft.rotation.set(0.037 * Math.sin(angle), pose.yaw, 0.032, 'YXZ');
      craft.scale.setScalar(1.018 * modelScale);
      rotor.rotation.y = (rotor.rotation.y + dt * 19.1) % TAU;
      tailRotor.rotation.z = (tailRotor.rotation.z + dt * 31.26) % TAU;
      if (!active) return;
      const flightTime = dt - 0.5 * Math.min(dt, slowMotion);
      const old = Math.ceil(slowMotion);
      slowMotion = Math.max(0, slowMotion - dt);
      if (Math.ceil(slowMotion) !== old) latest.current.seconds(Math.ceil(slowMotion));
      elapsed += dt;
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        if (item.done || elapsed < 0.46 + releaseSpacing * i) continue;
        if (!item.released) {
          item.released = true;
          item.base.visible = true;
          item.x = pose.x;
          item.z = pose.z;
        }
        item.age += flightTime;
        const p = Math.min(1, (item.age / (7.17 + (i % 4) * 0.278)) * (item.ticket.kind === 'gold' ? 1.173 : 1));
        const drift = Math.sin(Math.PI * p),
          f = ease(p);
        const endX = item.x * 0.68 + Math.sin(i * 7.75 + 2.36) * Math.min(range * 6.1, 3.876);
        const x = blend(item.x, endX, f) + Math.sin(i * 1.191 + p * 9.49) * 1.17 * drift;
        const z = blend(item.z, (i % 4) * 2.73 - 1.98, f) + Math.sin(i * 2.62 + p * 7.96) * drift * 0.73;
        const y = blend(pose.y - 1.59 * modelScale, 0.04, p) + 0.254 * drift * Math.sin(p * 14.84 + i);
        const contact = village ? village.surfaceAt(x, z) : fallbackAltitude(x, z);
        if (y - 0.5 < contact || p >= 1) {
          item.done = true;
          item.base.visible = false;
          continue;
        }
        item.base.position.set(x, y, z);
        item.base.quaternion.copy(camera.quaternion);
        const apparent = ((H / D) * camera.position.distanceTo(item.base.position)) / height;
        item.base.scale.setScalar(Math.max(0.963, apparent * 20));
        item.hit.scale.setScalar(Math.max(1, (apparent * 24) / item.base.scale.x));
        shimmer(item, item.age);
      }
      if (items.every((item) => item.done)) finish();
    }
    // Only the aircraft and the falling tickets move. When the camera rests, cache
    // the sunlit static pass in a backing canvas. Shadows are baked once per village.
    const render = () => {
      if (renderer && village) {
        const motion = changing && notified;
        if (cachedHome && (camera.position.distanceToSquared(homeEye) > 0.0001 || camera.aspect > 2.49)) {
          cachedHome = false;
          renderer.shadowMap.needsUpdate = true;
        }
        if (cachedHome) {
          village.group.visible = false;
          renderer.render(scene, camera);
          dirty = false;
          return;
        }
        host.classList.add('has-view');
        if (motion !== subsample) {
          subsample = motion;
          renderer.setPixelRatio(motion ? Math.min(software ? 0.625 : 1.15, pixelRatio) : pixelRatio);
        }
        if (motion) {
          landscape.style.visibility = 'hidden';
          village.group.visible = true;
          dynamics.visible = true;
          renderer.render(scene, camera);
        } else {
          if (dirty) {
            village.group.visible = true;
            dynamics.visible = false;
            renderer.render(scene, camera);
            groundLayer.clearRect(0, 0, landscape.width, landscape.height);
            groundLayer.drawImage(canvas, 0, 0);
            landscape.style.visibility = 'visible';
            village.group.visible = false;
            dynamics.visible = true;
            dirty = false;
          }
          renderer.render(scene, camera);
        }
      } else {
        scene.updateMatrixWorld(true);
        camera.updateMatrixWorld();
        if (dirty) {
          drawPanorama();
          dirty = false;
        }
        drawSprites();
      }
    };
    let previous = performance.now(),
      frame = 0;
    const loop = (time: number) => {
      if (!alive) return;
      frame = requestAnimationFrame(loop);
      const dt = Math.max(0, Math.min((time - previous) / 1000, 0.11));
      previous = time;
      controls.enabled = !latest.current.paused;
      if (controls.enabled || !notified || dirty) {
        if (tween) {
          tween.t += dt / tween.duration;
          const { from, to, t } = tween,
            f = ease(Math.min(1, t));
          camera.position
            .setFromSphericalCoords(
              blend(from.radius, to.radius, f),
              blend(from.phi, to.phi, f),
              blend(from.theta, to.theta, f),
            )
            .add(controls.target);
          if (t >= 1) tween = null;
        }
        controls.update();
        if (dirty) {
          host.style.setProperty('--sky-x', `${-Math.sin(controls.getAzimuthalAngle()) * 3}%`);
          host.style.setProperty('--sky-y', `${(controls.getPolarAngle() - (Math.PI / 2 - elevation)) * 38}%`);
        }
        updateFlight(controls.enabled ? dt : 0);
        render();
        changing = false;
        if (!notified) {
          notified = true;
          latest.current.ready(fallback);
        }
      }
    };
    loop(previous);
    return () => {
      alive = false;
      apiRef.current = null;
      cancelAnimationFrame(frame);
      observer.disconnect();
      pan.onload = null;
      pan.onerror = null;
      canvas.removeEventListener('pointerdown', pointerDown, true);
      canvas.removeEventListener('pointermove', pointerMove);
      canvas.removeEventListener('pointerup', pointerUp);
      canvas.removeEventListener('pointercancel', cancelPointer);
      controls.removeEventListener('start', cancelTween);
      controls.removeEventListener('change', moved);
      controls.dispose();
      disposeTree(scene);
      sun.shadow.dispose();
      renderer?.dispose();
      renderer?.forceContextLoss();
      canvas.remove();
      landscape.remove();
    };
  }, [apiRef, town]);

  return (
    <div ref={mount} className={`viewport view-${town}`}>
      <div className="sky" />
      <div className="village-rest" style={{ backgroundImage: `url(/art/${town}-view.webp)` }} />
    </div>
  );
}
