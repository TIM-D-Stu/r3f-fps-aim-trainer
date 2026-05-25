import { useEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useGameStore } from "../store";

function findTargetObject(object: THREE.Object3D | null): THREE.Object3D | null {
  let current: THREE.Object3D | null = object;

  while (current) {
    if (current.userData?.isTarget) return current;
    current = current.parent;
  }

  return null;
}

export function Shooter() {
  const { camera, scene } = useThree();
  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const center = useMemo(() => new THREE.Vector2(0, 0), []);
  const shootTarget = useGameStore((state) => state.shootTarget);

  useEffect(() => {
    const shoot = (event: MouseEvent) => {
      if (event.button !== 0) return;

      raycaster.setFromCamera(center, camera);

      const hits = raycaster.intersectObjects(scene.children, true);
      const targetHit = hits
        .map((hit) => findTargetObject(hit.object))
        .find((object): object is THREE.Object3D => Boolean(object));

      if (!targetHit) return;

      const id = targetHit.userData.targetId as string | undefined;
      if (id) shootTarget(id);
    };

    window.addEventListener("pointerdown", shoot);

    return () => {
      window.removeEventListener("pointerdown", shoot);
    };
  }, [camera, center, raycaster, scene, shootTarget]);

  return null;
}
