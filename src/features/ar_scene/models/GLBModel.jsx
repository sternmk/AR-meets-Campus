import { useGLTF } from "@react-three/drei";
import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { SkeletonUtils } from "three-stdlib";


export function GLBModel({
  modelPath,
  animation = "none",
  scale = 1,
  position = [0, 0, 0],
  rotationY = 0,
  yOffset = 0, // <-- neu
  onSelect,
  isSelected = false, // aktuell optional (noch kein Highlight eingebaut)
}) {
  const { scene } = useGLTF(modelPath);
  const groupRef = useRef(null);

  // Clone 1x pro scene (nicht jedes Render neu)
  const clonedScene = useMemo(() => {
    if (!scene) return null;
    return SkeletonUtils.clone(scene);
  }, [scene]);

  // Clone in die Group hängen
  useEffect(() => {
    if (!groupRef.current) return;
    groupRef.current.clear();
    if (clonedScene) groupRef.current.add(clonedScene);
  }, [clonedScene]);

  useFrame((state) => {
    if (!groupRef.current) return;

    if (animation === "rotate") {
      groupRef.current.rotation.y += 0.005;
    }

    if (animation === "float") {
      // Basis: position + yOffset
      groupRef.current.position.y =
        position[1] + yOffset + Math.sin(state.clock.elapsedTime) * 0.1;
    }
  });

  return (
    <group
      ref={groupRef}
      position={[position[0], position[1] + yOffset, position[2]]}
      rotation={[0, rotationY, 0]}
      scale={Array.isArray(scale) ? scale : [scale, scale, scale]}
      onPointerDown={(e) => {
        e.stopPropagation();
        onSelect?.();
      }}
    />
  );
}

export default GLBModel;
