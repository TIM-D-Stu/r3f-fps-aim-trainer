import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { PointerLockControls, Stats } from "@react-three/drei";
import { Bloom, EffectComposer, SSAO, Vignette } from "@react-three/postprocessing";
import { EnvironmentScene } from "./components/Environment";
import { Player } from "./components/Player";
import { Shooter } from "./components/Shooter";
import { Targets } from "./components/Targets";
import { useGameStore } from "./store";

export default function App() {
  const score = useGameStore((state) => state.score);
  const targetCount = useGameStore((state) => state.targets.length);

  return (
    <>
      <Canvas
        shadows
        gl={{
          antialias: true,
          powerPreference: "high-performance"
        }}
        camera={{
          fov: 75,
          position: [0, 1.75, 10],
          near: 0.1,
          far: 120
        }}
      >
        <Stats className="stats" />

        <Suspense fallback={null}>
          <EnvironmentScene />
          <Targets />
          <Player />
          <Shooter />
        </Suspense>

        <PointerLockControls />

        <EffectComposer multisampling={8}>
          <SSAO radius={0.8} intensity={50} />
          <Bloom
            luminanceThreshold={1.5}
            luminanceSmoothing={0.5}
            intensity={1.5}
            mipmapBlur
          />
          <Vignette eskil={false} offset={0.2} darkness={0.9} />
        </EffectComposer>
      </Canvas>

      <div className="hud">
        <div className="crosshair" />
        <div className="score">
          Score {score} / {score + targetCount}
        </div>
        <div className="instructions">Click to lock mouse • WASD move • Space jump • LMB shoot</div>
      </div>
    </>
  );
}
