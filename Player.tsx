import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

const PLAYER_HEIGHT = 1.75;
const FLOOR_Y = PLAYER_HEIGHT;
const MOVE_SPEED = 8.5;
const JUMP_SPEED = 7.5;
const GRAVITY = 22;

export function Player() {
  const { camera } = useThree();

  const keys = useRef({
    forward: false,
    backward: false,
    left: false,
    right: false
  });

  const velocity = useRef(new THREE.Vector3());
  const direction = useMemo(() => new THREE.Vector3(), []);
  const forward = useMemo(() => new THREE.Vector3(), []);
  const right = useMemo(() => new THREE.Vector3(), []);
  const onGround = useRef(true);

  useEffect(() => {
    camera.position.set(0, PLAYER_HEIGHT, 10);

    const down = (event: KeyboardEvent) => {
      switch (event.code) {
        case "KeyW":
          keys.current.forward = true;
          break;
        case "KeyS":
          keys.current.backward = true;
          break;
        case "KeyA":
          keys.current.left = true;
          break;
        case "KeyD":
          keys.current.right = true;
          break;
        case "Space":
          if (onGround.current) {
            velocity.current.y = JUMP_SPEED;
            onGround.current = false;
          }
          break;
      }
    };

    const up = (event: KeyboardEvent) => {
      switch (event.code) {
        case "KeyW":
          keys.current.forward = false;
          break;
        case "KeyS":
          keys.current.backward = false;
          break;
        case "KeyA":
          keys.current.left = false;
          break;
        case "KeyD":
          keys.current.right = false;
          break;
      }
    };

    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);

    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, [camera]);

  useFrame((_, delta) => {
    direction.set(0, 0, 0);

    const cameraWorldDirection = new THREE.Vector3();
    camera.getWorldDirection(cameraWorldDirection);

    forward.set(cameraWorldDirection.x, 0, cameraWorldDirection.z).normalize();
    right.crossVectors(forward, camera.up).normalize();

    if (keys.current.forward) direction.add(forward);
    if (keys.current.backward) direction.sub(forward);
    if (keys.current.right) direction.add(right);
    if (keys.current.left) direction.sub(right);

    if (direction.lengthSq() > 0) {
      direction.normalize().multiplyScalar(MOVE_SPEED);
      velocity.current.x = direction.x;
      velocity.current.z = direction.z;
    } else {
      velocity.current.x = THREE.MathUtils.damp(velocity.current.x, 0, 12, delta);
      velocity.current.z = THREE.MathUtils.damp(velocity.current.z, 0, 12, delta);
    }

    velocity.current.y -= GRAVITY * delta;

    camera.position.addScaledVector(velocity.current, delta);

    // Hard arena boundary clamp, matching the wall layout.
    camera.position.x = THREE.MathUtils.clamp(camera.position.x, -12.7, 12.7);
    camera.position.z = THREE.MathUtils.clamp(camera.position.z, -10.7, 10.7);

    // Hard floor collision.
    if (camera.position.y <= FLOOR_Y) {
      camera.position.y = FLOOR_Y;
      velocity.current.y = 0;
      onGround.current = true;
    }
  });

  return null;
}
