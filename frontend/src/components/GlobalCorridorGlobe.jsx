import { useEffect, useRef } from 'react';
import * as THREE from 'three';

const KSA_COORD = { lat: 24.7, lon: 46.7 };

export const GLOBE_REGIONS = {
  en: [
    { id: 'gcc', label: 'GCC', lat: 25.2, lon: 55.3 },
    { id: 'europe', label: 'Europe', lat: 50.1, lon: 8.7 },
    { id: 'asia', label: 'Asia-Pacific', lat: 31.2, lon: 121.5 },
    { id: 'americas', label: 'N. America', lat: 40.7, lon: -74.0 },
    { id: 'africa', label: 'Africa', lat: -1.3, lon: 36.8 },
  ],
  ar: [
    { id: 'gcc', label: 'الخليج', lat: 25.2, lon: 55.3 },
    { id: 'europe', label: 'أوروبا', lat: 50.1, lon: 8.7 },
    { id: 'asia', label: 'آسيا', lat: 31.2, lon: 121.5 },
    { id: 'americas', label: 'أمريكا ش.', lat: 40.7, lon: -74.0 },
    { id: 'africa', label: 'أفريقيا', lat: -1.3, lon: 36.8 },
  ],
};

function latLonToVec3(lat, lon, radius) {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

// Convert rough polygon [lon, lat] rings into a crisp high-res stylized Earth canvas texture
function createEarthTexture() {
  const w = 1024;
  const h = 512;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');

  // Deep ocean base
  const bg = g.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#071b30');
  bg.addColorStop(0.5, '#041221');
  bg.addColorStop(1, '#071b30');
  g.fillStyle = bg;
  g.fillRect(0, 0, w, h);

  // Fine graticule grid
  g.strokeStyle = 'rgba(139, 209, 109, 0.08)';
  g.lineWidth = 1;
  for (let lon = -180; lon <= 180; lon += 15) {
    const x = ((lon + 180) / 360) * w;
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x, h);
    g.stroke();
  }
  for (let lat = -75; lat <= 75; lat += 15) {
    const y = ((90 - lat) / 180) * h;
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(w, y);
    g.stroke();
  }

  // Stylized continent masks (lon, lat)
  const continents = [
    // North America
    [[-168,66],[-140,70],[-110,69],[-80,62],[-62,55],[-55,47],[-70,42],[-76,34],[-82,25],[-90,29],[-97,26],[-96,19],[-88,16],[-82,9],[-78,9],[-84,12],[-93,16],[-105,20],[-112,30],[-118,34],[-124,41],[-126,50],[-136,58],[-152,60],[-165,55]],
    // Greenland
    [[-52,60],[-40,60],[-20,70],[-18,80],[-45,83],[-68,78],[-56,66]],
    // South America
    [[-78,10],[-62,10],[-50,1],[-35,-6],[-38,-16],[-42,-24],[-52,-34],[-60,-40],[-66,-54],[-73,-54],[-75,-42],[-72,-28],[-76,-14],[-81,-4]],
    // Europe
    [[-10,36],[0,38],[6,44],[14,45],[18,40],[26,41],[30,46],[28,56],[22,60],[30,68],[16,70],[6,60],[0,52],[-6,48],[-10,42]],
    // Africa
    [[-17,15],[-12,28],[-5,35],[10,37],[16,32],[25,31],[33,31],[39,21],[43,12],[51,11],[41,-4],[35,-24],[28,-33],[18,-34],[14,-22],[12,-6],[6,4],[-6,5],[-14,9]],
    // Arabia & Asia
    [[34,30],[44,30],[50,29],[58,24],[52,15],[44,12],[39,21],[34,28]],
    [[28,41],[40,42],[50,48],[60,55],[70,68],[96,74],[126,73],[156,68],[172,64],[160,55],[142,50],[135,42],[126,38],[122,31],[120,23],[108,20],[103,10],[101,3],[98,10],[96,17],[88,22],[78,8],[72,19],[66,25],[58,26],[50,30],[44,36],[35,36]],
    // Australia
    [[114,-22],[124,-16],[136,-12],[144,-14],[153,-28],[149,-37],[138,-36],[126,-33],[115,-34]],
    // UK / Japan / Indonesia simplified
    [[-5,50],[1,51],[1,55],[-4,57]],
    [[130,32],[136,34],[141,40],[142,44],[138,40],[132,35]],
    [[106,-6],[116,-8],[120,-7],[112,-6]],
  ];

  // Paint land shapes with subtle emerald gradient
  const drawRings = (ctx) => {
    continents.forEach((ring) => {
      ctx.beginPath();
      ring.forEach(([lon, lat], i) => {
        const x = ((lon + 180) / 360) * w;
        const y = ((90 - lat) / 180) * h;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.fill();
    });
  };

  // Offscreen mask for dotted landmass matrix
  const mask = document.createElement('canvas');
  mask.width = w;
  mask.height = h;
  const mg = mask.getContext('2d');
  mg.fillStyle = '#fff';
  drawRings(mg);
  const mData = mg.getImageData(0, 0, w, h).data;

  // Soft base fill on continents
  g.fillStyle = 'rgba(0, 107, 63, 0.28)';
  drawRings(g);

  // Subtle green coastal border
  g.strokeStyle = 'rgba(139, 209, 109, 0.42)';
  g.lineWidth = 1.4;
  continents.forEach((ring) => {
    g.beginPath();
    ring.forEach(([lon, lat], i) => {
      const x = ((lon + 180) / 360) * w;
      const y = ((90 - lat) / 180) * h;
      if (i === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    });
    g.closePath();
    g.stroke();
  });

  // Crisp dot-matrix landmass points
  for (let y = 4; y < h; y += 7) {
    for (let x = 4; x < w; x += 7) {
      const alpha = mData[(y * w + x) * 4 + 3];
      if (alpha > 120) {
        const bright = ((x * 13 + y * 29) % 10) > 7;
        g.fillStyle = bright ? 'rgba(139, 209, 109, 0.65)' : 'rgba(39, 181, 43, 0.26)';
        g.beginPath();
        g.arc(x, y, bright ? 1.55 : 1.05, 0, Math.PI * 2);
        g.fill();
      }
    }
  }

  // Highlight Saudi Arabia / Gulf hub glow
  const ksaX = ((KSA_COORD.lon + 180) / 360) * w;
  const ksaY = ((90 - KSA_COORD.lat) / 180) * h;
  const hubGlow = g.createRadialGradient(ksaX, ksaY, 2, ksaX, ksaY, 34);
  hubGlow.addColorStop(0, 'rgba(139, 209, 109, 0.95)');
  hubGlow.addColorStop(0.35, 'rgba(39, 181, 43, 0.45)');
  hubGlow.addColorStop(1, 'rgba(39, 181, 43, 0)');
  g.fillStyle = hubGlow;
  g.beginPath();
  g.arc(ksaX, ksaY, 34, 0, Math.PI * 2);
  g.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export default function GlobalCorridorGlobe({ activeRegionId = 'europe', lang = 'en' }) {
  const hostRef = useRef(null);
  const activeRef = useRef(activeRegionId);

  useEffect(() => {
    activeRef.current = activeRegionId;
  }, [activeRegionId]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    let W = host.clientWidth || 640;
    let H = host.clientHeight || 520;
    let renderer;

    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      return undefined;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(W, H, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, W / H, 0.1, 100);
    camera.position.set(0, 0.35, 6.2);

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Lights
    scene.add(new THREE.AmbientLight('#88b3d8', 0.85));
    const key = new THREE.DirectionalLight('#c4f5be', 1.4);
    key.position.set(6, 5, 6);
    scene.add(key);

    const globeGroup = new THREE.Group();
    scene.add(globeGroup);

    // Core Earth sphere
    const R = 2.05;
    const earthTex = createEarthTexture();
    const earthGeo = new THREE.SphereGeometry(R, 64, 64);
    const earthMat = new THREE.MeshStandardMaterial({
      map: earthTex,
      roughness: 0.72,
      metalness: 0.18,
      emissive: new THREE.Color('#041c14'),
      emissiveIntensity: 0.35,
    });
    const earth = new THREE.Mesh(earthGeo, earthMat);
    globeGroup.add(earth);

    // Fresnel atmospheric rim halo
    const atmoGeo = new THREE.SphereGeometry(R * 1.13, 48, 48);
    const atmoMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader:
        'varying vec3 vN;varying vec3 vV;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
      fragmentShader:
        'varying vec3 vN;varying vec3 vV;void main(){float f=pow(max(0.,0.68-dot(vN,vV)),2.8);gl_FragColor=vec4(0.24,0.85,0.38,1.)*f*0.9;}',
    });
    globeGroup.add(new THREE.Mesh(atmoGeo, atmoMat));

    // Tilted hairline orbital rings
    const ringGeo1 = new THREE.RingGeometry(R * 1.24, R * 1.248, 128);
    const ringMat1 = new THREE.MeshBasicMaterial({
      color: '#8BD16D',
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide,
    });
    const orbit1 = new THREE.Mesh(ringGeo1, ringMat1);
    orbit1.rotation.x = Math.PI * 0.42;
    orbit1.rotation.y = Math.PI * 0.1;
    globeGroup.add(orbit1);

    const ringGeo2 = new THREE.RingGeometry(R * 1.35, R * 1.355, 128);
    const ringMat2 = new THREE.MeshBasicMaterial({
      color: '#27B52B',
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
    });
    const orbit2 = new THREE.Mesh(ringGeo2, ringMat2);
    orbit2.rotation.x = Math.PI * 0.56;
    orbit2.rotation.z = Math.PI * 0.16;
    globeGroup.add(orbit2);

    // Subtle background star/dust particles
    const pCount = 240;
    const pArr = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      const r = 3.2 + Math.random() * 2.8;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      pArr[i * 3] = r * Math.sin(ph) * Math.cos(th);
      pArr[i * 3 + 1] = r * Math.cos(ph);
      pArr[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
    }
    const ptsGeo = new THREE.BufferGeometry();
    ptsGeo.setAttribute('position', new THREE.BufferAttribute(pArr, 3));
    const ptsMat = new THREE.PointsMaterial({
      color: '#8BD16D',
      size: 0.025,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
    });
    const stars = new THREE.Points(ptsGeo, ptsMat);
    scene.add(stars);

    // KSA Hub beacon + expanding ring
    const ksaPos = latLonToVec3(KSA_COORD.lat, KSA_COORD.lon, R * 1.008);
    const ksaDot = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 16, 16),
      new THREE.MeshBasicMaterial({ color: '#ffffff' })
    );
    ksaDot.position.copy(ksaPos);
    globeGroup.add(ksaDot);

    const ksaRing = new THREE.Mesh(
      new THREE.RingGeometry(0.07, 0.105, 32),
      new THREE.MeshBasicMaterial({ color: '#27B52B', transparent: true, opacity: 0.9, side: THREE.DoubleSide })
    );
    ksaRing.position.copy(ksaPos);
    ksaRing.lookAt(ksaPos.clone().multiplyScalar(2));
    globeGroup.add(ksaRing);

    // Corridor Arcs + Transit Packets + Destination Beacons
    const regions = GLOBE_REGIONS[lang] || GLOBE_REGIONS.en;
    const corridors = regions.map((reg, idx) => {
      const endPos = latLonToVec3(reg.lat, reg.lon, R * 1.008);
      const dist = ksaPos.distanceTo(endPos);
      const mid = ksaPos.clone().add(endPos).multiplyScalar(0.5);
      mid.normalize().multiplyScalar(R + Math.min(0.95, 0.24 + dist * 0.24));

      const curve = new THREE.QuadraticBezierCurve3(ksaPos, mid, endPos);
      const tubeGeo = new THREE.TubeGeometry(curve, 48, 0.014, 8, false);
      const tubeMat = new THREE.MeshBasicMaterial({
        color: '#27B52B',
        transparent: true,
        opacity: 0.28,
      });
      const tube = new THREE.Mesh(tubeGeo, tubeMat);
      globeGroup.add(tube);

      // Luminous traveling packet dot
      const packet = new THREE.Mesh(
        new THREE.SphereGeometry(0.042, 12, 12),
        new THREE.MeshBasicMaterial({ color: '#c4ffb0' })
      );
      globeGroup.add(packet);

      // Destination beacon dot
      const destDot = new THREE.Mesh(
        new THREE.SphereGeometry(0.04, 14, 14),
        new THREE.MeshBasicMaterial({ color: '#8BD16D' })
      );
      destDot.position.copy(endPos);
      globeGroup.add(destDot);

      const destRing = new THREE.Mesh(
        new THREE.RingGeometry(0.055, 0.08, 28),
        new THREE.MeshBasicMaterial({ color: '#8BD16D', transparent: true, opacity: 0.7, side: THREE.DoubleSide })
      );
      destRing.position.copy(endPos);
      destRing.lookAt(endPos.clone().multiplyScalar(2));
      globeGroup.add(destRing);

      return { id: reg.id, lat: reg.lat, lon: reg.lon, curve, tubeMat, packet, destDot, destRing, phase: idx * 0.2 };
    });

    // Helper: compute target Y rotation that faces a given longitude toward the camera
    const lonToRotY = (lon) => -((lon + 90) * Math.PI) / 180;
    const latToRotX = (lat) => (lat * Math.PI) / 360;

    // Start centered near KSA / Europe
    let rotY = lonToRotY(38);
    let rotX = 0.42;
    let dragX = 0;
    let dragY = 0;
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let rafId = 0;

    const onDown = (e) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onMove = (e) => {
      if (!isDragging) return;
      dragX += (e.clientX - prevX) * 0.0055;
      dragY = Math.max(-0.5, Math.min(0.5, dragY + (e.clientY - prevY) * 0.004));
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onUp = () => {
      isDragging = false;
    };

    const cv = renderer.domElement;
    cv.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    const onResize = () => {
      W = host.clientWidth || 640;
      H = host.clientHeight || 520;
      renderer.setSize(W, H, false);
      camera.aspect = W / H;
      camera.updateProjectionMatrix();
    };
    window.addEventListener('resize', onResize);

    const animate = (t) => {
      const time = t * 0.001;
      const active = corridors.find((c) => c.id === activeRef.current) || corridors[1];

      // Smoothly orient globe toward active corridor midpoint (plus user drag)
      const targetLon = (KSA_COORD.lon + active.lon) * 0.5;
      const targetLat = (KSA_COORD.lat + active.lat) * 0.45;
      const desiredY = lonToRotY(targetLon) + dragX;
      const desiredX = Math.max(-0.35, Math.min(0.75, latToRotX(targetLat) + 0.16 + dragY));

      rotY += (desiredY - rotY) * 0.045;
      rotX += (desiredX - rotX) * 0.045;
      globeGroup.rotation.y = rotY + (reduce ? 0 : Math.sin(time * 0.25) * 0.05);
      globeGroup.rotation.x = rotX;

      orbit1.rotation.z = reduce ? 0 : time * 0.08;
      orbit2.rotation.z = reduce ? 0 : -time * 0.05;
      stars.rotation.y = reduce ? 0 : time * 0.02;

      // Pulse KSA origin ring
      const pulse = reduce ? 1 : 1 + ((time * 0.75) % 1) * 2.1;
      const pAlpha = reduce ? 0.65 : 1 - ((time * 0.75) % 1);
      ksaRing.scale.setScalar(pulse);
      ksaRing.material.opacity = pAlpha * 0.85;

      // Update corridors & traveling cargo packets
      corridors.forEach((c) => {
        const isAct = c.id === activeRef.current;
        c.tubeMat.opacity += ((isAct ? 0.96 : 0.22) - c.tubeMat.opacity) * 0.1;
        c.tubeMat.color.set(isAct ? '#8BD16D' : '#27B52B');
        c.packet.scale.setScalar(isAct ? 1.35 : 0.7);
        c.destDot.scale.setScalar(isAct ? 1.35 : 0.85);
        c.destRing.visible = isAct;
        if (isAct && !reduce) {
          const dp = 1 + ((time * 0.9 + c.phase) % 1) * 1.9;
          c.destRing.scale.setScalar(dp);
          c.destRing.material.opacity = 1 - ((time * 0.9 + c.phase) % 1);
        }
        const prog = reduce ? 0.55 : (time * (isAct ? 0.42 : 0.22) + c.phase) % 1;
        c.curve.getPoint(prog, c.packet.position);
      });

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      cv.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('resize', onResize);
      earthTex.dispose();
      earthGeo.dispose();
      earthMat.dispose();
      atmoGeo.dispose();
      atmoMat.dispose();
      ringGeo1.dispose();
      ringMat1.dispose();
      ringGeo2.dispose();
      ringMat2.dispose();
      ptsGeo.dispose();
      ptsMat.dispose();
      renderer.dispose();
      if (cv.parentNode === host) host.removeChild(cv);
    };
  }, [lang]);

  return <div ref={hostRef} className="world-globe-host" aria-label="Interactive 3D global logistics globe" />;
}
