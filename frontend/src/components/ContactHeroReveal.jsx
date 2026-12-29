import { useEffect, useRef, useState } from 'react';
import { ArrowDown } from 'lucide-react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const SHIPYARD_PRIMARY =
  '/images/international-container-cargo-ship-harborfreight-transportation-shipping-ai-generative.webp';
const SHIPYARD_SM =
  '/images/international-container-cargo-ship-harborfreight-transportation-shipping-ai-generative-sm.webp';
const SHIPYARD_FALLBACK =
  '/images/international-container-cargo-ship-harborfreight-transportation-shipping-ai-generative.jpg';

export default function ContactHeroReveal({ copy, onSelectMode }) {
  const heroRef = useRef(null);
  const canvasRef = useRef(null);
  const headRef = useRef(null);
  const line2Ref = useRef(null);

  const [bgSrc, setBgSrc] = useState(SHIPYARD_PRIMARY);
  const [truckExited, setTruckExited] = useState(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  });
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const hero = heroRef.current;
    const canvas = canvasRef.current;
    const head = headRef.current;
    const line2 = line2Ref.current;
    if (!hero || !canvas || !head || !line2) return undefined;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches) {
      setTruckExited(true);
      head.style.clipPath = 'none';
      return undefined;
    }

    let renderer;
    let pmremGenerator;
    let envRT;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    } catch {
      setWebglFailed(true);
      setTruckExited(true);
      head.style.clipPath = 'none';
      return undefined;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    const scene = new THREE.Scene();
    pmremGenerator = new THREE.PMREMGenerator(renderer);
    envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;

    const camera = new THREE.PerspectiveCamera(16, 16 / 9, 1, 600);

    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(-10, 14, 12);
    scene.add(key);

    const rimL = new THREE.DirectionalLight(0x6fe0d8, 1.6);
    rimL.position.set(14, 6, -8);
    scene.add(rimL);

    scene.add(new THREE.HemisphereLight(0xbfe0ee, 0x0a1b33, 0.5));

    /* Materials */
    const paint = (color, opts = {}) =>
      new THREE.MeshPhysicalMaterial({
        color,
        metalness: 0.35,
        roughness: 0.34,
        clearcoat: 1,
        clearcoatRoughness: 0.12,
        envMapIntensity: 0.9,
        ...opts,
      });
    const std = (color, metalness, roughness) =>
      new THREE.MeshStandardMaterial({ color, metalness, roughness });

    const M = {
      green: paint(0x2b9a3d),
      navy: paint(0x10294c, { roughness: 0.45, clearcoat: 0.6 }),
      navyHi: paint(0x1d3d68),
      teal: paint(0x2a8c8c),
      glass: paint(0x0b1a2a, { metalness: 0.7, roughness: 0.06, envMapIntensity: 1.8 }),
      dark: std(0x141b25, 0.4, 0.6),
      rubber: std(0x0b0d11, 0.05, 0.88),
      chrome: std(0xd7dee3, 1, 0.22),
      alloy: std(0xaeb8c0, 0.9, 0.36),
      lamp: new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0xcfe8ff,
        emissiveIntensity: 0.7,
      }),
      tail: new THREE.MeshStandardMaterial({
        color: 0xb02a35,
        emissive: 0x7a0f18,
        emissiveIntensity: 0.6,
      }),
    };

    const truck = new THREE.Group();
    scene.add(truck);
    const body = new THREE.Group();
    truck.add(body);

    const geometries = [];
    const trackGeo = (g) => {
      geometries.push(g);
      return g;
    };

    function add(geo, mat, x = 0, y = 0, z = 0, parent = body) {
      const m = new THREE.Mesh(trackGeo(geo), mat);
      m.position.set(x, y, z);
      parent.add(m);
      return m;
    }

    const box = (w, h, d, mat, x, y, z, parent) =>
      add(new THREE.BoxGeometry(w, h, d), mat, x, y, z, parent);

    function slab(shape, depth, mat, z, bevel = 0.05) {
      const g = new THREE.ExtrudeGeometry(shape, {
        depth,
        bevelEnabled: bevel > 0,
        bevelThickness: bevel,
        bevelSize: bevel,
        bevelSegments: 4,
        curveSegments: 24,
      });
      return add(g, mat, 0, 0, z);
    }

    function poly(points) {
      const s = new THREE.Shape();
      points.forEach((p, i) => (i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])));
      s.closePath();
      return s;
    }

    /* Shipping container, x -4.4 to 8.0, corrugated walls */
    const C0 = -4.4;
    const C1 = 8.0;
    const CB = 1.42;
    const CT = 4.05;
    const prof = [];
    for (let x = C0 + 0.12; x < C1 - 0.4; x += 0.27) {
      prof.push([x, 1.22], [x + 0.11, 1.22], [x + 0.15, 1.16], [x + 0.23, 1.16]);
    }
    prof.push([C1 - 0.1, 1.22]);
    const wall = poly([
      [C0 + 0.05, -1.22],
      ...prof.map((p) => [p[0], -p[1]]),
      [C1 - 0.05, -1.22],
      [C1 - 0.05, 1.22],
      [C0 + 0.05, 1.22],
    ]);
    const wallGeo = new THREE.ExtrudeGeometry(wall, {
      depth: CT - CB - 0.1,
      bevelEnabled: false,
    });
    wallGeo.rotateX(-Math.PI / 2);
    add(wallGeo, M.navy, 0, CB + 0.05, 0);

    for (const z of [1.22, -1.22]) {
      box(C1 - C0, 0.16, 0.09, M.navyHi, (C0 + C1) / 2, CT - 0.07, z);
      box(C1 - C0, 0.18, 0.09, M.navyHi, (C0 + C1) / 2, CB + 0.08, z);
      for (const x of [C0 + 0.08, C1 - 0.08]) {
        box(0.16, CT - CB, 0.1, M.navyHi, x, (CT + CB) / 2, z);
        for (const y of [CB + 0.09, CT - 0.09]) {
          box(0.19, 0.18, 0.13, M.dark, x, y, z);
        }
      }
    }
    box(C1 - C0 - 0.34, 0.17, 0.02, M.green, 1.8, 1.96, 1.245);
    box(C1 - C0 - 0.34, 0.06, 0.02, M.teal, 1.8, 1.79, 1.245);

    const label = document.createElement('canvas');
    label.width = 2048;
    label.height = 256;
    const labelTex = new THREE.CanvasTexture(label);
    labelTex.colorSpace = THREE.SRGBColorSpace;
    labelTex.anisotropy = 8;

    function drawLabel() {
      const g = label.getContext('2d');
      g.clearRect(0, 0, 2048, 256);
      g.font = '800 160px Agoma, Plus Jakarta Sans, sans-serif';
      g.textBaseline = 'middle';
      const a = 'YAS ';
      const b = 'LOGISTICS';
      const wa = g.measureText(a).width;
      const wb = g.measureText(b).width;
      const k = Math.min(1, 2000 / (wa + wb));
      g.save();
      g.translate(1024, 132);
      g.scale(k, k);
      g.fillStyle = '#fff';
      g.fillText(a, -(wa + wb) / 2, 0);
      g.fillStyle = '#4cc75a';
      g.fillText(b, -(wa + wb) / 2 + wa, 0);
      g.restore();
      labelTex.needsUpdate = true;
    }

    const labelMat = new THREE.MeshBasicMaterial({
      map: labelTex,
      transparent: true,
      toneMapped: false,
    });
    add(new THREE.PlaneGeometry(8, 1), labelMat, 1.8, 2.96, 1.262);

    /* Trailer underframe */
    box(12.3, 0.24, 1.9, M.dark, 1.85, 1.29, 0);
    box(2.6, 0.45, 2.1, M.dark, 1.2, 0.92, 0);
    for (const z of [0.95, -0.95]) {
      box(0.16, 1.05, 0.14, M.alloy, -0.9, 0.7, z);
      box(0.42, 0.08, 0.3, M.dark, -0.9, 0.16, z);
    }
    box(0.16, 0.5, 2.3, M.dark, 7.95, 0.92, 0);
    for (const z of [1.0, -1.0]) box(0.08, 0.2, 0.28, M.tail, 8.06, 1.2, z);

    /* Tractor chassis, tank, fifth wheel */
    box(4.6, 0.3, 1.7, M.dark, -5.55, 0.92, 0);
    box(1.5, 0.12, 1.4, M.dark, -4.0, 1.22, 0);
    for (const z of [0.93, -0.93]) {
      const tank = add(
        new THREE.CylinderGeometry(0.36, 0.36, 0.62, 32),
        M.chrome,
        -6.18,
        0.75,
        z * 1.02
      );
      tank.rotation.z = Math.PI / 2;
      for (const x of [-6.34, -6.02]) {
        add(
          new THREE.TorusGeometry(0.365, 0.025, 8, 32),
          M.dark,
          x,
          0.75,
          z * 1.02
        ).rotation.y = Math.PI / 2;
      }
    }

    /* Cab: side profile extruded, facing left */
    const cab = new THREE.Shape();
    cab.moveTo(-8.15, 0.72);
    cab.lineTo(-8.18, 2.0);
    cab.lineTo(-8.02, 3.34);
    cab.quadraticCurveTo(-7.96, 3.62, -7.62, 3.63);
    cab.lineTo(-5.82, 3.66);
    cab.quadraticCurveTo(-5.7, 3.66, -5.7, 3.52);
    cab.lineTo(-5.7, 1.18);
    cab.lineTo(-6.5, 1.1);
    cab.absarc(-7.2, 0.56, 0.69, 0.66, Math.PI - 0.25, false);
    cab.closePath();
    slab(cab, 2.36, M.green, -1.18, 0.07);

    const fairing = new THREE.Shape();
    fairing.moveTo(-7.55, 3.68);
    fairing.quadraticCurveTo(-6.7, 3.78, -5.75, 4.06);
    fairing.lineTo(-5.58, 4.02);
    fairing.lineTo(-5.58, 3.68);
    fairing.closePath();
    slab(fairing, 2.2, M.green, -1.1, 0.05);
    box(0.2, 2.3, 2.1, M.dark, -5.56, 2.4, 0);

    for (const s of [1, -1]) {
      const z = s > 0 ? 1.245 : -1.27;
      slab(
        poly([
          [-7.72, 2.34],
          [-6.62, 2.34],
          [-6.62, 3.3],
          [-7.62, 3.3],
        ]),
        0.025,
        M.glass,
        z,
        0.03
      );
      slab(
        poly([
          [-8.11, 2.34],
          [-7.9, 2.34],
          [-7.83, 3.3],
          [-8.0, 3.3],
        ]),
        0.025,
        M.glass,
        z,
        0.02
      );
      slab(
        poly([
          [-6.3, 2.55],
          [-5.92, 2.55],
          [-5.92, 3.2],
          [-6.3, 3.2],
        ]),
        0.025,
        M.glass,
        z,
        0.04
      );
      const e = s * 1.262;
      box(0.025, 1.9, 0.01, M.dark, -6.52, 2.4, e);
      box(0.025, 1.9, 0.01, M.dark, -7.84, 2.4, e);
      box(0.26, 0.07, 0.05, M.chrome, -6.76, 2.14, e + s * 0.02);
      box(2.4, 0.13, 0.012, M.navy, -6.93, 1.72, e);
      box(2.4, 0.045, 0.012, M.teal, -6.93, 1.59, e);
      box(0.07, 0.07, 0.34, M.dark, -7.93, 3.12, s * 1.38);
      box(0.13, 0.86, 0.2, M.dark, -8.02, 2.72, s * 1.56);
      box(0.02, 0.72, 0.14, M.chrome, -7.945, 2.72, s * 1.56);
      box(0.09, 0.2, 0.36, M.lamp, -8.21, 1.12, s * 0.9);
      box(0.66, 0.08, 0.14, M.alloy, -6.45, 0.58, s * 1.22);
    }
    box(0.12, 1.02, 2.2, M.glass, -8.07, 2.84, 0).rotation.z = -0.12;
    for (let i = 0; i < 4; i++) box(0.05, 0.08, 1.5, M.chrome, -8.23, 1.42 + i * 0.16, 0);
    box(0.36, 0.42, 2.46, M.navy, -8.04, 0.82, 0);

    /* Wheels */
    const wheels = [];
    const R = 0.54;
    function wheel(x, z) {
      const s = Math.sign(z);
      const g = new THREE.Group();
      g.position.set(x, R, z);
      truck.add(g);
      const cyl = (r, d, mat, off, seg = 48) => {
        const m = add(
          new THREE.CylinderGeometry(r, r, d, seg),
          mat,
          0,
          0,
          s * off,
          g
        );
        m.rotation.x = Math.PI / 2;
        return m;
      };
      cyl(0.5, 0.42, M.rubber, 0);
      for (const off of [0.15, -0.15]) {
        add(new THREE.TorusGeometry(0.46, 0.08, 14, 48), M.rubber, 0, 0, s * off, g);
      }
      cyl(0.335, 0.05, M.alloy, 0.215);
      add(new THREE.TorusGeometry(0.325, 0.025, 10, 48), M.chrome, 0, 0, s * 0.245, g);
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        const hole = cyl(0.052, 0.012, M.dark, 0.243, 16);
        hole.position.x = Math.cos(a) * 0.235;
        hole.position.y = Math.sin(a) * 0.235;
        const nut = cyl(0.022, 0.05, M.chrome, 0.285, 8);
        nut.position.x = Math.cos(a + 0.39) * 0.125;
        nut.position.y = Math.sin(a + 0.39) * 0.125;
      }
      cyl(0.1, 0.11, M.chrome, 0.27);
      wheels.push(g);
    }

    for (const x of [-7.2, -4.75, -3.45, 4.45, 5.8, 7.15]) {
      for (const z of [1.07, -1.07]) wheel(x, z);
    }
    for (const x of [-4.75, -3.45, 4.45, 5.8, 7.15]) {
      for (const z of [1.08, -1.08]) {
        add(
          new THREE.TorusGeometry(0.62, 0.04, 8, 32, Math.PI * 0.72),
          M.dark,
          x,
          R,
          z
        ).rotation.z = Math.PI * 0.14;
      }
    }

    /* Fine motion trails behind the trailer */
    const tc = document.createElement('canvas');
    tc.width = 256;
    tc.height = 4;
    const tg = tc.getContext('2d');
    const lg = tg.createLinearGradient(0, 0, 256, 0);
    lg.addColorStop(0, 'rgba(255,255,255,.8)');
    lg.addColorStop(1, 'rgba(255,255,255,0)');
    tg.fillStyle = lg;
    tg.fillRect(0, 0, 256, 4);
    const trailTex = new THREE.CanvasTexture(tc);
    const trailMat = new THREE.MeshBasicMaterial({
      map: trailTex,
      transparent: true,
      depthWrite: false,
    });
    const trails = [
      [3.6, 3.2],
      [2.7, 4.8],
      [1.9, 2.6],
      [1.05, 4.0],
    ].map(([y, len], i) => {
      const m = add(new THREE.PlaneGeometry(len, 0.022), trailMat, 0, y, 0.6, truck);
      m.userData = { len, seed: i * 0.27 };
      return m;
    });

    /* Layout: the container roof always crosses the lower part of the second headline line */
    let W = 1;
    let H = 1;
    let ppu = 1;
    let startX = 30;
    let exitX = -30;
    let lift = 0;
    const CAM_H = 4.7;
    const FRONT = 1.26;
    const TOP = 4.06;

    function layout() {
      W = hero.clientWidth || 1;
      H = hero.clientHeight || 1;
      renderer.setSize(W, H, false);
      const portrait = W / H < 1;
      const isMobile = W <= 768;
      ppu = isMobile
        ? Math.min((W * 1.18) / 16.5, (H * 0.56) / 4.1)
        : Math.min((W * (portrait ? 0.93 : 0.85)) / 16.5, (H * 0.4) / 4.1);
      const roofY = head.offsetTop + line2.offsetTop + line2.offsetHeight * 0.67;
      camera.aspect = W / H;
      const d = H / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * ppu);
      camera.position.set(0, CAM_H, FRONT + d);
      camera.setViewOffset(W, H, 0, H / 2 - (TOP - CAM_H) * ppu - roofY, W, H);
      startX = W / ppu / 2 + 9.5;
      exitX = -(W / ppu / 2 + 10);
      const headMid = head.offsetTop + head.offsetHeight / 2;
      lift = TOP - (headMid - roofY) / ppu - (CB + CT) / 2;
    }

    const DELAY = 0.35;
    const PASS = 4.2;
    let t = 0;
    let last = performance.now();
    let exitedNotified = false;
    let rafId = 0;

    function frame(now) {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      t += dt;

      const p = THREE.MathUtils.clamp((t - DELAY) / PASS, 0, 1);
      const revealing = p < 1;
      const x = THREE.MathUtils.lerp(startX, exitX, p);

      truck.position.x = x;
      truck.position.y = lift;
      truck.visible = revealing;

      const roll = -x / R;
      wheels.forEach((w) => {
        w.rotation.z = roll;
      });
      body.position.y = Math.sin(t * 9) * 0.008 + Math.sin(t * 4.3) * 0.006;

      trails.forEach((m) => {
        const k = (t * 0.55 + m.userData.seed) % 1;
        m.position.x = 8.3 + m.userData.len / 2 + k * 2.2;
        m.material.opacity = Math.sin(k * Math.PI) * 0.82;
      });

      /* Physical rear-edge container clipping mask */
      const rearX = W / 2 + (x + 8.05) * ppu;
      head.style.clipPath = revealing
        ? `inset(-20% 0 -20% ${Math.max(0, rearX)}px)`
        : 'none';

      renderer.render(scene, camera);

      if (revealing) {
        rafId = requestAnimationFrame(frame);
      } else if (!exitedNotified) {
        exitedNotified = true;
        setTruckExited(true);
      }
    }

    const ro = new ResizeObserver(layout);
    ro.observe(hero);
    layout();
    drawLabel();
    if (document.fonts && document.fonts.load) {
      document.fonts
        .load('800 160px Agoma')
        .then(() => {
          drawLabel();
          layout();
        })
        .catch(() => {});
    }
    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      geometries.forEach((g) => g.dispose());
      Object.values(M).forEach((m) => m.dispose());
      labelMat.dispose();
      trailMat.dispose();
      labelTex.dispose();
      trailTex.dispose();
      envRT.dispose();
      pmremGenerator.dispose();
      renderer.dispose();
    };
  }, []);

  const handleImageError = () => {
    if (bgSrc !== SHIPYARD_FALLBACK) {
      setBgSrc(SHIPYARD_FALLBACK);
    }
  };

  return (
    <section className="ct-hero-frame" aria-label={copy.heroAria}>
      <div ref={heroRef} className="ct-hero">
        {/* Shipyard background revealed smoothly only after the truck exits */}
        <div
          className={`ct-hero__shipyard ${truckExited ? 'is-revealed' : ''}`}
          aria-hidden="true"
        >
          <img
            src={bgSrc}
            srcSet={
              bgSrc === SHIPYARD_PRIMARY
                ? `${SHIPYARD_SM} 800w, ${SHIPYARD_PRIMARY} 1600w`
                : undefined
            }
            sizes="100vw"
            alt=""
            className="ct-hero__shipyard-img"
            width="1600"
            height="1067"
            onError={handleImageError}
            loading="lazy"
            decoding="async"
          />
          <div className="ct-hero__shipyard-scrim" />
        </div>

        {/* Centered Headline (clipped by container rear edge during pass) */}
        <h1 ref={headRef} className="ct-hero__title">
          <span className="ct-hero__line">{copy.heroLine1}</span>
          <span ref={line2Ref} className="ct-hero__line">
            {copy.heroLine2Prefix}{' '}
            <em className="ct-hero__title-accent">{copy.heroLine2Accent}</em>
          </span>
        </h1>

        {/* 3D Three.js Container Lorry Canvas */}
        {!webglFailed && (
          <canvas
            ref={canvasRef}
            className="ct-hero__canvas"
            role="img"
            aria-label={copy.truckAria}
          />
        )}

        {/* CTA Buttons (appear cleanly once the lorry exits) */}
        <div className={`ct-hero__footer ${truckExited ? 'is-revealed' : ''}`}>
          <div className="ct-hero__actions">
            <a
              href="#contact-form"
              className="ct-hero__cta"
              onClick={(event) => {
                if (!onSelectMode) return;
                event.preventDefault();
                onSelectMode('quote');
              }}
            >
              <span>{copy.heroCtaQuote}</span>
              <ArrowDown size={15} aria-hidden="true" />
            </a>
            <a
              href="#contact-form"
              className="ct-hero__cta-secondary"
              onClick={(event) => {
                if (!onSelectMode) return;
                event.preventDefault();
                onSelectMode('general');
              }}
            >
              <span>{copy.heroCtaGeneral}</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
