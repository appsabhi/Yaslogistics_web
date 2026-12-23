import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import * as THREE from 'three';

const SERVICE_PANELS = {
  en: [
    ['Road Freight', 'KSA local and cross-road freight scheduled across regional and national corridors.'],
    ['Sea Freight', 'Coordinated FCL, LCL, and containerized ocean sailings linking global maritime ports.'],
    ['Air Freight', 'Express and priority air cargo options connecting international trade lanes.'],
    ['Customs Clearance', 'Structured import and export clearance and compliance documentation before arrival.'],
  ],
  ar: [
    ['الشحن البري', 'نقل بري محلي وإقليمي مجدول عبر الطرق والممرات الحيوية في المملكة.'],
    ['الشحن البحري', 'رحلات شحن بحري منسقة للحاويات الكاملة والمجزأة عبر الموانئ العالمية.'],
    ['الشحن الجوي', 'خيارات شحن جوي سريعة وعاجلة تربط خطوط التجارة الدولية.'],
    ['التخليص الجمركي', 'إجراءات تخليص جمركي منظمة وامتثال تنظيمي قبل وصول الشحنات.'],
  ],
};

function ribTex() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#e8e8e8';
  g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 46; i++) {
    g.fillStyle = 'rgba(0,0,0,.28)';
    g.fillRect((i * 512) / 46, 0, 4, 256);
    g.fillStyle = 'rgba(255,255,255,.35)';
    g.fillRect((i * 512) / 46 + 4, 0, 3, 256);
  }
  const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, 'rgba(255,255,255,.08)');
  gr.addColorStop(1, 'rgba(40,25,10,.35)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 512, 256);
  for (let k = 0; k < 260; k++) {
    g.fillStyle = `rgba(60,35,15,${Math.random() * 0.08})`;
    g.fillRect(Math.random() * 512, Math.random() * 256, Math.random() * 30, 2);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 2;
  return t;
}

function noiseTex(rep) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#777';
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 60; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const r = 10 + Math.random() * 40;
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, 'rgba(20,20,20,.55)');
    gr.addColorStop(1, 'rgba(20,20,20,0)');
    g.fillStyle = gr;
    g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rep, rep);
  return t;
}

export default function ContainerWorldCanvas({ lang = 'en' }) {
  const trackRef = useRef(null);
  const canvasRef = useRef(null);
  const heroRef = useRef(null);
  const finalRef = useRef(null);
  const flareRef = useRef(null);
  const hintRef = useRef(null);
  const panelRefs = useRef([]);
  const [statusMsg, setStatusMsg] = useState('Loading terminal…');
  const [ready, setReady] = useState(false);

  const panels = SERVICE_PANELS[lang] || SERVICE_PANELS.en;

  useEffect(() => {
    const track = trackRef.current;
    const cv = canvasRef.current;
    if (!track || !cv) return undefined;

    let W = window.innerWidth;
    let H = window.innerHeight;
    let renderer;

    try {
      renderer = new THREE.WebGLRenderer({
        canvas: cv,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setStatusMsg('WebGL is not available in this browser.');
      return undefined;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, W < 700 ? 1.15 : 1.5));
    renderer.setSize(W, H, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;

    const scene = new THREE.Scene();
    const fogCol = new THREE.Color('#f0a070');
    scene.fog = new THREE.FogExp2(fogCol, 0.0042);
    const camera = new THREE.PerspectiveCamera(48, W / H, 0.5, 1200);

    // Sky shader baked once into environment map for realistic reflections
    const U = {
      sun: { value: new THREE.Vector3(0.35, 0.07, -0.9).normalize() },
      hor: { value: new THREE.Color('#ffb27a') },
      top: { value: new THREE.Color('#2a4a86') },
    };

    const skyMat = () =>
      new THREE.ShaderMaterial({
        uniforms: U,
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        vertexShader:
          'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:
          'uniform vec3 sun,hor,top;varying vec3 d;void main(){float h=max(d.y,0.);vec3 c=mix(hor,top,pow(h,.45));c=mix(c,hor*.6,smoothstep(0.,-.25,d.y));float s=max(dot(d,sun),0.);c+=vec3(1.,.72,.4)*pow(s,10.)*.5+vec3(1.,.9,.7)*pow(s,400.)*8.;gl_FragColor=vec4(c,1.);}',
      });

    // Sunrise sky dome shader (skips synchronous PMREMGenerator cubemap bake to eliminate mount freeze)
    scene.add(new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), skyMat()));

    // Lighting (balanced warm sunrise sky + cool ground bounce)
    const sun = new THREE.DirectionalLight('#ffc48a', 3.2);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    const sc = sun.shadow.camera;
    sc.left = -130;
    sc.right = 130;
    sc.top = 130;
    sc.bottom = -130;
    sc.near = 10;
    sc.far = 600;
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.6;
    sun.target.position.set(0, 0, -10);
    scene.add(sun, sun.target);
    scene.add(new THREE.HemisphereLight('#a8c2e8', '#4a3529', 0.95));
    scene.add(new THREE.AmbientLight('#ffd9b3', 0.25));

    // Procedural Textures
    const RIB = ribTex();
    const gT = noiseTex(10);

    // Ground, Quay, Water
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(520, 300),
      new THREE.MeshStandardMaterial({
        color: '#2b2c31',
        roughness: 0.55,
        roughnessMap: gT,
        metalness: 0.05,
        envMapIntensity: 1.2,
      })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(0, 0, 114);
    ground.receiveShadow = true;
    scene.add(ground);

    const quay = new THREE.Mesh(
      new THREE.PlaneGeometry(520, 6),
      new THREE.MeshStandardMaterial({ color: '#3a3b40', roughness: 0.4 })
    );
    quay.rotation.x = -Math.PI / 2;
    quay.position.set(0, 0.02, -38);
    quay.receiveShadow = true;
    scene.add(quay);

    const water = new THREE.Mesh(
      new THREE.PlaneGeometry(900, 300),
      new THREE.MeshStandardMaterial({
        color: '#0e2a4d',
        roughness: 0.12,
        metalness: 0.55,
        envMapIntensity: 1.6,
      })
    );
    water.rotation.x = -Math.PI / 2;
    water.position.set(0, -2.2, -190);
    scene.add(water);

    const lm = new THREE.MeshBasicMaterial({ color: '#d8d0b8' });
    for (let m = -110; m < 110; m += 10) {
      const ln = new THREE.Mesh(new THREE.PlaneGeometry(5, 0.25), lm);
      ln.rotation.x = -Math.PI / 2;
      ln.position.set(m, 0.03, 12);
      scene.add(ln);
    }

    // Instanced Containers
    const CL = 12.2;
    const CW = 2.44;
    const CH = 2.6;
    const cGeo = new THREE.BoxGeometry(CL, CH, CW);
    const COLS = ['#c0392b', '#2b6cb0', '#e0a82e', '#006B3F', '#d9d4c7', '#27B52B', '#d4552b', '#3a7f8f'];
    const buckets = COLS.map(() => []);
    const put = (x, y, z, k) => buckets[k].push([x, y, z]);
    let rs = 7;
    const R = () => {
      rs = (rs * 16807) % 2147483647;
      return (rs - 1) / 2147483646;
    };

    const yard = (zs) => {
      zs.forEach((z) => {
        for (let x = -92; x <= 92; x += CL + 0.7) {
          if (Math.floor((x + 92) / (CL + 0.7)) % 5 === 4) continue;
          const h = 1 + Math.floor(R() * R() * 5.4);
          const k = Math.floor(R() * COLS.length);
          for (let l = 0; l < h; l++) {
            put(x + (R() - 0.5) * 0.6, CH / 2 + l * CH, z, k);
          }
        }
      });
    };
    const zA = [];
    for (let z = -28; z <= -1; z += 3.1) zA.push(z);
    const zB = [];
    for (let z2 = 22; z2 <= 50; z2 += 3.1) zB.push(z2);
    yard(zA);
    yard(zB);

    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 8; c++) {
        const h = 2 + Math.floor(R() * 4);
        const k = Math.floor(R() * COLS.length);
        for (let l = 0; l < h; l++) {
          put(-48 + c * (CL + 0.6), 14 + CH / 2 + l * CH + 0.2, -52 + (r - 2) * 3, k);
        }
      }
    }

    const dm = new THREE.Object3D();
    COLS.forEach((col, k) => {
      const arr = buckets[k];
      if (!arr.length) return;
      const mat = new THREE.MeshStandardMaterial({
        color: col,
        map: RIB,
        bumpMap: RIB,
        bumpScale: 1.4,
        roughness: 0.55,
        metalness: 0.45,
        envMapIntensity: 1,
      });
      const im = new THREE.InstancedMesh(cGeo, mat, arr.length);
      arr.forEach((a, i) => {
        dm.position.set(a[0], a[1], a[2]);
        dm.updateMatrix();
        im.setMatrixAt(i, dm.matrix);
      });
      im.castShadow = true;
      im.receiveShadow = true;
      scene.add(im);
    });

    // Ship
    const hs = new THREE.Shape();
    [
      [-70, -15],
      [48, -15],
      [74, 0],
      [48, 15],
      [-70, 15],
    ].forEach((p, i) => (i ? hs.lineTo(p[0], p[1]) : hs.moveTo(p[0], p[1])));
    const hg = new THREE.ExtrudeGeometry(hs, { depth: 14, bevelEnabled: false });
    hg.rotateX(-Math.PI / 2);
    const hull = new THREE.Mesh(
      hg,
      new THREE.MeshStandardMaterial({ color: '#7a1f1f', roughness: 0.6, metalness: 0.35 })
    );
    hull.position.set(0, -2, -52);
    hull.castShadow = true;
    hull.receiveShadow = true;
    scene.add(hull);

    const bridge = new THREE.Mesh(
      new THREE.BoxGeometry(12, 20, 26),
      new THREE.MeshStandardMaterial({ color: '#e9e9e6', roughness: 0.5 })
    );
    bridge.position.set(-62, 22, -52);
    bridge.castShadow = true;
    scene.add(bridge);

    const funnel = new THREE.Mesh(
      new THREE.BoxGeometry(5, 8, 6),
      new THREE.MeshStandardMaterial({ color: '#006B3F', roughness: 0.5 })
    );
    funnel.position.set(-66, 34, -52);
    funnel.castShadow = true;
    scene.add(funnel);

    // Gantry Cranes
    const cm = new THREE.MeshStandardMaterial({ color: '#0b4b6e', roughness: 0.5, metalness: 0.4 });
    const box = (w, h, d, x, y, z, mat, par) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      b.position.set(x, y, z);
      b.castShadow = true;
      b.receiveShadow = true;
      par.add(b);
      return b;
    };

    let hang = null;
    const crane = (x, live) => {
      const g = new THREE.Group();
      g.position.x = x;
      [
        [-9, -30],
        [9, -30],
        [-9, -38],
        [9, -38],
      ].forEach((p) => box(1.3, 32, 1.3, p[0], 16, p[1], cm, g));
      box(20, 1.6, 10, 0, 32, -34, cm, g);
      box(1.4, 1.6, 86, -8, 33, -52, cm, g);
      box(1.4, 1.6, 86, 8, 33, -52, cm, g);
      box(20, 1, 2, 0, 34, -70, cm, g);
      box(5, 2, 5, 0, 31, -52, new THREE.MeshStandardMaterial({ color: '#444', roughness: 0.5 }), g);
      if (live) {
        hang = new THREE.Group();
        hang.position.set(x, 0, -52);
        scene.add(hang);
        hang.add(new THREE.Mesh(new THREE.BoxGeometry(CL, 0.6, CW), new THREE.MeshStandardMaterial({ color: '#333' })));
        const cc = new THREE.Mesh(
          cGeo,
          new THREE.MeshStandardMaterial({
            color: '#27B52B',
            map: RIB,
            bumpMap: RIB,
            bumpScale: 1.4,
            roughness: 0.55,
            metalness: 0.45,
          })
        );
        cc.position.y = -CH / 2 - 0.3;
        cc.castShadow = true;
        hang.add(cc);
        const cb = new THREE.Mesh(
          new THREE.CylinderGeometry(0.06, 0.06, 1, 6),
          new THREE.MeshBasicMaterial({ color: '#222' })
        );
        hang.userData.cable = cb;
        hang.add(cb);
      }
      scene.add(g);
    };
    crane(-30, false);
    crane(10, true);
    crane(50, false);

    // Truck driving along aisle
    const truck = new THREE.Group();
    const tcm = new THREE.MeshStandardMaterial({ color: '#071A2E', roughness: 0.35, metalness: 0.55 });
    const dark = new THREE.MeshStandardMaterial({ color: '#121317', roughness: 0.7, metalness: 0.2 });
    const trail = new THREE.Mesh(
      cGeo,
      new THREE.MeshStandardMaterial({
        color: '#d9d4c7',
        map: RIB,
        bumpMap: RIB,
        bumpScale: 1.4,
        roughness: 0.55,
        metalness: 0.45,
      })
    );
    trail.position.set(-3, 1.8 + CH / 2, 0);
    truck.add(trail);
    box(14, 0.5, 2.2, -3, 1.3, 0, dark, truck);
    box(3.4, 3.2, 2.6, 7.2, 2.6, 0, tcm, truck);
    box(
      0.2,
      1.4,
      2.2,
      8.95,
      3.3,
      0,
      new THREE.MeshStandardMaterial({ color: '#0b0d12', roughness: 0.08, metalness: 0.9 }),
      truck
    );
    box(1.2, 0.9, 2.5, 9, 1.1, 0, dark, truck);
    const wg = new THREE.CylinderGeometry(0.55, 0.55, 0.5, 18);
    [
      [-8, 0],
      [-6.5, 0],
      [-5, 0],
      [6.2, 0],
      [8, 0],
    ].forEach((p) =>
      [1, -1].forEach((s) => {
        const w = new THREE.Mesh(wg, dark);
        w.rotation.x = Math.PI / 2;
        w.position.set(p[0], 0.55, s * 1.15);
        w.castShadow = true;
        truck.add(w);
      })
    );
    truck.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
    truck.position.set(-60, 0, 12);
    scene.add(truck);

    // Cargo Freighter Aircraft (Air Freight)
    const plane = new THREE.Group();
    const pWhite = new THREE.MeshStandardMaterial({ color: '#eef2f5', roughness: 0.28, metalness: 0.38 });
    const pDark = new THREE.MeshStandardMaterial({ color: '#071A2E', roughness: 0.14, metalness: 0.85 });
    const pGreen = new THREE.MeshStandardMaterial({ color: '#006B3F', roughness: 0.35, metalness: 0.25 });
    const pBright = new THREE.MeshStandardMaterial({ color: '#27B52B', roughness: 0.35, metalness: 0.2 });
    const pMetal = new THREE.MeshStandardMaterial({ color: '#9aa4b2', roughness: 0.3, metalness: 0.75 });
    const pIntake = new THREE.MeshStandardMaterial({ color: '#14171d', roughness: 0.8, metalness: 0.2 });

    // Fuselage (aligned along +Z forward so lookAt aims nose forward)
    const fuseBody = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.0, 26, 20), pWhite);
    fuseBody.rotation.x = Math.PI / 2;
    plane.add(fuseBody);

    // Nose cone (rounded freighter nose)
    const nose = new THREE.Mesh(new THREE.SphereGeometry(2.1, 20, 14), pWhite);
    nose.scale.set(1, 0.92, 2.35);
    nose.position.set(0, -0.05, 13);
    plane.add(nose);

    // Freighter upper deck hump
    const hump = new THREE.Mesh(new THREE.SphereGeometry(1.75, 16, 12), pWhite);
    hump.scale.set(0.95, 0.68, 3.8);
    hump.position.set(0, 1.45, 7.6);
    plane.add(hump);

    // Cockpit windshield band
    const glass = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.55, 1.25), pDark);
    glass.position.set(0, 1.9, 11.4);
    glass.rotation.x = 0.28;
    plane.add(glass);

    // Tail cone taper
    const tailCone = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 0.55, 10, 18), pWhite);
    tailCone.rotation.x = Math.PI / 2;
    tailCone.position.set(0, 0.35, -18);
    plane.add(tailCone);

    // YAS side livery stripes along fuselage
    [-1, 1].forEach((side) => {
      const s1 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.45, 25), pGreen);
      s1.position.set(side * 2.08, -0.1, -0.5);
      plane.add(s1);
      const s2 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 25), pBright);
      s2.position.set(side * 2.09, -0.45, -0.5);
      plane.add(s2);
    });

    // Swept Main Wings + Winglets
    const makeWing = (side) => {
      const ws = new THREE.Shape();
      ws.moveTo(0, 3.8);
      ws.lineTo(17.5 * side, -6.5);
      ws.lineTo(17.5 * side, -8.3);
      ws.lineTo(0, -3.4);
      ws.closePath();
      const wgGeo = new THREE.ExtrudeGeometry(ws, { depth: 0.45, bevelEnabled: false });
      wgGeo.rotateX(Math.PI / 2);
      const wMesh = new THREE.Mesh(wgGeo, pWhite);
      wMesh.position.set(0, -0.5, 1.2);
      wMesh.rotation.z = side * 0.045;
      plane.add(wMesh);

      // Winglet
      const wlet = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.2, 1.5), pGreen);
      wlet.position.set(17.4 * side, 1.2, -6.2);
      wlet.rotation.z = -side * 0.22;
      wlet.rotation.y = side * 0.18;
      plane.add(wlet);

      // Navigation light (red port +X, green starboard -X)
      const navCol = side > 0 ? '#ff3b30' : '#27B52B';
      const navLight = new THREE.Mesh(
        new THREE.SphereGeometry(0.28, 8, 8),
        new THREE.MeshBasicMaterial({ color: navCol })
      );
      navLight.position.set(17.5 * side, 0.35, -5.8);
      plane.add(navLight);

      // 2 under-wing turbofan engines per wing
      [6.2, 11.4].forEach((ex, ei) => {
        const ezOff = ei === 0 ? -0.2 : -3.2;
        const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.35, 1.1, 2.2), pMetal);
        pylon.position.set(ex * side, -1.0, ezOff + 0.5);
        plane.add(pylon);

        const cowl = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.85, 3.3, 16), pMetal);
        cowl.rotation.x = Math.PI / 2;
        cowl.position.set(ex * side, -1.65, ezOff + 0.8);
        plane.add(cowl);

        const intake = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.25, 16), pIntake);
        intake.rotation.x = Math.PI / 2;
        intake.position.set(ex * side, -1.65, ezOff + 2.45);
        plane.add(intake);

        // Subtle warm contrail ribbon trailing behind each engine
        const trailLen = ei === 0 ? 44 : 34;
        const cTrail = new THREE.Mesh(
          new THREE.PlaneGeometry(0.85, trailLen),
          new THREE.MeshBasicMaterial({
            color: '#fff3e6',
            transparent: true,
            opacity: ei === 0 ? 0.24 : 0.16,
            side: THREE.DoubleSide,
            depthWrite: false,
          })
        );
        cTrail.rotation.x = -Math.PI / 2;
        cTrail.position.set(ex * side, -1.6, ezOff - trailLen / 2 - 1.2);
        plane.add(cTrail);
      });
    };
    makeWing(1);
    makeWing(-1);

    // Horizontal Stabilizers
    [-1, 1].forEach((side) => {
      const hsShape = new THREE.Shape();
      hsShape.moveTo(0, 1.6);
      hsShape.lineTo(6.6 * side, -2.5);
      hsShape.lineTo(6.6 * side, -3.5);
      hsShape.lineTo(0, -1.8);
      hsShape.closePath();
      const hsGeo = new THREE.ExtrudeGeometry(hsShape, { depth: 0.26, bevelEnabled: false });
      hsGeo.rotateX(Math.PI / 2);
      const hStab = new THREE.Mesh(hsGeo, pWhite);
      hStab.position.set(0, 0.65, -19.2);
      plane.add(hStab);
    });

    // Vertical Tail Fin (YAS deep green with bright green accent)
    const finShape = new THREE.Shape();
    finShape.moveTo(0, 0);
    finShape.lineTo(-4.8, 7.6);
    finShape.lineTo(-8.4, 7.6);
    finShape.lineTo(-6.2, 0);
    finShape.closePath();
    const finGeo = new THREE.ExtrudeGeometry(finShape, { depth: 0.42, bevelEnabled: false });
    finGeo.rotateY(-Math.PI / 2);
    const fin = new THREE.Mesh(finGeo, pGreen);
    fin.position.set(0.21, 1.0, -16.2);
    plane.add(fin);

    const finAccent = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.6, 4.2), pBright);
    finAccent.position.set(0, 5.2, -21.2);
    finAccent.rotation.x = 0.0;
    plane.add(finAccent);

    // Strobe Beacon
    const strobeMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    const strobe = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), strobeMat);
    strobe.position.set(0, 8.65, -22.2);
    plane.add(strobe);

    plane.scale.setScalar(1.05);
    plane.position.set(160, 26, -15);
    scene.add(plane);

    // Aircraft sky flight path sweeping across the port during Air Freight
    const APath = new THREE.CatmullRomCurve3(
      [
        [155, 22, -25],
        [98, 25, -44],
        [45, 27, -58],
        [2, 29, -70],
        [-58, 35, -86],
        [-130, 44, -108],
      ].map((a) => new THREE.Vector3(a[0], a[1], a[2])),
      false,
      'centripetal'
    );

    // Camera Rail
    const P = new THREE.CatmullRomCurve3(
      [
        [-80, 30, 80],
        [-55, 8, 40],
        [-30, 2.4, 13.5],
        [5, 2.6, 13.5],
        [40, 3, 13],
        [88, 9, -20],
        [92, 16, -52],
        [60, 24, -100],
        [0, 40, -110],
      ].map((a) => new THREE.Vector3(a[0], a[1], a[2])),
      false,
      'centripetal'
    );
    const T = new THREE.CatmullRomCurve3(
      [
        [0, 2, 0],
        [-20, 3, 15],
        [10, 3, 12.5],
        [50, 3, 12],
        [80, 9, -14],
        [56, 15, -38],
        [20, 12, -52],
        [0, 10, -52],
        [0, 8, -52],
      ].map((a) => new THREE.Vector3(a[0], a[1], a[2])),
      false,
      'centripetal'
    );

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cl = (v) => Math.min(1, Math.max(0, v));
    const seg = (p, a, b) => cl((p - a) / (b - a));
    const ez = (t) => t * t * (3 - 2 * t);
    let tgt = 0;
    let cur = 0;
    let lastShadowP = -1;
    let rafId = 0;
    let isVisible = true;
    let isDisposed = false;
    const cPos = new THREE.Vector3();
    const cT = new THREE.Vector3();
    const aPos = new THREE.Vector3();
    const aNext = new THREE.Vector3();
    const sunW = new THREE.Vector3();
    const hotC = new THREE.Color('#f0a070');
    const dayC = new THREE.Color('#ffd9ab');
    const topA = new THREE.Color('#2a4a86');
    const topB = new THREE.Color('#5f8fd0');
    const horA = new THREE.Color('#ffb27a');
    const horB = new THREE.Color('#ffe2b8');

    const onScroll = () => {
      const denom = track.offsetHeight - window.innerHeight;
      tgt = denom > 0 ? cl(-track.getBoundingClientRect().top / denom) : 0;
    };

    const onResize = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, W < 700 ? 1.15 : 1.5));
      renderer.setSize(W, H, false);
      camera.aspect = W / H;
      camera.updateProjectionMatrix();
    };

    const frame = (now) => {
      const diff = tgt - cur;
      cur += reduce ? diff : diff * 0.09;
      const p = cur;

      // Sunrise progression
      const el = 0.05 + 0.2 * p;
      U.sun.value.set(0.35, el, -0.9).normalize();
      U.hor.value.copy(horA).lerp(horB, p);
      U.top.value.copy(topA).lerp(topB, p);
      fogCol.copy(hotC).lerp(dayC, p);
      scene.fog.density = 0.0042 - 0.0016 * p;
      sun.position.copy(U.sun.value).multiplyScalar(260);
      sun.intensity = 2.4 + 1.6 * p;

      // Camera
      P.getPoint(p, cPos);
      T.getPoint(Math.min(1, p + 0.001), cT);
      const sway = reduce ? 0 : Math.sin(now * 0.0006) * 0.12;
      camera.position.set(cPos.x, cPos.y + sway, cPos.z);
      camera.lookAt(cT);

      // Truck
      const tx = Math.min(95, Math.max(-70, cPos.x + 27 + Math.max(0, p - 0.42) * 320));
      truck.position.x = tx;
      truck.visible = p > 0.12 && p < 0.62;

      // Cargo Freighter Aircraft
      const ap = seg(p, 0.34, 0.88);
      plane.visible = p > 0.32 && p < 0.92;
      if (plane.visible) {
        APath.getPoint(ap, aPos);
        APath.getPoint(Math.min(1, ap + 0.015), aNext);
        plane.position.set(aPos.x, aPos.y + (reduce ? 0 : Math.sin(now * 0.001) * 0.35), aPos.z);
        plane.lookAt(aNext);
        plane.rotateZ(0.14); // subtle cinematic bank toward the terminal
        strobe.visible = reduce ? true : Math.floor(now / 180) % 7 === 0;
      }

      // Crane lift
      if (hang) {
        const L = ez(seg(p, 0.55, 0.9));
        hang.position.z = -60 + L * 10;
        const drop = 26 - 12 * Math.sin(L * Math.PI);
        hang.position.y = drop;
        const cb = hang.userData.cable;
        cb.scale.y = 32 - drop;
        cb.position.y = (32 - drop) / 2;
      }

      // Overlays
      if (heroRef.current) heroRef.current.style.opacity = String(1 - seg(p, 0.02, 0.09));
      if (hintRef.current) hintRef.current.style.opacity = String(1 - seg(p, 0.005, 0.03));

      const n = panels.length;
      const a0 = 0.1;
      const a1 = 0.88;
      const st = (a1 - a0) / n;
      panelRefs.current.forEach((d, i) => {
        if (!d) return;
        const s = a0 + i * st;
        const L2 = seg(p, s, s + st);
        const inn = ez(seg(L2, 0, 0.18));
        const out = ez(seg(L2, 0.82, 1));
        d.style.opacity = String(inn * (1 - out));
        const dir = lang === 'ar' ? -1 : 1;
        d.style.transform = `translate3d(${dir * ((1 - inn) * 32 - out * 24)}px, 0, 0)`;
      });

      if (finalRef.current) {
        const finalOp = ez(seg(p, 0.92, 0.98));
        finalRef.current.style.opacity = String(finalOp);
        finalRef.current.style.pointerEvents = finalOp > 0.4 ? 'auto' : 'none';
      }

      if (flareRef.current) {
        sunW.copy(camera.position).addScaledVector(U.sun.value, 800).project(camera);
        const inF = sunW.z < 1 && Math.abs(sunW.x) < 1.4 && Math.abs(sunW.y) < 1.4;
        flareRef.current.style.opacity = reduce || !inF ? '0' : '0.6';
        flareRef.current.style.left = `${(sunW.x * 0.5 + 0.5) * 100}%`;
        flareRef.current.style.top = `${(-sunW.y * 0.5 + 0.5) * 100}%`;
      }

      if (Math.abs(p - lastShadowP) > 0.04) {
        renderer.shadowMap.needsUpdate = true;
        lastShadowP = p;
      }
      renderer.render(scene, camera);
      if (isVisible && !isDisposed) {
        rafId = requestAnimationFrame(frame);
      } else {
        rafId = 0;
      }
    };

    const startLoop = () => {
      if (!rafId && isVisible && !isDisposed) {
        rafId = requestAnimationFrame(frame);
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isVisible = Boolean(entry && entry.isIntersecting);
        if (isVisible) {
          onScroll();
          startLoop();
        } else if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { rootMargin: '250px 0px' }
    );
    io.observe(track);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    onScroll();
    cur = tgt;
    // Pre-compile WebGL shaders once during idle warmup so scrolling into view never stutters
    renderer.compile(scene, camera);
    rafId = requestAnimationFrame((t) => {
      frame(t);
      setReady(true);
    });

    return () => {
      isDisposed = true;
      io.disconnect();
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      scene.traverse((obj) => {
        if (obj.geometry) {
          obj.geometry.dispose();
        }
        if (obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => m && m.dispose());
        }
      });
      RIB.dispose();
      gT.dispose();
      renderer.dispose();
    };
  }, [lang, panels.length]);

  const isAr = lang === 'ar';

  return (
    <section className="ts-track" ref={trackRef} aria-label="Freight terminal journey">
      <div className="ts-stage">
        <canvas ref={canvasRef} className="ts-canvas" />
        <div className="ts-dof ts-dof--t" aria-hidden="true" />
        <div className="ts-dof ts-dof--b" aria-hidden="true" />
        <div className="ts-vig" aria-hidden="true" />
        <div className="ts-scrim" aria-hidden="true" />
        <div className="ts-flare" ref={flareRef} aria-hidden="true" />
        <div className="ts-grain" aria-hidden="true" />

        <div className="ts-hero" ref={heroRef}>
          <h2>
            {isAr ? (
              <>
                كل ما تحتاجه شحنتك.
                <br />
                <span className="ts-outline">تحت مجموعة واحدة.</span>
              </>
            ) : (
              <>
                Everything your freight needs.
                <br />
                <span className="ts-outline">Under one group.</span>
              </>
            )}
          </h2>
          <p>{isAr ? 'مرر للتحليق داخل المحطة.' : 'Scroll to fly through the terminal.'}</p>
        </div>

        <div className="ts-panels">
          {panels.map((s, i) => (
            <div
              key={s[0]}
              className="ts-panel"
              ref={(el) => {
                panelRefs.current[i] = el;
              }}
            >
              <span className="ts-panel__idx">
                0{i + 1}
                <small> / 0{panels.length}</small>
              </span>
              <b>{s[0]}</b>
              <p>{s[1]}</p>
            </div>
          ))}
        </div>

        <div className="ts-final" ref={finalRef}>
          <div className="ts-final__inner">
            <h2>
              {isAr ? (
                <>
                  لوجستيات تعمل
                  <br />
                  <span className="ts-outline">بجدّ مثلك تماماً.</span>
                </>
              ) : (
                <>
                  Logistics that works
                  <br />
                  <span className="ts-outline">as hard as you do.</span>
                </>
              )}
            </h2>
            <Link to="/services" className="ts-final__btn">
              <span className="ts-final__btn-label">
                {isAr ? 'استكشف المزيد' : 'Explore More'}
              </span>
              <span className="ts-final__btn-ico" aria-hidden="true">
                <ArrowUpRight size={18} strokeWidth={2.2} />
              </span>
            </Link>
          </div>
        </div>

        <div className="ts-hint" ref={hintRef} aria-hidden="true">
          <span>{isAr ? 'مرر' : 'Scroll'}</span>
          <i />
        </div>

        {!ready && <div className="ts-msg">{statusMsg}</div>}
      </div>
    </section>
  );
}
