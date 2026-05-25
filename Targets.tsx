import { useMemo, useRef } from "react";
import { Mesh } from "three";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { TargetData, useGameStore } from "../store";

const ROOM = {
  minX: -12.5,
  maxX: 12.5,
  minZ: -10.5,
  maxZ: 10.5,
  floorY: 0.45,
  ceilingY: 7.0
};

const TARGET_SIZE = 0.85;
const GRAVITY = 5.5;
const DAMPER = 0.88;

function makeInitialVelocity(id: string) {
  const seed = [...id].reduce((sum, char) => sum + char.charCodeAt(0), 0);

  return new THREE.Vector3(
    ((seed % 7) - 3) * 0.85 || 1.2,
    2.5 + (seed % 5) * 0.35,
    (((seed * 3) % 9) - 4) * 0.7 || -1.1
  );
}

function Target({ target }: { target: TargetData }) {
  const mesh = useRef<Mesh>(null);
  const velocity = useRef(makeInitialVelocity(target.id));
  const position = useMemo(() => new THREE.Vector3(...target.position), [target.position]);

  useFrame((_, delta) => {
    if (!mesh.current) return;

    velocity.current.y -= GRAVITY * delta;
    position.addScaledVector(velocity.current, delta);

    if (position.x < ROOM.minX || position.x > ROOM.maxX) {
      position.x = THREE.MathUtils.clamp(position.x, ROOM.minX, ROOM.maxX);
      velocity.current.x *= -DAMPER;
    }

    if (position.z < ROOM.minZ || position.z > ROOM.maxZ) {
      position.z = THREE.MathUtils.clamp(position.z, ROOM.minZ, ROOM.maxZ);
      velocity.current.z *= -DAMPER;
    }

    if (position.y < ROOM.floorY) {
      position.y = ROOM.floorY;
      velocity.current.y = Math.abs(velocity.current.y) * DAMPER + 1.2;
    }

    if (position.y > ROOM.ceilingY) {
      position.y = ROOM.ceilingY;
      velocity.current.y *= -DAMPER;
    }

    mesh.current.position.copy(position);
    mesh.current.rotation.x += delta * 1.8;
    mesh.current.rotation.y += delta * 2.2;
  });

  return (
    <mesh
      ref={mesh}
      position={target.position}
      castShadow
      receiveShadow
      userData={{
        isTarget: true,
        targetId: target.id
      }}
    >
      <boxGeometry args={[TARGET_SIZE, TARGET_SIZE, TARGET_SIZE]} />
      <meshPhysicalMaterial
        color="#ff1a1a"
        emissive="#ff0000"
        emissiveIntensity={5}
        metalness={0.65}
        roughness={0.12}
        clearcoat={1}
      />
    </mesh>
  );
}

export function Targets() {
  const targets = useGameStore((state) => state.targets);

  return (
    <>
      {targets.map((target) => (
        <Target key={target.id} target={target} />
      ))}
    </>
  );
}
