import { useMemo, useRef } from "react";
import { Mesh } from "three";
import { useFrame } from "@react-three/fiber";
import {
  Box,
  Environment as DreiEnvironment,
  MeshReflectorMaterial,
  Sky,
  TorusKnot
} from "@react-three/drei";
import * as THREE from "three";

type BoxObject = {
  position: [number, number, number];
  scale: [number, number, number];
  kind: "matte" | "mirror";
};

const arenaObjects: BoxObject[] = [
  // Boundary walls
  { position: [0, 3, -12], scale: [28, 6, 0.7], kind: "matte" },
  { position: [0, 3, 12], scale: [28, 6, 0.7], kind: "mirror" },
  { position: [-14, 3, 0], scale: [0.7, 6, 24], kind: "matte" },
  { position: [14, 3, 0], scale: [0.7, 6, 24], kind: "mirror" },

  // Cover blocks
  { position: [-7, 1.2, -4], scale: [2.2, 2.4, 3.2], kind: "matte" },
  { position: [6.5, 1.6, -2], scale: [3, 3.2, 1.4], kind: "mirror" },
  { position: [-2, 0.8, 5.5], scale: [4.5, 1.6, 1.4], kind: "matte" },
  { position: [8.2, 1.1, 6], scale: [2, 2.2, 2], kind: "mirror" },
  { position: [0, 2.2, -8], scale: [1.2, 4.4, 1.2], kind: "matte" }
];

function MovingLights() {
  const lights = useRef<THREE.PointLight[]>([]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;

    lights.current.forEach((light, index) => {
      const phase = index * Math.PI * 0.66;
      const radius = 6 + index * 1.8;

      light.position.x = Math.cos(t * (0.55 + index * 0.08) + phase) * radius;
      light.position.z = Math.sin(t * (0.7 + index * 0.1) + phase) * radius;
      light.position.y = 3.2 + Math.sin(t * 1.5 + phase) * 1.6;
    });
  });

  return (
    <>
      {[0, 1, 2].map((index) => (
        <pointLight
          key={index}
          ref={(node) => {
            if (node) lights.current[index] = node;
          }}
          color={index === 0 ? "#44ddff" : index === 1 ? "#a44dff" : "#ff315d"}
          intensity={70}
          distance={18}
          decay={2}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
      ))}
    </>
  );
}

function FloatingTorusKnots() {
  const knots = useRef<Mesh[]>([]);

  const positions = useMemo<[number, number, number][]>(
    () => [
      [-9, 3.5, -8],
      [9, 4.2, -7],
      [-10, 3.0, 8],
      [6, 5.2, 7]
    ],
    []
  );

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime;

    knots.current.forEach((mesh, index) => {
      if (!mesh) return;

      mesh.position.y = positions[index][1] + Math.sin(t * 1.4 + index) * 0.45;
      mesh.rotation.x += delta * (0.6 + index * 0.15);
      mesh.rotation.y += delta * (0.9 + index * 0.1);
    });
  });

  return (
    <>
      {positions.map((position, index) => (
        <TorusKnot
          key={index}
          ref={(node) => {
            if (node) knots.current[index] = node;
          }}
          args={[0.45, 0.14, 128, 16]}
          position={position}
          castShadow
          receiveShadow
        >
          <meshPhysicalMaterial
            color="#071018"
            emissive={index % 2 === 0 ? "#1a8cff" : "#8e24ff"}
            emissiveIntensity={1.5}
            metalness={1}
            roughness={0.08}
            clearcoat={1}
          />
        </TorusKnot>
      ))}
    </>
  );
}

export function EnvironmentScene() {
  return (
    <>
      <color attach="background" args={["#03040a"]} />
      <fog attach="fog" args={["#03040a", 18, 60]} />

      <Sky
        distance={450000}
        sunPosition={[0, -1, 0]}
        inclination={0.62}
        azimuth={0.25}
        turbidity={8}
        rayleigh={0.35}
      />

      <ambientLight intensity={0.15} color="#4666ff" />

      <DreiEnvironment preset="night" background={false} environmentIntensity={0.7} />

      <directionalLight
        position={[6, 12, 4]}
        intensity={4.5}
        color="#dff7ff"
        castShadow
        shadow-mapSize-width={4096}
        shadow-mapSize-height={4096}
        shadow-camera-left={-22}
        shadow-camera-right={22}
        shadow-camera-top={22}
        shadow-camera-bottom={-22}
        shadow-camera-near={0.5}
        shadow-camera-far={60}
      />

      <MovingLights />
      <FloatingTorusKnots />

      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[80, 80]} />
        <MeshReflectorMaterial
          blur={[0, 0]}
          resolution={2048}
          mirror={1}
          mixBlur={0.2}
          mixStrength={12}
          depthScale={0.8}
          minDepthThreshold={0.25}
          maxDepthThreshold={1.4}
          color="#04060c"
          metalness={1}
          roughness={0.03}
        />
      </mesh>

      {arenaObjects.map((object, index) => (
        <Box
          key={index}
          args={[1, 1, 1]}
          position={object.position}
          scale={object.scale}
          castShadow
          receiveShadow
        >
          {object.kind === "mirror" ? (
            <meshPhysicalMaterial
              color="#090d14"
              metalness={1}
              roughness={0}
              clearcoat={1}
              clearcoatRoughness={0}
            />
          ) : (
            <meshStandardMaterial color="#080a12" roughness={0.85} metalness={0.08} />
          )}
        </Box>
      ))}
    </>
  );
}
