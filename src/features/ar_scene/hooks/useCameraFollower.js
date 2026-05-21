import { useRef } from "react";
import { useThree, useFrame } from "@react-three/fiber";
import * as THREE from "three";

/**
 * Custom Hook für Objekte, die der Kamera folgen und zu ihr schauen
 * @param {[number, number, number]} offset - Position relativ zur Kamera [x, y, z]
 * @returns {React.MutableRefObject} ref - Die Group-Referenz zum Zurückgeben in ein <group>
 * 
 * @example
 * const ref = useCameraFollower([0, 0, -2]);
 * return <group ref={ref}>...</group>
 */
export function useCameraFollower(offset = [0, 0, -2]) {
  const { camera } = useThree();
  const ref = useRef();
  const lookAtTarget = useRef(new THREE.Vector3());

  useFrame(() => {
    if (ref.current) {
      // Erstelle einen Offset-Vektor basierend auf den Props
      const offsetVec = new THREE.Vector3(...offset);

      // Transformiere den Offset basierend auf der Kamera-Rotation
      offsetVec.applyQuaternion(camera.quaternion);

      // Setze die Position relativ zur Kamera
      ref.current.position.copy(camera.position).add(offsetVec);

      // Schaue zur Kamera, aber folge nicht deren Rotation bei Kopfdrehung
      lookAtTarget.current.copy(camera.position);
      ref.current.lookAt(lookAtTarget.current);
    }
  });

  return ref;
}
