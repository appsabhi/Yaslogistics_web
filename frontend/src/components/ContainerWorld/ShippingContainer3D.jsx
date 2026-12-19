import { useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';

function createCorrugatedBump() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  // Subtle brushed metal micro-grain for specular realism
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 128);
  for (let i = 0; i < 600; i++) {
    const shade = 115 + Math.floor(Math.random() * 26);
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx.fillRect(Math.random() * 256, Math.random() * 128, 12, 1);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  return tex;
}

function createFloorPlankTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#4e3f32';
  ctx.fillRect(0, 0, 256, 256);

  const planks = 12;
  const pw = 256 / planks;
  for (let i = 0; i < planks; i++) {
    const tone = 68 + (i % 3) * 10;
    ctx.fillStyle = `rgb(${tone + 14}, ${tone + 2}, ${tone - 10})`;
    ctx.fillRect(i * pw + 1, 0, pw - 2, 256);
    ctx.fillStyle = '#241c15';
    ctx.fillRect(i * pw, 0, 1.5, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 2);
  return tex;
}

/**
 * Instanced 3D steel corrugation ribs — real geometry silhouette & self-shadows.
 */
function CorrugationRibs({ count, length, ribWidth, ribHeight, ribDepth, position, rotation }) {
  const meshRef = useRef(null);

  useEffect(() => {
    if (!meshRef.current) return;
    const dummy = new THREE.Object3D();
    const spacing = length / count;
    const start = -length / 2 + spacing / 2;

    for (let i = 0; i < count; i++) {
      dummy.position.set(0, 0, start + i * spacing);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  }, [count, length]);

  return (
    <instancedMesh
      ref={meshRef}
      args={[null, null, count]}
      position={position}
      rotation={rotation}
      castShadow
      receiveShadow
    >
      <boxGeometry args={[ribDepth, ribHeight, ribWidth]} />
      <meshStandardMaterial color="#365775" metalness={0.62} roughness={0.38} />
    </instancedMesh>
  );
}

function DoorLockRod({ xOffset }) {
  return (
    <group position={[xOffset, 0, 0.05]}>
      {/* Vertical galvanized steel locking bar */}
      <mesh castShadow>
        <cylinderGeometry args={[0.022, 0.022, 2.24, 12]} />
        <meshStandardMaterial color="#cdd8e4" metalness={0.9} roughness={0.22} />
      </mesh>
      {/* Top & bottom cam keepers */}
      <mesh position={[0, 1.09, -0.01]}>
        <boxGeometry args={[0.095, 0.11, 0.06]} />
        <meshStandardMaterial color="#182e46" metalness={0.72} roughness={0.36} />
      </mesh>
      <mesh position={[0, -1.09, -0.01]}>
        <boxGeometry args={[0.095, 0.11, 0.06]} />
        <meshStandardMaterial color="#182e46" metalness={0.72} roughness={0.36} />
      </mesh>
      {/* Mid guide bracket */}
      <mesh position={[0, 0.1, -0.01]}>
        <boxGeometry args={[0.08, 0.06, 0.05]} />
        <meshStandardMaterial color="#182e46" metalness={0.72} roughness={0.36} />
      </mesh>
      {/* YAS green safety handle */}
      <mesh position={[0.08, -0.34, 0.025]} rotation={[0, 0, 0.1]}>
        <boxGeometry args={[0.17, 0.048, 0.026]} />
        <meshStandardMaterial color="#27B52B" metalness={0.38} roughness={0.32} />
      </mesh>
    </group>
  );
}

function DoorHinges({ sideX }) {
  return (
    <>
      {[-0.85, -0.25, 0.35, 0.92].map((y, idx) => (
        <mesh key={idx} position={[sideX, y, 0.035]} castShadow>
          <boxGeometry args={[0.09, 0.075, 0.05]} />
          <meshStandardMaterial color="#1d354d" metalness={0.75} roughness={0.35} />
        </mesh>
      ))}
    </>
  );
}

export default function ShippingContainer3D({
  leftDoorRef,
  rightDoorRef,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  variant = 'navy',
  openBack = false,
  showInteriorLight = false,
}) {
  const metalBump = useMemo(() => createCorrugatedBump(), []);
  const floorTex = useMemo(() => createFloorPlankTexture(), []);

  // Realistic ISO 40ft container proportions
  const W = 2.52;
  const H = 2.62;
  const L = 5.6;
  const wallT = 0.07;

  const isGreen = variant === 'green';
  const mainColor = isGreen ? '#0b6e45' : '#2b4865';
  const frameColor = isGreen ? '#07482d' : '#1b3147';
  const stripeColor = isGreen ? '#8BD16D' : '#006B3F';

  const bodyMat = {
    color: mainColor,
    metalness: 0.62,
    roughness: 0.38,
    bumpMap: metalBump,
    bumpScale: 0.012,
  };

  const cornerPositions = [
    [-W / 2 + 0.09, H / 2 - 0.09, L / 2 - 0.09],
    [W / 2 - 0.09, H / 2 - 0.09, L / 2 - 0.09],
    [-W / 2 + 0.09, -H / 2 + 0.09, L / 2 - 0.09],
    [W / 2 - 0.09, -H / 2 + 0.09, L / 2 - 0.09],
    [-W / 2 + 0.09, H / 2 - 0.09, -L / 2 + 0.09],
    [W / 2 - 0.09, H / 2 - 0.09, -L / 2 + 0.09],
    [-W / 2 + 0.09, -H / 2 + 0.09, -L / 2 + 0.09],
    [W / 2 - 0.09, -H / 2 + 0.09, -L / 2 + 0.09],
  ];

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Timber/Steel Container Floor */}
      <mesh position={[0, -H / 2 + wallT / 2, 0]} receiveShadow castShadow>
        <boxGeometry args={[W - 0.06, wallT, L - 0.06]} />
        <meshStandardMaterial map={floorTex} roughness={0.78} metalness={0.12} />
      </mesh>

      {/* Roof Slab + Real 3D Roof Corrugation Ribs */}
      <mesh position={[0, H / 2 - wallT / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[W - 0.08, wallT, L - 0.08]} />
        <meshStandardMaterial {...bodyMat} />
      </mesh>
      <CorrugationRibs
        count={24}
        length={L - 0.36}
        ribWidth={0.11}
        ribHeight={0.045}
        ribDepth={W - 0.24}
        position={[0, H / 2 + 0.005, 0]}
        rotation={[0, 0, Math.PI / 2]}
      />

      {/* Left Side Wall + Real 3D Vertical Ribs */}
      <mesh position={[-W / 2 + wallT / 2, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[wallT, H - 0.14, L - 0.14]} />
        <meshStandardMaterial {...bodyMat} />
      </mesh>
      <CorrugationRibs
        count={26}
        length={L - 0.34}
        ribWidth={0.095}
        ribHeight={H - 0.3}
        ribDepth={0.048}
        position={[-W / 2 - 0.012, 0, 0]}
        rotation={[0, 0, 0]}
      />

      {/* Right Side Wall + Real 3D Vertical Ribs */}
      <mesh position={[W / 2 - wallT / 2, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[wallT, H - 0.14, L - 0.14]} />
        <meshStandardMaterial {...bodyMat} />
      </mesh>
      <CorrugationRibs
        count={26}
        length={L - 0.34}
        ribWidth={0.095}
        ribHeight={H - 0.3}
        ribDepth={0.048}
        position={[W / 2 + 0.012, 0, 0]}
        rotation={[0, 0, 0]}
      />

      {/* Optional Back Wall (opened when acting as a walk-through portal) */}
      {!openBack && (
        <>
          <mesh position={[0, 0, -L / 2 + wallT / 2]} castShadow receiveShadow>
            <boxGeometry args={[W - 0.14, H - 0.14, wallT]} />
            <meshStandardMaterial {...bodyMat} />
          </mesh>
          <CorrugationRibs
            count={10}
            length={W - 0.36}
            ribWidth={0.1}
            ribHeight={H - 0.32}
            ribDepth={0.045}
            position={[0, 0, -L / 2 - 0.012]}
            rotation={[0, Math.PI / 2, 0]}
          />
        </>
      )}

      {/* YAS Brand Accent Side Stripes */}
      <mesh position={[-W / 2 - 0.036, -H / 2 + 0.36, 0]}>
        <boxGeometry args={[0.016, 0.16, L - 0.36]} />
        <meshStandardMaterial color={stripeColor} metalness={0.35} roughness={0.3} />
      </mesh>
      <mesh position={[W / 2 + 0.036, -H / 2 + 0.36, 0]}>
        <boxGeometry args={[0.016, 0.16, L - 0.36]} />
        <meshStandardMaterial color={stripeColor} metalness={0.35} roughness={0.3} />
      </mesh>

      {/* Structural Top & Bottom Perimeter Rails */}
      {[H / 2 - 0.065, -H / 2 + 0.065].map((yPos, idx) => (
        <group key={`rails-${idx}`}>
          <mesh position={[-W / 2 + 0.065, yPos, 0]} castShadow>
            <boxGeometry args={[0.14, 0.14, L]} />
            <meshStandardMaterial color={frameColor} metalness={0.72} roughness={0.34} />
          </mesh>
          <mesh position={[W / 2 - 0.065, yPos, 0]} castShadow>
            <boxGeometry args={[0.14, 0.14, L]} />
            <meshStandardMaterial color={frameColor} metalness={0.72} roughness={0.34} />
          </mesh>
          <mesh position={[0, yPos, L / 2 - 0.065]} castShadow>
            <boxGeometry args={[W, 0.14, 0.14]} />
            <meshStandardMaterial color={frameColor} metalness={0.72} roughness={0.34} />
          </mesh>
          <mesh position={[0, yPos, -L / 2 + 0.065]} castShadow>
            <boxGeometry args={[W, 0.14, 0.14]} />
            <meshStandardMaterial color={frameColor} metalness={0.72} roughness={0.34} />
          </mesh>
        </group>
      ))}

      {/* Vertical Corner Posts */}
      {[
        [-W / 2 + 0.065, L / 2 - 0.065],
        [W / 2 - 0.065, L / 2 - 0.065],
        [-W / 2 + 0.065, -L / 2 + 0.065],
        [W / 2 - 0.065, -L / 2 + 0.065],
      ].map(([xPos, zPos], idx) => (
        <mesh key={`post-${idx}`} position={[xPos, 0, zPos]} castShadow>
          <boxGeometry args={[0.14, H, 0.14]} />
          <meshStandardMaterial color={frameColor} metalness={0.72} roughness={0.34} />
        </mesh>
      ))}

      {/* 8 Galvanized ISO Corner Castings */}
      {cornerPositions.map((pos, idx) => (
        <mesh key={`iso-${idx}`} position={pos} castShadow>
          <boxGeometry args={[0.19, 0.19, 0.19]} />
          <meshStandardMaterial color="#c2d0de" metalness={0.86} roughness={0.24} />
        </mesh>
      ))}

      {/* Warm Interior Portal Illumination */}
      {showInteriorLight && (
        <>
          <mesh position={[0, H / 2 - 0.095, 0.2]}>
            <boxGeometry args={[0.18, 0.02, L - 1.2]} />
            <meshBasicMaterial color="#e8f5ee" />
          </mesh>
          <pointLight position={[0, 0.85, 0.2]} intensity={3.6} distance={7.5} color="#fff7e8" />
        </>
      )}

      {/* Hinged Left Rear Door */}
      <group ref={leftDoorRef} position={[-W / 2 + 0.12, 0, L / 2 - 0.03]}>
        <group position={[(W - 0.24) / 4, 0, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[(W - 0.26) / 2, H - 0.26, 0.065]} />
            <meshStandardMaterial color="#213a54" metalness={0.62} roughness={0.38} />
          </mesh>
          {/* Rubber Perimeter Gasket */}
          <mesh position={[0, 0, 0.034]}>
            <boxGeometry args={[(W - 0.26) / 2, H - 0.26, 0.008]} />
            <meshStandardMaterial color="#0d1722" roughness={0.9} metalness={0.1} />
          </mesh>
          {/* Recessed Steel Door Panels */}
          <mesh position={[0, 0, 0.038]}>
            <boxGeometry args={[(W - 0.42) / 2, H - 0.42, 0.02]} />
            <meshStandardMaterial color="#2b4865" metalness={0.64} roughness={0.36} />
          </mesh>
          <DoorLockRod xOffset={-0.16} />
          <DoorLockRod xOffset={0.18} />
          <DoorHinges sideX={-(W - 0.26) / 4 + 0.02} />
        </group>
      </group>

      {/* Hinged Right Rear Door */}
      <group ref={rightDoorRef} position={[W / 2 - 0.12, 0, L / 2 - 0.03]}>
        <group position={[-(W - 0.24) / 4, 0, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[(W - 0.26) / 2, H - 0.26, 0.065]} />
            <meshStandardMaterial color="#213a54" metalness={0.62} roughness={0.38} />
          </mesh>
          <mesh position={[0, 0, 0.034]}>
            <boxGeometry args={[(W - 0.26) / 2, H - 0.26, 0.008]} />
            <meshStandardMaterial color="#0d1722" roughness={0.9} metalness={0.1} />
          </mesh>
          <mesh position={[0, 0, 0.038]}>
            <boxGeometry args={[(W - 0.42) / 2, H - 0.42, 0.02]} />
            <meshStandardMaterial color="#2b4865" metalness={0.64} roughness={0.36} />
          </mesh>
          <DoorLockRod xOffset={-0.18} />
          <DoorLockRod xOffset={0.16} />
          <DoorHinges sideX={(W - 0.26) / 4 - 0.02} />
        </group>
      </group>
    </group>
  );
}
