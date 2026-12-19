import { useMemo, useRef } from 'react';
import { Canvas, useFrame, useLoader } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import ShippingContainer3D from './ShippingContainer3D';

function WorldInsideContainerRig({ scrollProgress }) {
  const heroContainerRef = useRef(null);
  const leftDoorRef = useRef(null);
  const rightDoorRef = useRef(null);

  const stackRef = useRef(null);
  const roadPlaneRef = useRef(null);
  const shipPlaneRef = useRef(null);
  const airPlaneRef = useRef(null);
  const docsPlaneRef = useRef(null);

  const [truckTex, shipTex, planeTex, docsTex] = useLoader(THREE.TextureLoader, [
    '/images/machine-truck.png',
    '/images/machine-ship.png',
    '/images/machine-plane.png',
    '/images/machine-docs.png',
  ]);

  const stackOffsets = useMemo(
    () => [
      [-3.1, 0, -2.5],
      [-3.1, 2.65, -2.5],
      [3.1, 0, -2.5],
      [3.1, 2.65, -2.5],
      [0, 2.7, -6.2],
    ],
    []
  );

  useFrame((state) => {
    const p = scrollProgress ? scrollProgress.get() : 0;

    // 1. Camera choreography across 5 scenes
    let camX = 3.8;
    let camY = 1.65;
    let camZ = 7.8;
    let lookX = 0;
    let lookY = 0.1;
    let lookZ = 0;

    if (p < 0.2) {
      // Scene 01: Approach container
      const t = p / 0.2;
      camX = THREE.MathUtils.lerp(3.8, 1.4, t);
      camY = THREE.MathUtils.lerp(1.65, 0.75, t);
      camZ = THREE.MathUtils.lerp(7.8, 5.2, t);
    } else if (p < 0.42) {
      // Scene 02: Doors open -> camera pushes forward through opening
      const t = (p - 0.2) / 0.22;
      camX = THREE.MathUtils.lerp(1.4, 0, t);
      camY = THREE.MathUtils.lerp(0.75, 0.2, t);
      camZ = THREE.MathUtils.lerp(5.2, 1.6, t);
      lookZ = THREE.MathUtils.lerp(0, -4, t);
    } else if (p < 0.64) {
      // Scene 03: Pull out & travel between container stacks -> reveal vessel
      const t = (p - 0.42) / 0.22;
      camX = THREE.MathUtils.lerp(0, -1.2, t);
      camY = THREE.MathUtils.lerp(0.2, 1.8, t);
      camZ = THREE.MathUtils.lerp(1.6, 7.2, t);
      lookZ = -3.5;
    } else if (p < 0.84) {
      // Scene 04: Camera travels upward -> Air Freight
      const t = (p - 0.64) / 0.2;
      camX = THREE.MathUtils.lerp(-1.2, 1.5, t);
      camY = THREE.MathUtils.lerp(1.8, 4.4, t);
      camZ = THREE.MathUtils.lerp(7.2, 6.2, t);
      lookY = THREE.MathUtils.lerp(0.2, 3.6, t);
      lookZ = -2.5;
    } else {
      // Scene 05: Settle into Customs Documentation environment
      const t = (p - 0.84) / 0.16;
      camX = THREE.MathUtils.lerp(1.5, 1.2, t);
      camY = THREE.MathUtils.lerp(4.4, 1.2, t);
      camZ = THREE.MathUtils.lerp(6.2, 5.8, t);
      lookY = THREE.MathUtils.lerp(3.6, 0.3, t);
      lookZ = -0.5;
    }

    state.camera.position.lerp(new THREE.Vector3(camX, camY, camZ), 0.1);
    state.camera.lookAt(lookX, lookY, lookZ);

    // 2. Hero container rotation & rear door swing
    if (heroContainerRef.current) {
      const rotY =
        p < 0.2
          ? THREE.MathUtils.lerp(-0.45, -0.08, p / 0.2)
          : p < 0.42
            ? THREE.MathUtils.lerp(-0.08, 0, (p - 0.2) / 0.22)
            : 0;
      heroContainerRef.current.rotation.y = rotY;
      heroContainerRef.current.visible = p < 0.65 || p > 0.82;
    }

    const doorOpen = THREE.MathUtils.clamp((p - 0.16) / 0.14, 0, 1);
    if (leftDoorRef.current && rightDoorRef.current) {
      leftDoorRef.current.rotation.y = -doorOpen * 1.95;
      rightDoorRef.current.rotation.y = doorOpen * 1.95;
    }

    // 3. Scene 02: Road Truck inside/beyond open container
    if (roadPlaneRef.current) {
      const roadVis = p >= 0.18 && p <= 0.46;
      roadPlaneRef.current.visible = roadVis;
      if (roadVis) {
        const t = THREE.MathUtils.clamp((p - 0.2) / 0.22, 0, 1);
        roadPlaneRef.current.position.x = THREE.MathUtils.lerp(-1.2, 0.4, t);
        roadPlaneRef.current.material.opacity =
          p < 0.24 ? (p - 0.18) / 0.06 : p > 0.4 ? (0.46 - p) / 0.06 : 1;
      }
    }

    // 4. Scene 03: Container stack separation + Ocean Vessel
    if (stackRef.current) {
      const stackVis = p >= 0.38 && p <= 0.66;
      stackRef.current.visible = stackVis;
      if (stackVis) {
        const spread = THREE.MathUtils.clamp((p - 0.38) / 0.14, 0, 1);
        stackRef.current.scale.setScalar(THREE.MathUtils.lerp(0.65, 1, spread));
      }
    }

    if (shipPlaneRef.current) {
      const shipVis = p >= 0.4 && p <= 0.68;
      shipPlaneRef.current.visible = shipVis;
      if (shipVis) {
        const t = THREE.MathUtils.clamp((p - 0.42) / 0.22, 0, 1);
        shipPlaneRef.current.position.z = THREE.MathUtils.lerp(-8, -4.5, t);
        shipPlaneRef.current.material.opacity =
          p < 0.46 ? (p - 0.4) / 0.06 : p > 0.62 ? (0.68 - p) / 0.06 : 1;
      }
    }

    // 5. Scene 04: Air Freight aircraft ascending
    if (airPlaneRef.current) {
      const airVis = p >= 0.6 && p <= 0.86;
      airPlaneRef.current.visible = airVis;
      if (airVis) {
        const t = THREE.MathUtils.clamp((p - 0.62) / 0.2, 0, 1);
        airPlaneRef.current.position.x = THREE.MathUtils.lerp(-2.5, 1.4, t);
        airPlaneRef.current.position.y = THREE.MathUtils.lerp(2.6, 4.2, t);
        airPlaneRef.current.material.opacity =
          p < 0.66 ? (p - 0.6) / 0.06 : p > 0.8 ? (0.86 - p) / 0.06 : 1;
      }
    }

    // 6. Scene 05: Customs Clearance 3D documentation unfolding around container
    if (docsPlaneRef.current) {
      const docsVis = p >= 0.8;
      docsPlaneRef.current.visible = docsVis;
      if (docsVis) {
        const t = THREE.MathUtils.clamp((p - 0.82) / 0.14, 0, 1);
        docsPlaneRef.current.position.x = THREE.MathUtils.lerp(2.4, 1.75, t);
        docsPlaneRef.current.rotation.y = THREE.MathUtils.lerp(-0.6, -0.25, t);
        docsPlaneRef.current.material.opacity = Math.min(1, (p - 0.8) / 0.08);
      }
    }
  });

  return (
    <>
      <color attach="background" args={['#071A2E']} />
      <fog attach="fog" args={['#071A2E', 10, 26]} />

      {/* Studio Lighting */}
      <ambientLight intensity={0.4} />
      <directionalLight
        position={[6, 9, 7]}
        intensity={2.2}
        color="#ffffff"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight position={[-6, 4, -5]} intensity={1.15} color="#8BD16D" />
      <pointLight position={[0, -1.0, 4]} intensity={0.75} color="#27B52B" distance={9} />

      <Environment resolution={256}>
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#ffffff"
          position={[0, 6, 3]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[10, 4, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.4}
          color="#8BD16D"
          position={[-6, 2, -2]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[6, 3, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.2}
          color="#b8d4f0"
          position={[6, 2, 2]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[6, 3, 1]}
        />
      </Environment>

      {/* Main Hero Shipping Container */}
      <group ref={heroContainerRef} position={[0, 0.1, 0]}>
        <ShippingContainer3D leftDoorRef={leftDoorRef} rightDoorRef={rightDoorRef} />
      </group>

      {/* Scene 02: Road Truck Inside/Beyond Open Container */}
      <mesh ref={roadPlaneRef} position={[0, 0.1, -4.2]} visible={false}>
        <planeGeometry args={[4.8, 2.75]} />
        <meshBasicMaterial map={truckTex} transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Scene 03: Container Stack + Ocean Vessel */}
      <group ref={stackRef} visible={false}>
        {stackOffsets.map((pos, idx) => (
          <ShippingContainer3D key={idx} position={pos} scale={0.92} />
        ))}
      </group>
      <mesh ref={shipPlaneRef} position={[0, 1.1, -6]} visible={false}>
        <planeGeometry args={[7.4, 4.3]} />
        <meshBasicMaterial map={shipTex} transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Scene 04: Cargo Aircraft */}
      <mesh ref={airPlaneRef} position={[0, 3.4, -3.5]} visible={false}>
        <planeGeometry args={[7.2, 2.1]} />
        <meshBasicMaterial map={planeTex} transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Scene 05: Customs Documentation */}
      <mesh ref={docsPlaneRef} position={[1.75, 0.45, 1.6]} visible={false}>
        <planeGeometry args={[2.9, 2.75]} />
        <meshBasicMaterial map={docsTex} transparent opacity={0} depthWrite={false} />
      </mesh>

      <ContactShadows
        position={[0, -1.29, 0]}
        opacity={0.72}
        scale={18}
        blur={2.4}
        far={4}
        color="#020810"
      />
    </>
  );
}

export default function ContainerWorldCanvas({ scrollProgress }) {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: [3.8, 1.65, 7.8], fov: 38 }}
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.08 }}
    >
      <WorldInsideContainerRig scrollProgress={scrollProgress} />
    </Canvas>
  );
}
