import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import * as THREE from 'three';
import { useLanguage } from '../context/LanguageContext';
import './ServicesJourney.css';

const SERVICE_SLOTS = [
  { id: 'customs', side: 'right', hash: 'customs-clearance', targetU: 0.25 },
  { id: 'road', side: 'left', hash: 'road-freight', targetU: 1.35 },
  { id: 'sea', side: 'right', hash: 'sea-freight', targetU: 2.35 },
  { id: 'air', side: 'left', hash: 'air-freight', targetU: 3.35 },
];

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const smoothstep = (t) => {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
};

function makeCanvasTexture(w, h, draw, rx = 1, ry = 1, isColor = true) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rx, ry);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createProceduralTextures() {
  const asphalt = makeCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#333e4a';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 4200; i += 1) {
        const x = Math.random() * w;
        const y = Math.random() * h;
        const v = 40 + Math.floor(Math.random() * 28);
        ctx.fillStyle = `rgb(${v},${v + 7},${v + 15})`;
        ctx.fillRect(x, y, 1.5, 1.5);
      }
      const grad = ctx.createLinearGradient(0, 0, w, 0);
      grad.addColorStop(0.18, 'rgba(20,26,32,0)');
      grad.addColorStop(0.28, 'rgba(20,26,32,0.18)');
      grad.addColorStop(0.38, 'rgba(20,26,32,0)');
      grad.addColorStop(0.62, 'rgba(20,26,32,0)');
      grad.addColorStop(0.72, 'rgba(20,26,32,0.18)');
      grad.addColorStop(0.82, 'rgba(20,26,32,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    },
    1,
    6,
    true
  );

  const concrete = makeCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#e8edf0';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 1800; i += 1) {
        const v = 224 + Math.floor(Math.random() * 18);
        ctx.fillStyle = `rgba(${v},${v + 2},${v + 4},0.5)`;
        ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
      }
      ctx.strokeStyle = 'rgba(130, 146, 158, 0.25)';
      ctx.lineWidth = 2;
      ctx.strokeRect(0, 0, w / 2, h / 2);
      ctx.strokeRect(w / 2, 0, w / 2, h / 2);
      ctx.strokeRect(0, h / 2, w / 2, h / 2);
      ctx.strokeRect(w / 2, h / 2, w / 2, h / 2);
    },
    4,
    4,
    true
  );

  const containerBrand = makeCanvasTexture(
    512,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#38a644';
      ctx.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 14) {
        ctx.fillStyle = 'rgba(12, 52, 20, 0.22)';
        ctx.fillRect(x, 0, 5, h);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
        ctx.fillRect(x + 5, 0, 3, h);
      }
      ctx.fillStyle = '#2c8a37';
      ctx.fillRect(0, 0, w, 16);
      ctx.fillRect(0, h - 18, w, 18);
      ctx.fillStyle = 'rgba(10, 27, 51, 0.88)';
      ctx.fillRect(36, 42, 166, 62);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 34px Agoma, Jost, sans-serif';
      ctx.fillText('YAS', 54, 86);
      ctx.fillStyle = '#3DAE49';
      ctx.fillRect(130, 58, 52, 10);
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.font = '600 13px Inter, sans-serif';
      ctx.fillText('LOGISTICS', 122, 85);
      ctx.fillStyle = 'rgba(255,255,255,0.72)';
      ctx.font = '600 12px monospace';
      ctx.fillText('YASU 402819 0', 36, h - 34);
    },
    1,
    1,
    true
  );

  const corrugationBump = makeCanvasTexture(
    256,
    64,
    (ctx, w, h) => {
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 12) {
        ctx.fillStyle = '#dcdcdc';
        ctx.fillRect(x, 0, 5, h);
        ctx.fillStyle = '#2a2a2a';
        ctx.fillRect(x + 5, 0, 5, h);
      }
    },
    1,
    1,
    false
  );

  return { asphalt, concrete, containerBrand, corrugationBump };
}

export default function ServicesJourney({ onActiveServiceChange }) {
  const { messages, t } = useLanguage();
  const journeyRef = useRef(null);
  const viewRef = useRef(null);
  const storyRef = useRef(null);
  const cardRefs = useRef([]);
  const railInnerRef = useRef(null);
  const railFillRef = useRef(null);
  const railLabelRef = useRef(null);
  const railSubRef = useRef(null);
  const railDotRefs = useRef([]);
  const lastActiveIdRef = useRef(null);
  const onActiveChangeRef = useRef(onActiveServiceChange);
  onActiveChangeRef.current = onActiveServiceChange;
  const [webglFailed, setWebglFailed] = useState(false);

  const services = useMemo(
    () =>
      SERVICE_SLOTS.map(({ id, side }) => {
        const entry = messages.services.items[id];
        return {
          id,
          side,
          num: entry.num,
          short: entry.short,
          phase: entry.phase,
          label: entry.label,
          headline: entry.headline,
          desc: entry.desc,
          items: entry.capabilities,
        };
      }),
    [messages]
  );

  // Keep latest translations readable inside the Three.js loop without recreating the renderer
  const railCopyRef = useRef({
    services,
    gateRelease: t('services.gateRelease'),
  });
  railCopyRef.current = {
    services,
    gateRelease: t('services.gateRelease'),
  };

  useEffect(() => {
    const activeIdx = Math.max(
      0,
      railDotRefs.current.findIndex((d) => d && d.classList.contains('is-active'))
    );
    if (railLabelRef.current && services[activeIdx]) {
      railLabelRef.current.textContent = services[activeIdx].short;
    }
    if (railSubRef.current && services[activeIdx]) {
      railSubRef.current.textContent = services[activeIdx].phase;
    }
  }, [services]);

  useEffect(() => {
    const journeyEl = journeyRef.current;
    const viewEl = viewRef.current;
    const storyEl = storyRef.current;
    if (!journeyEl || !viewEl || !storyEl) return undefined;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const readState = () => {
      const { services: activeServices, gateRelease } = railCopyRef.current;
      const totalScroll = Math.max(1, storyEl.offsetHeight);
      const bandHeight = totalScroll / activeServices.length;
      const topOffset = storyEl.getBoundingClientRect().top;
      const u = Math.max(0, Math.min(3.85, (window.innerHeight * 0.5 - topOffset) / bandHeight));

      // Subtle scroll-linked fade-in as the rounded white section rises over the existing hero
      // Stays high-opacity (0.78 -> 1) so content never washes out; reverses cleanly on scroll up
      if (reducedMotion) {
        journeyEl.style.opacity = '1';
      } else {
        const enter = smoothstep(window.scrollY / (window.innerHeight * 0.62));
        journeyEl.style.opacity = String(0.78 + enter * 0.22);
      }

      // Update live vertical progress rail
      const activeIdx = Math.min(3, Math.max(0, Math.floor(u + 0.34)));
      const jRect = journeyEl.getBoundingClientRect();
      const inJourney =
        jRect.top < window.innerHeight * 0.45 && jRect.bottom > window.innerHeight * 0.55;
      const nextActiveId = inJourney ? SERVICE_SLOTS[activeIdx].id : null;
      if (lastActiveIdRef.current !== nextActiveId) {
        lastActiveIdRef.current = nextActiveId;
        if (onActiveChangeRef.current) {
          onActiveChangeRef.current(nextActiveId);
        }
      }

      if (railInnerRef.current && railFillRef.current && railLabelRef.current && railSubRef.current) {
        railInnerRef.current.classList.toggle('is-visible', inJourney);
        railFillRef.current.style.transform = `scaleY(${clamp01(u / 3.55)})`;

        railLabelRef.current.textContent = activeServices[activeIdx].short;
        railSubRef.current.textContent =
          activeIdx === 0 && u > 0.52 ? gateRelease : activeServices[activeIdx].phase;
        railDotRefs.current.forEach((dot, idx) => {
          if (!dot) return;
          dot.classList.toggle('is-active', idx === activeIdx);
          dot.classList.toggle('is-done', idx < activeIdx);
        });
      }

      // Continuous, zero-jump cross-transition for all 4 permanently mounted content cards
      // Works identically on slow, fast, paused, and reverse scrolling with zero layout shift
      cardRefs.current.forEach((card, i) => {
        if (!card) return;
        const enterT = i === 0 ? 1 : smoothstep((u - (i - 0.18)) / 0.32);
        const exitT = i === activeServices.length - 1 ? 0 : smoothstep((u - (i + 0.82)) / 0.28);
        const alpha = reducedMotion
          ? u >= i - 0.1 && (i === activeServices.length - 1 || u < i + 0.9)
            ? 1
            : 0
          : Math.max(0, Math.min(enterT, 1 - exitT));
        const shiftY = reducedMotion ? 0 : (1 - enterT) * 14 - exitT * 14;

        card.style.opacity = alpha.toFixed(4);
        card.style.transform = `translate3d(0, ${shiftY.toFixed(2)}px, 0)`;
        card.style.pointerEvents = alpha > 0.55 ? 'auto' : 'none';
        card.setAttribute('aria-hidden', alpha > 0.1 ? 'false' : 'true');

        // Highlight key capability bullets progressively while this card is active
        const listItems = card.querySelectorAll('.sj-copy__list li');
        listItems.forEach((li, k) => {
          li.classList.toggle('is-on', u - i > 0.08 + k * 0.14);
        });
      });

      return u;
    };

    let renderer;
    let scene;
    let textures;
    let onResize;
    let observer;

    try {
      let mob = window.innerWidth <= 860;
      let A = mob ? 2.2 : 7.5;
      let W = mob ? 15 : 34;

      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.04;
      viewEl.appendChild(renderer.domElement);

      scene = new THREE.Scene();
      const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 220);

      // Architectural studio daylight rig (White approved aesthetic)
      const hemi = new THREE.HemisphereLight(0xf6f9fc, 0x8ea0b0, 0.92);
      scene.add(hemi);
      const sun = new THREE.DirectionalLight(0xfffbf4, 0.76);
      sun.castShadow = true;
      sun.shadow.mapSize.set(mob ? 1024 : 2048, mob ? 1024 : 2048);
      sun.shadow.bias = -0.0004;
      sun.shadow.normalBias = 0.025;
      Object.assign(sun.shadow.camera, {
        left: -24,
        right: 24,
        top: 24,
        bottom: -24,
        near: 2,
        far: 110,
      });
      scene.add(sun, sun.target);

      const rim = new THREE.DirectionalLight(0xd9eaf2, 0.34);
      rim.position.set(18, 24, -18);
      scene.add(rim);

      textures = createProceduralTextures();

      const mats = new Map();
      const getMat = (color, opts = {}) => {
        const key = `${color}|${opts.r ?? 0.62}|${opts.m ?? 0.1}|${opts.map?.uuid ?? ''}|${
          opts.bump?.uuid ?? ''
        }`;
        if (!mats.has(key)) {
          mats.set(
            key,
            new THREE.MeshStandardMaterial({
              color,
              roughness: opts.r ?? 0.62,
              metalness: opts.m ?? 0.1,
              map: opts.map || null,
              bumpMap: opts.bump || null,
              bumpScale: opts.bs ?? 0.025,
              side: THREE.DoubleSide,
            })
          );
        }
        return mats.get(key);
      };

      const add = (geom, color, x, y, z, parent = scene, opts) => {
        const mesh = new THREE.Mesh(geom, getMat(color, opts));
        mesh.position.set(x, y, z);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        parent.add(mesh);
        return mesh;
      };
      const box = (w, h, d, color, x, y, z, parent, opts) =>
        add(new THREE.BoxGeometry(w, h, d), color, x, y, z, parent, opts);
      const cyl = (rTop, rBot, h, color, x, y, z, parent, seg = 24, opts) =>
        add(new THREE.CylinderGeometry(rTop, rBot, h, seg), color, x, y, z, parent, opts);
      const grp = (x = 0, y = 0, z = 0, parent = scene) => {
        const g = new THREE.Group();
        g.position.set(x, y, z);
        parent.add(g);
        return g;
      };
      const flat = (pts, depth, color, y, parent, opts) => {
        const shape = new THREE.Shape(pts.map((p) => new THREE.Vector2(p[0], p[1])));
        const geom = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
        geom.rotateX(Math.PI / 2);
        return add(geom, color, 0, y, 0, parent, opts);
      };

      // Strict YAS Logistics Brand Palette (no gold/yellow)
      const NAVY = 0x0a1b33;
      const NAVY_SOFT = 0x152b48;
      const GR = 0x3dae49;
      const TL = 0x2a8c8c;
      const WH = 0xf7f9fa;
      const CONC = 0xe8edf0;
      const GY = 0xc1ccd3;
      const DK = 0x34404c;
      const TIRE = 0x181f27;
      const RIM = 0xb9c5ce;
      const GLASS = { r: 0.14, m: 0.52 };
      const ASPH = { r: 0.88, m: 0.04, map: textures.asphalt };
      const SLAB = { r: 0.9, m: 0.02, map: textures.concrete };

      const lane = (z) =>
        -A +
        2 * A * smoothstep((z - 25) / 11) -
        2 * A * smoothstep((z - 55) / 13) +
        2 * A * smoothstep((z - 84) / 13);

      const ribbon = (z0, z1, width, color, y, off = 0, opts) => {
        const verts = [];
        const uvs = [];
        const indices = [];
        const n = Math.ceil((z1 - z0) * 4);
        for (let i = 0; i <= n; i += 1) {
          const z = z0 + ((z1 - z0) * i) / n;
          const dx = lane(z + 0.1) - lane(z - 0.1);
          const len = Math.hypot(dx, 0.2);
          const nx = 0.2 / len;
          const nz = -dx / len;
          const x = lane(z) + off * nx;
          verts.push(
            x - (nx * width) / 2,
            y,
            z + off * nz - (nz * width) / 2,
            x + (nx * width) / 2,
            y,
            z + off * nz + (nz * width) / 2
          );
          uvs.push(0, i / n, 1, i / n);
          if (i < n) {
            const a = i * 2;
            indices.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
          }
        }
        const geom = new THREE.BufferGeometry();
        geom.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
        geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
        geom.setIndex(indices);
        geom.computeVertexNormals();
        const mesh = add(geom, color, 0, 0, 0, scene, opts);
        mesh.castShadow = false;
        return mesh;
      };

      const buildContainer = (parent, w, h, d, color, yBase, branded = false) => {
        const cg = grp(0, yBase + h / 2, 0, parent);
        const bodyMat = branded
          ? {
              r: 0.42,
              m: 0.28,
              map: textures.containerBrand,
              bump: textures.corrugationBump,
              bs: 0.03,
            }
          : { r: 0.45, m: 0.25, bump: textures.corrugationBump, bs: 0.02 };
        box(w, h, d, branded ? 0xffffff : color, 0, 0, 0, cg, bodyMat);
        [-w / 2, w / 2].forEach((sx) =>
          [-h / 2, h / 2].forEach((sy) =>
            [-d / 2, d / 2].forEach((sz) =>
              box(0.14, 0.14, 0.14, NAVY, sx * 0.98, sy * 0.96, sz * 0.98, cg, {
                r: 0.4,
                m: 0.5,
              })
            )
          )
        );
        [-w * 0.22, -w * 0.08, w * 0.08, w * 0.22].forEach((lx) =>
          cyl(0.022, 0.022, h * 0.88, RIM, lx, 0, -d / 2 - 0.02, cg, 8, { r: 0.35, m: 0.72 })
        );
        return cg;
      };

      const buildYASLorry = (parent, wheelsArr) => {
        const tg = grp(0, 0, 0, parent);
        [-0.42, 0.42].forEach((x) =>
          box(0.14, 0.18, 4.9, NAVY, x, 0.5, 0.05, tg, { r: 0.5, m: 0.4 })
        );
        box(1.32, 0.12, 4.85, NAVY_SOFT, 0, 0.58, 0, tg);
        [-0.58, 0.58].forEach((x) => {
          box(0.24, 0.24, 0.85, RIM, x, 0.42, 0.92, tg, { r: 0.35, m: 0.65 });
          box(0.06, 0.12, 1.45, GY, x * 1.06, 0.42, -0.25, tg);
        });
        const cWrap = grp(0, 0, -0.78, tg);
        buildContainer(cWrap, 1.42, 1.42, 3.35, GR, 0.64, true);

        box(1.38, 1.32, 1.24, WH, 0, 1.24, 1.84, tg, { r: 0.32, m: 0.12 });
        box(1.32, 0.22, 0.75, WH, 0, 1.96, 1.56, tg, { r: 0.34, m: 0.1 });
        box(1.38, 0.14, 1.26, GR, 0, 0.94, 1.84, tg);
        box(1.24, 0.48, 0.06, 0x5c8fa3, 0, 1.56, 2.46, tg, GLASS);
        [-0.7, 0.7].forEach((x) => box(0.04, 0.42, 0.58, 0x5c8fa3, x, 1.55, 1.98, tg, GLASS));
        [-0.82, 0.82].forEach((x) => {
          box(0.06, 0.32, 0.12, NAVY, x, 1.52, 2.28, tg);
          box(0.14, 0.04, 0.04, NAVY, x * 0.9, 1.62, 2.28, tg);
        });
        box(0.92, 0.38, 0.06, NAVY, 0, 0.96, 2.47, tg);
        [0.86, 0.96, 1.06].forEach((y) => box(0.84, 0.03, 0.08, RIM, 0, y, 2.48, tg));
        box(1.44, 0.22, 0.18, NAVY_SOFT, 0, 0.62, 2.48, tg);
        [-0.52, 0.52].forEach((x) => box(0.24, 0.1, 0.06, 0xe8f4f8, x, 0.76, 2.49, tg));

        [-0.68, 0.68].forEach((x) =>
          [-1.92, -1.16, 0.62, 1.98].forEach((z) => {
            const wGrp = grp(x, 0.34, z, tg);
            const tire = cyl(0.34, 0.34, 0.24, TIRE, 0, 0, 0, wGrp, 20, { r: 0.9, m: 0.04 });
            tire.rotation.z = Math.PI / 2;
            const rimCap = cyl(0.18, 0.18, 0.255, RIM, 0, 0, 0, wGrp, 14, { r: 0.3, m: 0.78 });
            rimCap.rotation.z = Math.PI / 2;
            wheelsArr.push(wGrp);
          })
        );
        return tg;
      };

      // 1. ROAD FREIGHT ENVIRONMENT (z: 20.5 -> 61.5)
      ribbon(20.5, 61.5, 9.2, 0xeef2ed, -0.15, 0, { r: 0.95, m: 0 });
      ribbon(20.5, 61.5, 6.4, 0xe1e8e0, -0.1, 0, { r: 0.95, m: 0 });
      [-1.58, 1.58].forEach((o) => ribbon(20.5, 61.5, 0.26, GY, 0.012, o, { r: 0.82, m: 0.04 }));
      ribbon(20.5, 61.5, 2.95, 0xffffff, 0.002, 0, ASPH);
      [-1.25, 1.25].forEach((o) => ribbon(20.5, 61.5, 0.075, WH, 0.025, o));
      for (let z = 22; z < 60; z += 1.65) ribbon(z, z + 0.82, 0.095, WH, 0.032);

      for (let z = 25.5; z < 59; z += 2.4) {
        const side = (Math.floor(z * 7) % 2) ? 1 : -1;
        const x = lane(z) + side * 3.0;
        cyl(0.08, 0.11, 0.56, 0x6f6257, x, 0.25, z, scene, 10, { r: 0.92, m: 0 });
        cyl(0, 0.62, 0.98, 0x41705d, x, 0.98, z, scene, 12, { r: 0.88, m: 0 });
        cyl(0, 0.44, 0.74, 0x528871, x, 1.44, z, scene, 12, { r: 0.86, m: 0 });
        const bx = lane(z) - side * 2.04;
        box(0.09, 0.46, 0.09, WH, bx, 0.2, z);
        box(0.1, 0.08, 0.1, TL, bx, 0.36, z);
      }

      // 2. SEA FREIGHT HARBOUR & WATER (z: 60 -> 92)
      const waterWidth = mob ? 18 : 38;
      const waterSeg = mob ? 32 : 48;
      const waterGeom = new THREE.PlaneGeometry(waterWidth, 32, waterSeg, waterSeg);
      waterGeom.rotateX(-Math.PI / 2);
      const waterMesh = add(waterGeom, 0x4b90a4, 0, -0.25, 76, scene, { r: 0.22, m: 0.24 });
      waterMesh.castShadow = false;
      const waterBase = waterGeom.attributes.position.array.slice();

      box(waterWidth, 0.7, 3.6, CONC, 0, -0.22, 60.2, scene, SLAB);
      box(waterWidth, 0.16, 0.28, NAVY, 0, 0.16, 61.92);
      for (let x = -waterWidth / 2 + 2.2; x <= waterWidth / 2 - 2.2; x += 3.8) {
        box(0.45, 0.42, 0.16, TIRE, x, -0.02, 62.08);
        if (Math.abs(x - lane(60)) > 2.4) {
          cyl(0.14, 0.17, 0.28, NAVY_SOFT, x, 0.28, 61.55, scene, 12);
        }
      }
      const quayFoam = box(waterWidth, 0.03, 0.38, 0xeef5f7, 0, -0.2, 62.28, scene, {
        r: 0.9,
        m: 0,
      });
      quayFoam.castShadow = false;

      [-2.75, 2.75].forEach((o, k) => {
        for (let i = 0; i < 3; i += 1) {
          const sg = grp(lane(58) + o * 1.65, 0, 59.65);
          buildContainer(sg, 1.24, 0.66, 2.2, [GR, NAVY, TL][(i + k) % 3], 0.12 + i * 0.68, false);
        }
      });

      const buildHarborCrane = (cx, cz, scale = 1) => {
        const cr = grp(cx, 0.12, cz);
        cr.scale.setScalar(scale);
        [-1.2, 1.2].forEach((x) => {
          box(0.24, 4.6, 0.26, TL, x, 2.3, 0.5, cr);
          box(0.24, 4.6, 0.26, TL, x, 2.3, -0.5, cr);
          box(0.16, 0.16, 1.0, NAVY_SOFT, x, 1.5, 0, cr);
          box(0.16, 0.16, 1.0, NAVY_SOFT, x, 3.2, 0, cr);
        });
        box(3.0, 0.34, 1.25, NAVY, 0, 4.65, 0, cr);
        box(1.1, 0.62, 1.15, WH, -0.3, 5.1, -0.1, cr);
        box(0.28, 0.24, 5.8, TL, 0, 4.25, 2.1, cr);
        box(0.45, 0.24, 0.45, NAVY, 0, 4.02, 2.9, cr);
        [-0.14, 0.14].forEach((cx2) => cyl(0.018, 0.018, 1.8, DK, cx2, 3.1, 2.9, cr, 6));
        box(0.75, 0.12, 0.32, GR, 0, 2.15, 2.9, cr);
      };
      buildHarborCrane(lane(60) - (mob ? 3.9 : 6.4), 60.5, mob ? 0.72 : 1);
      if (!mob) buildHarborCrane(lane(60) + 7.2, 60.5, 0.86);

      // 3. AIR FREIGHT AIRPORT & RUNWAY (z: 91 -> 124)
      box(waterWidth, 0.66, 2.4, GY, 0, -0.22, 91.5, scene, SLAB);
      box(waterWidth, 0.34, 32, CONC, 0, -0.2, 107.8, scene, SLAB);
      box(waterWidth, 0.06, 0.38, TL, 0, 0.04, 90.8);

      ribbon(92, 106.5, 4.1, 0xffffff, 0.002, 0, ASPH);
      [-1.85, 1.85].forEach((o) => ribbon(92, 106.5, 0.08, WH, 0.026, o));
      [-1.32, -0.82, -0.32, 0.32, 0.82, 1.32].forEach((o) =>
        ribbon(92.4, 93.8, 0.22, WH, 0.03, o)
      );
      for (let z = 95; z < 105.8; z += 1.85) ribbon(z, z + 0.96, 0.14, WH, 0.032);
      for (let z = 107.5; z < 122; z += 1.55) ribbon(z, z + 0.68, 0.11, TL, 0.03);
      for (let z = 93; z <= 106; z += 2.6) {
        [-2.12, 2.12].forEach((o) => {
          const light = cyl(0.06, 0.06, 0.08, TL, lane(z) + o, 0.04, z, scene, 8);
          light.castShadow = false;
        });
      }

      const tx = lane(100) + (mob ? -4.3 : -6.9);
      box(3.9, 1.72, 5.8, WH, tx, 0.86, 98.4);
      box(4.4, 0.28, 6.2, NAVY, tx, 1.82, 98.4);
      box(0.08, 0.86, 5.0, 0x6ea5b5, tx + 1.96, 0.78, 98.4, scene, GLASS);
      box(0.14, 0.16, 5.2, GR, tx + 1.99, 1.48, 98.4);
      for (let mz = 96.4; mz <= 100.4; mz += 1.0) {
        box(0.1, 0.88, 0.06, NAVY, tx + 1.98, 0.78, mz, scene);
      }
      cyl(0.28, 0.46, 3.3, GY, tx, 1.65, 104, scene, 18);
      cyl(0.92, 0.64, 0.62, 0x6ea5b5, tx, 3.45, 104, scene, 18, GLASS);
      cyl(1.02, 0.94, 0.18, NAVY, tx, 3.82, 104, scene, 18);
      cyl(0.04, 0.04, 0.7, RIM, tx, 4.2, 104, scene, 8);
      const tug = grp(tx + 3.0, 0, 96.8);
      box(0.56, 0.34, 0.92, GR, 0, 0.24, 0, tug);
      box(0.52, 0.28, 0.44, WH, 0, 0.48, 0.14, tug);
      box(0.46, 0.18, 0.04, 0x6ea5b5, 0, 0.5, 0.37, tug, GLASS);

      const clouds = [
        [-1, 111],
        [1, 116],
        [-0.55, 121],
      ].map(([s, z]) => {
        const g = grp(lane(z) + s * 5.2, 2.8, z);
        [
          [0, 0, 1.05],
          [0.95, -0.1, 0.72],
          [-0.95, -0.14, 0.62],
        ].forEach(([x, y, r]) => {
          const m = add(new THREE.SphereGeometry(r, 18, 12), 0xffffff, x, y, 0, g, {
            r: 0.96,
            m: 0,
          });
          m.castShadow = false;
        });
        g.scale.y = 0.54;
        return g;
      });

      // 4. CUSTOMS CLEARANCE DIORAMA (z = 12 — NO road through inspection bay)
      const C = grp(-A, 0, 12);
      if (mob) C.scale.setScalar(0.72);
      box(13.8, 0.48, 13.8, CONC, 0, -0.26, 0, C, SLAB);
      box(13.9, 0.1, 13.9, GY, 0, -0.46, 0, C);

      const exitPad = grp(-A, 0, 18.8);
      box(mob ? 3.5 : 4.6, 0.36, 4.4, CONC, 0, -0.2, 0, exitPad, SLAB);
      box(mob ? 2.1 : 2.95, 0.04, 4.4, 0xffffff, 0, 0, 0, exitPad, ASPH);

      box(5.2, 0.06, 11.4, DK, 0, 0, -0.2, C, { r: 0.86, m: 0.04 });
      [-2.36, 2.36].forEach((x) => box(0.08, 0.075, 10.6, WH, x, 0.01, -0.2, C));
      [-5.3, 5.1].forEach((z) => box(4.8, 0.075, 0.08, WH, 0, 0.01, z, C));

      [-1.95, 1.95].forEach((x) => {
        box(0.4, 4.0, 0.62, WH, x, 2.0, 0.6, C);
        box(0.46, 0.2, 0.72, NAVY, x, 0.1, 0.6, C);
      });
      box(4.32, 0.48, 0.72, NAVY, 0, 4.05, 0.6, C);
      box(4.36, 0.1, 0.76, TL, 0, 4.32, 0.6, C);
      const beam = box(3.45, 3.1, 0.06, TL, 0, 1.85, 0.6, C);
      beam.castShadow = false;
      beam.material = new THREE.MeshBasicMaterial({
        color: 0x38c0c0,
        transparent: true,
        opacity: 0.24,
      });

      box(3.2, 1.9, 3.2, WH, 4.4, 0.95, -3.2, C);
      box(3.55, 0.24, 3.55, NAVY, 4.4, 2.0, -3.2, C);
      box(2.3, 0.78, 0.08, 0x6ea5b5, 4.4, 1.08, -1.58, C, GLASS);
      box(3.22, 0.12, 0.08, GR, 4.4, 1.62, -1.57, C);
      box(0.75, 0.34, 0.75, GY, 4.4, 2.26, -3.5, C);

      box(2.55, 0.14, 1.38, 0xa8927a, 4.1, 1.0, 1.0, C, { r: 0.82, m: 0.02 });
      [3.05, 5.15].forEach((x) => box(0.12, 1.0, 1.15, DK, x, 0.5, 1.0, C));
      box(0.84, 0.54, 0.08, NAVY, 4.1, 1.36, 0.42, C);
      box(0.72, 0.42, 0.02, TL, 4.1, 1.36, 0.47, C);
      const docs = [3.35, 4.1, 4.85].map((x) => {
        box(0.54, 0.04, 0.74, WH, x, 1.09, 1.0, C);
        return box(0.24, 0.055, 0.24, GR, x, 1.13, 1.16, C);
      });

      const addPerson = (x, z, col) => {
        cyl(0.2, 0.26, 0.92, col, x, 0.65, z, C, 14);
        add(new THREE.SphereGeometry(0.2, 14, 10), 0xc99a7a, x, 1.34, z, C);
      };
      addPerson(4.1, 2.38, NAVY);
      const officer = grp(2.05, 0, -2.5, C);
      cyl(0.2, 0.26, 0.92, TL, 0, 0.65, 0, officer, 14);
      add(new THREE.SphereGeometry(0.2, 14, 10), 0xc99a7a, 0, 1.34, 0, officer);

      for (let i = 0; i < 5; i += 1) {
        box(
          0.92,
          0.72,
          0.92,
          0xc3aa89,
          3.2 + (i % 3) * 0.98,
          0.36 + (i > 2 ? 0.72 : 0),
          4.05,
          C,
          { r: 0.88, m: 0 }
        );
      }

      box(0.36, 1.12, 0.36, DK, 2.1, 0.56, 5.7, C);
      const gateLight = box(0.22, 0.22, 0.22, NAVY_SOFT, 2.1, 1.2, 5.7, C);
      gateLight.material = new THREE.MeshStandardMaterial({
        color: NAVY_SOFT,
        roughness: 0.35,
        metalness: 0.15,
      });
      const arm = grp(2.1, 1.0, 5.7, C);
      box(4.2, 0.14, 0.14, GR, -2.1, 0, 0, arm);
      box(0.68, 0.15, 0.15, WH, -3.1, 0, 0, arm);

      // 5. CONTINUOUS VEHICLES (single YAS lorry from Customs -> Road)
      const wheels = [];
      const truck = buildYASLorry(scene, wheels);

      const ship = grp();
      const hull = [
        [-1.36, -4.0],
        [1.36, -4.0],
        [1.48, 2.1],
        [0, 4.55],
        [-1.48, 2.1],
      ];
      flat(hull, 0.78, NAVY, 0.78, ship, { r: 0.48, m: 0.22 });
      flat(hull, 0.2, 0x9b453a, 0.14, ship, { r: 0.65, m: 0.1 });
      flat(hull, 0.08, GY, 0.86, ship);
      for (let i = 0; i < 36; i += 1) {
        const row = i % 3;
        const col = Math.floor(i / 3) % 6;
        const tier = Math.floor(i / 18);
        box(
          0.72,
          0.46,
          0.76,
          [GR, TL, WH, NAVY, 0x8e9da8][(i * 3 + tier) % 5],
          (row - 1) * 0.78,
          1.11 + tier * 0.47,
          -1.6 + col * 0.82,
          ship,
          { r: 0.48, m: 0.22, bump: textures.corrugationBump, bs: 0.015 }
        );
      }
      box(2.14, 1.56, 0.96, WH, 0, 1.58, -2.9, ship);
      box(2.44, 0.28, 0.76, DK, 0, 2.46, -2.9, ship);
      box(2.0, 0.26, 0.06, 0x6ea5b5, 0, 2.04, -2.4, ship, GLASS);
      cyl(0.05, 0.06, 0.95, RIM, 0, 2.96, -2.85, ship, 8);
      cyl(0.22, 0.28, 0.86, GR, 0, 2.86, -3.45, ship, 18);
      cyl(0.23, 0.23, 0.16, NAVY, 0, 3.28, -3.45, ship, 18);
      const wake = [1, 2, 3].map((i) =>
        flat(
          [
            [-0.52 - i * 0.34, -4.1 - i],
            [0, -3.8 - i * 0.72],
            [0.52 + i * 0.34, -4.1 - i],
            [0, -4.1 - i * 0.78],
          ],
          0.02,
          WH,
          -0.1,
          ship
        )
      );

      const plane = grp();
      cyl(0.56, 0.56, 5.1, WH, 0, 1.05, 0, plane, 24, { r: 0.32, m: 0.22 }).rotation.x =
        Math.PI / 2;
      add(new THREE.SphereGeometry(0.56, 20, 14), WH, 0, 1.05, 2.55, plane, {
        r: 0.32,
        m: 0.22,
      }).scale.z = 1.75;
      box(0.56, 0.16, 0.18, 0x456b7c, 0, 1.32, 2.98, plane, GLASS);
      const tailCone = cyl(0.56, 0.12, 1.72, WH, 0, 1.05, -3.4, plane, 20);
      tailCone.rotation.x = Math.PI / 2;
      flat(
        [
          [-4.55, -1.28],
          [0, 1.06],
          [4.55, -1.28],
          [4.55, -1.78],
          [0, -0.62],
          [-4.55, -1.78],
        ],
        0.12,
        GY,
        1.05,
        plane
      );
      [-4.55, 4.55].forEach((wx) => box(0.08, 0.56, 0.42, GR, wx, 1.32, -1.56, plane));
      flat(
        [
          [-1.82, -4.18],
          [0, -2.96],
          [1.82, -4.18],
          [0, -3.68],
        ],
        0.1,
        GY,
        1.2,
        plane
      );
      box(0.12, 1.62, 0.98, GR, 0, 2.08, -3.58, plane);
      [-2.42, -1.24, 1.24, 2.42].forEach((x) => {
        const z = 0.34 - Math.abs(x) * 0.45;
        cyl(0.24, 0.2, 0.94, NAVY, x, 0.66, z, plane, 16, {
          r: 0.38,
          m: 0.45,
        }).rotation.x = Math.PI / 2;
        cyl(0.16, 0.16, 0.1, TIRE, x, 0.66, z + 0.45, plane, 12).rotation.x = Math.PI / 2;
      });
      [-0.575, 0.575].forEach((x) => box(0.02, 0.14, 4.7, TL, x, 1.05, 0, plane));
      const gearGrp = grp(0, 0, 0, plane);
      [
        [0, 2.25],
        [-0.85, -0.5],
        [0.85, -0.5],
      ].forEach(([gx, gz]) => {
        cyl(0.04, 0.04, 0.72, RIM, gx, 0.42, gz, gearGrp, 8);
        const gw = cyl(0.16, 0.16, 0.1, TIRE, gx, 0.16, gz, gearGrp, 10);
        gw.rotation.z = Math.PI / 2;
      });

      const planeShadow = add(new THREE.CircleGeometry(1.85, 22), 0x0a1b33, 0, 0.04, 0, scene);
      planeShadow.rotation.x = -Math.PI / 2;
      planeShadow.material = new THREE.MeshBasicMaterial({
        color: 0x0a1b33,
        transparent: true,
        opacity: 0.16,
        depthWrite: false,
      });
      planeShadow.castShadow = false;

      // Progress trail starts at exit gate (z = 20.5) — NEVER through customs bay
      const trail = ribbon(20.5, 122, 0.16, GR, 0.065);

      let dirty = true;
      let u = readState();
      let shown = -1;
      let isInView = true;

      const resize = () => {
        mob = window.innerWidth <= 860;
        W = mob ? 15 : 34;
        const w = viewEl.clientWidth || window.innerWidth;
        const h = viewEl.clientHeight || window.innerHeight;
        const H = (W * h) / Math.max(1, w);
        renderer.setSize(w, h);
        Object.assign(camera, { left: -W / 2, right: W / 2, top: H / 2, bottom: -H / 2 });
        camera.updateProjectionMatrix();
        dirty = true;
      };

      onResize = () => resize();
      resize();
      window.addEventListener('resize', onResize, { passive: true });

      observer = new IntersectionObserver(
        ([entry]) => {
          isInView = entry.isIntersecting;
          if (isInView) dirty = true;
        },
        { rootMargin: '200px 0px' }
      );
      observer.observe(journeyEl);

      renderer.setAnimationLoop(() => {
        const target = readState();
        if (!isInView && !dirty) return;
        u += reducedMotion ? target - u : (target - u) * 0.095;
        if (!dirty && Math.abs(u - shown) < 0.0004) return;
        shown = u;
        dirty = false;

        const cz = u * 30;
        let z;
        if (u < 0.52) {
          z = 11.4;
        } else if (u < 0.78) {
          const t = smoothstep((u - 0.52) / 0.26);
          z = 11.4 + t * (26.5 - 11.4);
        } else {
          z = Math.max(26.5, cz + 4 * Math.sin(2 * Math.PI * (u - 0.5)));
        }

        const x = lane(z);
        const yaw = Math.atan2(lane(z + 0.5) - lane(z - 0.5), 1);
        const vScale = mob ? 0.74 : 1;

        [
          [truck, 0, 61.2],
          [ship, 61.2, 91.5],
          [plane, 91.5, 999],
        ].forEach(([v, a, b]) => {
          v.visible = z >= a && z < b;
          v.position.set(x, 0, z);
          v.rotation.set(0, yaw, 0);
          const fade = a === 0 ? 1 : smoothstep(Math.min((z - a) / 2.2, (b - z) / 2.2));
          const fadeOut = b > 900 ? 1 : smoothstep((b - z) / 2.2);
          v.scale.setScalar(vScale * Math.max(0.08, Math.min(fade, fadeOut)));
        });

        const lift = smoothstep((z - 98.5) / 10.5);
        plane.position.y = lift * 3.8;
        plane.rotation.x = -Math.sin(lift * Math.PI) * 0.19;
        plane.rotation.order = 'YXZ';
        gearGrp.scale.y = Math.max(0.01, 1 - smoothstep((z - 101) / 3.2));
        planeShadow.visible = plane.visible;
        planeShadow.position.set(x, 0.045, z);
        planeShadow.scale.setScalar(vScale * (1 + lift * 0.85));
        planeShadow.material.opacity = Math.max(0.02, 0.18 * (1 - lift * 0.82));

        wheels.forEach((w) => {
          w.rotation.x = z * 3;
        });

        const trailFrac = clamp01((z - 20.5) / 101.5);
        trail.geometry.setDrawRange(0, Math.floor(trailFrac * 406) * 6);

        const pos = waterGeom.attributes.position;
        for (let i = 0; i < pos.count; i += 1) {
          pos.setY(
            i,
            Math.sin(waterBase[i * 3] * 1.2 + u * 14) * 0.06 +
              Math.cos(waterBase[i * 3 + 2] * 1.05 + u * 11) * 0.06
          );
        }
        pos.needsUpdate = true;
        waterGeom.computeVertexNormals();

        wake.forEach((w, i) => {
          w.scale.x = 1 + 0.14 * Math.sin(u * 28 + i);
        });

        clouds.forEach((c, i) => {
          c.position.x = lane(c.position.z) + [-5, 5, -3][i] + Math.sin(u * 3 + i) * 1.0;
        });

        const q = smoothstep(u / 0.56);
        beam.position.z = -2.3 + ((q * 2.5) % 1) * 4.8;
        beam.visible = u < 0.58;
        officer.position.set(2.05, 0, -2.5 + q * 3.8);
        docs.forEach((d, i) => {
          d.visible = q > 0.22 + i * 0.24;
        });
        const gateOpen = smoothstep((u - 0.44) / 0.14);
        arm.rotation.z = -gateOpen * 1.32;
        gateLight.material.color.setHex(gateOpen > 0.5 ? GR : NAVY_SOFT);

        // Anchor initial camera framing on the Customs diorama (z = 12) so there is zero
        // empty white gap at the top (especially on mobile), then blend into cz = u * 30.
        const customsHold = 1 - smoothstep((u - 0.12) / 0.48);
        const lookBase = Math.max(cz, 12 * customsHold);
        const look =
          lookBase +
          (mob ? ((W * (viewEl.clientHeight || 1)) / Math.max(1, viewEl.clientWidth)) * 0.25 : 0);
        camera.position.set(0, 40, look + 30);
        camera.lookAt(0, 0, look);
        sun.position.set(-14, 30, lookBase + 8);
        sun.target.position.set(0, 0, lookBase);
        renderer.render(scene, camera);
      });
    } catch {
      setWebglFailed(true);
      const onScroll = () => readState();
      window.addEventListener('scroll', onScroll, { passive: true });
      readState();
      return () => window.removeEventListener('scroll', onScroll);
    }

    return () => {
      if (observer) observer.disconnect();
      if (onResize) window.removeEventListener('resize', onResize);
      if (renderer) {
        renderer.setAnimationLoop(null);
      }
      if (scene) {
        scene.traverse((obj) => {
          if (obj.geometry) obj.geometry.dispose();
          if (obj.material) {
            if (Array.isArray(obj.material)) {
              obj.material.forEach((m) => m.dispose());
            } else {
              obj.material.dispose();
            }
          }
        });
      }
      if (textures) {
        Object.values(textures).forEach((tex) => tex.dispose());
      }
      if (renderer) {
        renderer.dispose();
        if (renderer.domElement.parentNode === viewEl) {
          viewEl.removeChild(renderer.domElement);
        }
      }
    };
  }, []);

  return (
    <section
      ref={journeyRef}
      className={`sj${webglFailed ? ' sj--fallback' : ''}`}
      aria-label={t('services.journeyAria')}
    >
      <div className="sj-rail" aria-hidden="true">
        <div className="sj-rail__inner" ref={railInnerRef}>
          <span className="sj-rail__label" ref={railLabelRef}>
            {services[0].short}
          </span>
          <span className="sj-rail__sub" ref={railSubRef}>
            {services[0].phase}
          </span>
          <div className="sj-rail__track">
            <div className="sj-rail__fill" ref={railFillRef} />
          </div>
          <div className="sj-rail__dots">
            {services.map((svc, idx) => (
              <span
                key={svc.id}
                ref={(el) => {
                  railDotRefs.current[idx] = el;
                }}
                className={`sj-rail__dot${idx === 0 ? ' is-active' : ''}`}
              />
            ))}
          </div>
        </div>
      </div>

      {!webglFailed && (
        <div
          ref={viewRef}
          className="sj-view"
          dir="ltr"
          role="img"
          aria-label={t('services.canvasAria')}
        />
      )}

      {/* Single sticky overlay plane: all 4 cards remain mounted at stable coordinates */}
      {!webglFailed && (
        <div className="sj-overlay">
          {services.map(({ id, side, num, label, headline, desc, items }, idx) => (
            <article
              key={id}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              className={`sj-copy sj-copy--${side}`}
              style={{ opacity: idx === 0 ? 1 : 0 }}
              aria-label={label}
            >
              <p className="sj-copy__meta">
                <span className="sj-copy__rule" aria-hidden="true" />
                <span className="sj-copy__num">{num}</span>
                <span>{label}</span>
              </p>
              <h2 className="sj-copy__title">{headline}</h2>
              <p className="sj-copy__desc">{desc}</p>
              <p className="sj-copy__subhead">{t('services.keyCapabilities')}</p>
              <ul className="sj-copy__list">
                {items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <div className="sj-copy__actions">
                <Link
                  to={`/contact?service=${id}&mode=quote#contact-form`}
                  className="sj-copy__cta"
                >
                  <span>{t('services.requestQuote')}</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Pure scroll-track spacer driving Three.js camera, vehicles & card cross-transitions */}
      <div ref={storyRef} className="sj-story" aria-hidden={!webglFailed}>
        {!webglFailed &&
          SERVICE_SLOTS.map(({ id, hash, targetU }) => (
            <span
              key={id}
              id={hash}
              className="sj-anchor"
              style={{ top: `${(targetU / SERVICE_SLOTS.length) * 100}%` }}
              aria-hidden="true"
            />
          ))}
        {webglFailed &&
          services.map(({ id, side, num, label, headline, desc, items }) => {
            const slot = SERVICE_SLOTS.find((s) => s.id === id);
            return (
              <article
                key={id}
                id={slot?.hash}
                className={`sj-copy sj-copy--fallback sj-copy--${side}`}
              >
                <p className="sj-copy__meta">
                  <span className="sj-copy__rule" aria-hidden="true" />
                  <span className="sj-copy__num">{num}</span>
                  <span>{label}</span>
                </p>
                <h2 className="sj-copy__title">{headline}</h2>
                <p className="sj-copy__desc">{desc}</p>
                <p className="sj-copy__subhead">{t('services.keyCapabilities')}</p>
                <ul className="sj-copy__list">
                  {items.map((item) => (
                    <li key={item} className="is-on">
                      {item}
                    </li>
                  ))}
                </ul>
                <div className="sj-copy__actions">
                  <Link
                    to={`/contact?service=${id}&mode=quote#contact-form`}
                    className="sj-copy__cta"
                  >
                    <span>{t('services.requestQuote')}</span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                </div>
              </article>
            );
          })}
      </div>
    </section>
  );
}
