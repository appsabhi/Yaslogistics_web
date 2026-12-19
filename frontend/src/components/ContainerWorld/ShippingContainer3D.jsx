import { useMemo } from 'react';
import * as THREE from 'three';

/**
 * Generates a procedural corrugated steel bump + roughness texture
 * so studio lighting produces realistic metallic ribs without external assets.
 */
function createCorrugatedTextures() {
  const width = 512;
  const height = 256;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bCtx = bumpCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = width;
  roughCanvas.height = height;
  const rCtx = roughCanvas.getContext('2d');

  const ribs = 24;
  const ribW = width / ribs;

  for (let i = 0; i < ribs; i++) {
    const x = i * ribW;
    const grad = bCtx.createLinearGradient(x, 0, x + ribW, 0);
    grad.addColorStop(0.0, '#2a2a2a');
    grad.addColorStop(0.2, '#e2e2e2');
    grad.addColorStop(0.55, '#f5f5f5');
    grad.addColorStop(0.75, '#2a2a2a');
    grad.addColorStop(1.0, '#222222');
    bCtx.fillStyle = grad;
    bCtx.fillRect(x, 0, ribW + 1, height);

    const rGrad = rCtx.createLinearGradient(x, 0, x + ribW, 0);
    rGrad.addColorStop(0.0, '#8a8a8a');
    rGrad.addColorStop(0.4, '#5a5a5a');
    rGrad.addColorStop(0.8, '#969696');
    rGrad.addColorStop(1.0, '#787878');
    rCtx.fillStyle = rGrad;
    rCtx.fillRect(x, 0, ribW + 1, height);
  }

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.ClampToEdgeWrapping;
  bumpMap.repeat.set(2, 1);

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.ClampToEdgeWrapping;
  roughnessMap.repeat.set(2, 1);

  return { bumpMap, roughnessMap };
}

function DoorLockRod({ xOffset }) {
  return (
    <group position={[xOffset, 0, 0.045]}>
      {/* Vertical galvanized locking bar */}
      <mesh castShadow>
        <cylinderGeometry args={[0.022, 0.022, 2.18, 12]} />
        <meshStandardMaterial color="#b9c6d3" metalness={0.88} roughness={0.25} />
      </mesh>
      {/* Top & bottom cam keepers */}
      <mesh position={[0, 1.06, -0.01]}>
        <boxGeometry args={[0.09, 0.1, 0.06]} />
        <meshStandardMaterial color="#182b3e" metalness={0.7} roughness={0.4} />
      </mesh>
      <mesh position={[0, -1.06, -0.01]}>
        <boxGeometry args={[0.09, 0.1, 0.06]} />
        <meshStandardMaterial color="#182b3e" metalness={0.7} roughness={0.4} />
      </mesh>
      {/* Latch handle */}
      <mesh position={[0.07, -0.35, 0.02]} rotation={[0, 0, 0.12]}>
        <boxGeometry args={[0.16, 0.045, 0.025]} />
        <meshStandardMaterial color="#27B52B" metalness={0.4} roughness={0.35} />
      </mesh>
    </group>
  );
}

export default function ShippingContainer3D({
  leftDoorRef,
  rightDoorRef,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
}) {
  const { bumpMap, roughnessMap } = useMemo(() => createCorrugatedTextures(), []);

  // ISO 40ft container proportions scaled cleanly for viewport
  const W = 2.44;
  const H = 2.59;
  const L = 5.6;
  const wallT = 0.08;

  const bodyMatProps = {
    color: '#102740',
    metalness: 0.68,
    roughness: 0.42,
    bumpMap,
    bumpScale: 0.045,
    roughnessMap,
  };

  const frameColor = '#091829';
  const accentGreen = '#006B3F';

  const cornerPositions = [
    [-W / 2 + 0.08, H / 2 - 0.08, L / 2 - 0.08],
    [W / 2 - 0.08, H / 2 - 0.08, L / 2 - 0.08],
    [-W / 2 + 0.08, -H / 2 + 0.08, L / 2 - 0.08],
    [W / 2 - 0.08, -H / 2 + 0.08, L / 2 - 0.08],
    [-W / 2 + 0.08, H / 2 - 0.08, -L / 2 + 0.08],
    [W / 2 - 0.08, H / 2 - 0.08, -L / 2 + 0.08],
    [-W / 2 + 0.08, -H / 2 + 0.08, -L / 2 + 0.08],
    [W / 2 - 0.08, -H / 2 + 0.08, -L / 2 + 0.08],
  ];

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Floor */}
      <mesh position={[0, -H / 2 + wallT / 2, 0]} receiveShadow castShadow>
        <boxGeometry args={[W - 0.04, wallT, L - 0.04]} />
        <meshStandardMaterial color="#1a242f" metalness={0.3} roughness={0.85} />
      </mesh>

      {/* Roof (corrugated) */}
      <mesh position={[0, H / 2 - wallT / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[W - 0.06, wallT, L - 0.06]} />
        <meshStandardMaterial {...bodyMatProps} />
      </mesh>

      {/* Left & Right Corrugated Side Walls */}
      <mesh position={[-W / 2 + wallT / 2, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[wallT, H - 0.16, L - 0.16]} />
        <meshStandardMaterial {...bodyMatProps} />
      </mesh>
      <mesh position={[W / 2 - wallT / 2, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[wallT, H - 0.16, L - 0.16]} />
        <meshStandardMaterial {...bodyMatProps} />
      </mesh>

      {/* Back Wall */}
      <mesh position={[0, 0, -L / 2 + wallT / 2]} castShadow receiveShadow>
        <boxGeometry args={[W - 0.16, H - 0.16, wallT]} />
        <meshStandardMaterial {...bodyMatProps} />
      </mesh>

      {/* YAS Deep Green Architectural Side Bands */}
      <mesh position={[-W / 2 - 0.004, -H / 2 + 0.34, 0]}>
        <boxGeometry args={[0.015, 0.18, L - 0.36]} />
        <meshStandardMaterial color={accentGreen} metalness={0.45} roughness={0.35} />
      </mesh>
      <mesh position={[W / 2 + 0.004, -H / 2 + 0.34, 0]}>
        <boxGeometry args={[0.015, 0.18, L - 0.36]} />
        <meshStandardMaterial color={accentGreen} metalness={0.45} roughness={0.35} />
      </mesh>

      {/* Structural Perimeter Rails */}
      {[H / 2 - 0.06, -H / 2 + 0.06].map((yPos, idx) => (
        <group key={`rails-${idx}`}>
          <mesh position={[-W / 2 + 0.06, yPos, 0]} castShadow>
            <boxGeometry args={[0.13, 0.13, L]} />
            <meshStandardMaterial color={frameColor} metalness={0.75} roughness={0.38} />
          </mesh>
          <mesh position={[W / 2 - 0.06, yPos, 0]} castShadow>
            <boxGeometry args={[0.13, 0.13, L]} />
            <meshStandardMaterial color={frameColor} metalness={0.75} roughness={0.38} />
          </mesh>
          <mesh position={[0, yPos, L / 2 - 0.06]} castShadow>
            <boxGeometry args={[W, 0.13, 0.13]} />
            <meshStandardMaterial color={frameColor} metalness={0.75} roughness={0.38} />
          </mesh>
          <mesh position={[0, yPos, -L / 2 + 0.06]} castShadow>
            <boxGeometry args={[W, 0.13, 0.13]} />
            <meshStandardMaterial color={frameColor} metalness={0.75} roughness={0.38} />
          </mesh>
        </group>
      ))}

      {/* Vertical Corner Posts */}
      {[
        [-W / 2 + 0.06, L / 2 - 0.06],
        [W / 2 - 0.06, L / 2 - 0.06],
        [-W / 2 + 0.06, -L / 2 + 0.06],
        [W / 2 - 0.06, -L / 2 + 0.06],
      ].map(([xPos, zPos], idx) => (
        <mesh key={`post-${idx}`} position={[xPos, 0, zPos]} castShadow>
          <boxGeometry args={[0.13, H, 0.13]} />
          <meshStandardMaterial color={frameColor} metalness={0.75} roughness={0.38} />
        </mesh>
      ))}

      {/* 8 ISO Corner Castings */}
      {cornerPositions.map((pos, idx) => (
        <mesh key={`iso-${idx}`} position={pos} castShadow>
          <boxGeometry args={[0.18, 0.18, 0.18]} />
          <meshStandardMaterial color="#8fa0b2" metalness={0.85} roughness={0.28} />
        </mesh>
      ))}

      {/* Hinged Left Rear Door (pivots on outer left corner) */}
      <group ref={leftDoorRef} position={[-W / 2 + 0.11, 0, L / 2 - 0.04]}>
        <group position={[(W - 0.22) / 4, 0, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[(W - 0.24) / 2, H - 0.26, 0.06]} />
            <meshStandardMaterial {...bodyMatProps} color="#0c2238" />
          </mesh>
          <DoorLockRod xOffset={-0.14} />
          <DoorLockRod xOffset={0.18} />
        </group>
      </group>

      {/* Hinged Right Rear Door (pivots on outer right corner) */}
      <group ref={rightDoorRef} position={[W / 2 - 0.11, 0, L / 2 - 0.04]}>
        <group position={[-(W - 0.22) / 4, 0, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[(W - 0.24) / 2, H - 0.26, 0.06]} />
            <meshStandardMaterial {...bodyMatProps} color="#0c2238" />
          </mesh>
          <DoorLockRod xOffset={-0.18} />
          <DoorLockRod xOffset={0.14} />
        </group>
      </group>
    </group>
  );
}
