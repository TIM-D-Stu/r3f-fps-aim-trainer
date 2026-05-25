# R3F FPS Aim Trainer

A fast-paced 3D FPS aim-trainer built with:

- React
- React Three Fiber
- @react-three/drei
- three
- @react-three/postprocessing
- Zustand
- TypeScript
- Vite

## Run

```bash
npm install
npm run dev
```

Then open the local Vite URL.

## Controls

- Click the screen to lock pointer
- WASD to move
- Space to jump
- Left mouse button to shoot
- Aim with mouse

## Main files

- `src/App.tsx` — Canvas, Stats, PointerLockControls, postprocessing
- `src/components/Environment.tsx` — moody sci-fi environment, lighting, reflector floor, walls, dynamic lights, torus knots
- `src/components/Player.tsx` — custom FPS movement, jump, gravity, floor collision
- `src/components/Shooter.tsx` — center-screen raycast shooting
- `src/components/Targets.tsx` — glowing dynamic bouncing targets
- `src/store.ts` — Zustand game state
