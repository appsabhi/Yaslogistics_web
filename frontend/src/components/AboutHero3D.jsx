import { useEffect, useRef } from 'react';
import * as THREE from 'three';

function spherePoint(radius, latDeg, lonDeg) {
  const phi = (90 - latDeg) * (Math.PI / 180);
  const theta = (lonDeg + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

export default function AboutHero3D() {
  const hostRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    let W = host.clientWidth || window.innerWidth;
    let H = host.clientHeight || window.innerHeight;
    let renderer;

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return undefined;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, W < 700 ? 1.15 : 1.5));
    renderer.setSize(W, H, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, W / H, 0.1, 100);
    camera.position.set(0, 0.25, 7.6);

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const root = new THREE.Group();
    const positionForWidth = (width) => {
      if (width > 1024) {
        root.position.set(2.15, 0.05, 0);
        root.scale.setScalar(1.08);
      } else if (width > 700) {
        root.position.set(1.1, 0.15, -0.6);
        root.scale.setScalar(0.92);
      } else {
        root.position.set(0, 0.95, -1.2);
        root.scale.setScalar(0.8);
      }
    };
    positionForWidth(W);
    scene.add(root);

    const R = 2.25;

    // 1. Subtle deep-navy translucent inner core
    const coreMesh = new THREE.Mesh(
      new THREE.SphereGeometry(R * 0.96, 36, 36),
      new THREE.MeshBasicMaterial({
        color: '#051a2e',
        transparent: true,
        opacity: 0.72,
      })
    );
    root.add(coreMesh);

    // 2. Fresnel rim-glow atmospheric shell
    const rimMesh = new THREE.Mesh(
      new THREE.SphereGeometry(R * 1.12, 40, 40),
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexShader:
          'varying vec3 vN;varying vec3 vV;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
        fragmentShader:
          'varying vec3 vN;varying vec3 vV;void main(){float f=pow(max(0.,0.64-dot(vN,vV)),2.6);gl_FragColor=vec4(0.16,0.72,0.34,1.)*f*0.75;}',
      })
    );
    root.add(rimMesh);

    // 3. Architectural geodesic wireframe lattice
    const icoWire = new THREE.LineSegments(
      new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(R, 2)),
      new THREE.LineBasicMaterial({
        color: '#27B52B',
        transparent: true,
        opacity: 0.22,
      })
    );
    root.add(icoWire);

    // 4. Outer delicate orbital rings
    const ring1 = new THREE.Mesh(
      new THREE.RingGeometry(R * 1.28, R * 1.292, 128),
      new THREE.MeshBasicMaterial({
        color: '#8BD16D',
        transparent: true,
        opacity: 0.28,
        side: THREE.DoubleSide,
      })
    );
    ring1.rotation.x = Math.PI * 0.42;
    ring1.rotation.y = Math.PI * 0.14;
    root.add(ring1);

    const ring2 = new THREE.Mesh(
      new THREE.RingGeometry(R * 1.44, R * 1.448, 128),
      new THREE.MeshBasicMaterial({
        color: '#27B52B',
        transparent: true,
        opacity: 0.18,
        side: THREE.DoubleSide,
      })
    );
    ring2.rotation.x = Math.PI * 0.56;
    ring2.rotation.z = -Math.PI * 0.18;
    root.add(ring2);

    // 5. Constellation star nodes around the sphere
    const nodeCount = 240;
    const nodePos = new Float32Array(nodeCount * 3);
    for (let i = 0; i < nodeCount; i++) {
      const r = i < 160 ? R * (1.005 + Math.random() * 0.02) : R * (1.3 + Math.random() * 0.9);
      const u = Math.random();
      const v = Math.random();
      const th = u * 2 * Math.PI;
      const ph = Math.acos(2 * v - 1);
      nodePos[i * 3] = r * Math.sin(ph) * Math.cos(th);
      nodePos[i * 3 + 1] = r * Math.cos(ph);
      nodePos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
    }
    const ptsGeo = new THREE.BufferGeometry();
    ptsGeo.setAttribute('position', new THREE.BufferAttribute(nodePos, 3));
    const stars = new THREE.Points(
      ptsGeo,
      new THREE.PointsMaterial({
        color: '#8BD16D',
        size: 0.045,
        transparent: true,
        opacity: 0.78,
        depthWrite: false,
      })
    );
    root.add(stars);

    // 6. Glowing curved trade arcs + traveling pulse dots
    const hub = spherePoint(R * 1.01, 24.7, 46.7);
    const hubDot = new THREE.Mesh(
      new THREE.SphereGeometry(0.075, 16, 16),
      new THREE.MeshBasicMaterial({ color: '#ffffff' })
    );
    hubDot.position.copy(hub);
    root.add(hubDot);

    const targets = [
      [50.1, 8.7],
      [51.5, -0.1],
      [40.7, -74.0],
      [31.2, 121.5],
      [1.3, 103.8],
      [-1.3, 36.8],
      [25.2, 55.3],
      [35.7, 139.7],
      [19.1, 72.9],
      [-23.5, -46.6],
    ];

    const pulses = targets.map(([lat, lon], idx) => {
      const end = spherePoint(R * 1.01, lat, lon);
      const dist = hub.distanceTo(end);
      const mid = hub
        .clone()
        .add(end)
        .multiplyScalar(0.5)
        .normalize()
        .multiplyScalar(R + Math.min(1.05, 0.25 + dist * 0.22));

      const curve = new THREE.QuadraticBezierCurve3(hub, mid, end);
      const lineGeo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(36));
      const line = new THREE.Line(
        lineGeo,
        new THREE.LineBasicMaterial({
          color: idx % 2 === 0 ? '#8BD16D' : '#27B52B',
          transparent: true,
          opacity: 0.45,
        })
      );
      root.add(line);

      const destDot = new THREE.Mesh(
        new THREE.SphereGeometry(0.042, 12, 12),
        new THREE.MeshBasicMaterial({ color: '#8BD16D' })
      );
      destDot.position.copy(end);
      root.add(destDot);

      const pulse = new THREE.Mesh(
        new THREE.SphereGeometry(0.052, 12, 12),
        new THREE.MeshBasicMaterial({ color: '#e6ffe0' })
      );
      root.add(pulse);

      return { curve, pulse, speed: 0.2 + (idx % 4) * 0.05, offset: idx * 0.13 };
    });

    // Pointer parallax
    let ptrX = 0;
    let ptrY = 0;
    const onPointer = (e) => {
      ptrX = (e.clientX / window.innerWidth - 0.5) * 0.45;
      ptrY = (e.clientY / window.innerHeight - 0.5) * 0.28;
    };
    window.addEventListener('pointermove', onPointer, { passive: true });

    const onResize = () => {
      W = host.clientWidth || window.innerWidth;
      H = host.clientHeight || window.innerHeight;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, W < 700 ? 1.15 : 1.5));
      renderer.setSize(W, H, false);
      camera.aspect = W / H;
      camera.updateProjectionMatrix();
      positionForWidth(W);
    };
    window.addEventListener('resize', onResize);

    let rafId = 0;
    let isVisible = true;
    let isDisposed = false;
    let rotX = 0.24;
    let rotY = -0.8;

    const renderFrame = (now) => {
      const t = now * 0.001;
      const targetY = -0.8 + (reduce ? 0 : t * 0.085) + ptrX;
      const targetX = 0.24 + ptrY;
      rotY += (targetY - rotY) * 0.06;
      rotX += (targetX - rotX) * 0.06;

      root.rotation.y = rotY;
      root.rotation.x = rotX;
      ring1.rotation.z = reduce ? 0 : t * 0.09;
      ring2.rotation.z = reduce ? 0 : -t * 0.06;

      pulses.forEach((p) => {
        const u = reduce ? 0.55 : (t * p.speed + p.offset) % 1;
        p.curve.getPoint(u, p.pulse.position);
      });

      renderer.render(scene, camera);
      if (isVisible && !isDisposed && !reduce) {
        rafId = requestAnimationFrame(renderFrame);
      } else {
        rafId = 0;
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0] && entries[0].isIntersecting);
        if (isVisible && !rafId && !isDisposed && !reduce) {
          rafId = requestAnimationFrame(renderFrame);
        } else if (!isVisible && rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { rootMargin: '200px 0px' }
    );
    io.observe(host);

    renderer.compile(scene, camera);
    renderFrame(performance.now());

    return () => {
      isDisposed = true;
      io.disconnect();
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('resize', onResize);
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => m && m.dispose());
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={hostRef} className="ab-hero-3d" aria-hidden="true" />;
}
