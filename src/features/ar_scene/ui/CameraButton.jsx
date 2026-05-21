import { useState, useRef, useEffect } from "react";
import { Box, Cylinder, Text } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useCameraFollower } from "../hooks/useCameraFollower";
import { useThree } from "@react-three/fiber";

/**
 * @typedef {Object} CameraButtonProps
 * @property {string} label - Text auf dem Button
 * @property {[number, number, number]} [offset] - Position relativ zur Kamera [x, y, z]
 * @property {() => void} [onClick] - Funktion beim Klick
 * @property {string} [color] - Farbe des Buttons
 * @property {[number, number, number]} [size] - Größe des Buttons [width, height, depth]
 * @property {"box" | "disc"} [shape] - Geometrieform des Buttons
 * @property {[number, number, number]} [shapeArgs] - Für "disc": [radius, höhe, segmente]
 * @property {string} [textcolor] - Farbe des Textes
 * @property {number} [fontSize] - Schriftgröße des Textes
 * @property {[number, number, number]} [tilt] - Zusätzliche Rotation (Euler, Radiant) relativ zur Kamera [x,y,z]
 */

/**
 * 3D Button, der sich mit der Kamera mitbewegt
 * @param {CameraButtonProps} props
 */
function CameraButton({ 
  label,
  textcolor = "white",
  fontSize = 1,
  offset = [0.3, -0.7, -2], 
  onClick,
  color = "#4CAF50",
  size = [0.04, 0.02, 0.01],
  shape = "box",
  shapeArgs = [0.012, 0.008, 32],
  tilt = [0, 0, 0]
}) {
  const { camera } = useThree();
  const [message, setMessage] = useState("");
  const buttonRef = useCameraFollower(offset);
  const messageRef = useRef();
  const tiltQuat = useRef(new THREE.Quaternion());
  const lookAtTarget = useRef(new THREE.Vector3());

  useEffect(() => {
    // Kipp-Winkel in Quaternion umrechnen
    tiltQuat.current.setFromEuler(new THREE.Euler(tilt[0], tilt[1], tilt[2]));
  }, [tilt]);

  const handleClick = (e) => {
    e.stopPropagation();
    
    // Rufe die übergebene onClick-Funktion auf, falls vorhanden
    if (onClick) {
      const result = onClick();
      // Falls die onClick-Funktion einen String zurückgibt, zeige ihn als Nachricht
      if (typeof result === "string") {
        setMessage(result);
        setTimeout(() => setMessage(""), 3000);
      }
    } else {
      // Standard-Verhalten
      setMessage(`${label} wurde gedrückt!`);
      console.log(`Button "${label}" wurde gedrückt!`);
      setTimeout(() => setMessage(""), 3000);
    }
  };

  // Nachricht wird kontinuierlich an der Kamera positioniert
  useFrame(() => {
    if (messageRef.current && message) {
      // Nachricht vor der Kamera positionieren
      const messageOffset = new THREE.Vector3(0, 0.3, -1.5);
      messageOffset.applyQuaternion(camera.quaternion);
      messageRef.current.position.copy(camera.position).add(messageOffset);
      lookAtTarget.current.copy(camera.position);
      messageRef.current.lookAt(lookAtTarget.current);
      messageRef.current.quaternion.multiply(tiltQuat.current);
    }
  });

  return (
    <group>
      {/* 3D Button */}
      <group ref={buttonRef} onClick={handleClick}>
        {shape === "disc" ? (
          <Cylinder args={[shapeArgs[0], shapeArgs[0], shapeArgs[1], shapeArgs[2] || 32]} rotation={[Math.PI / 2, 0, 0]}>
            <meshStandardMaterial color={color} />
          </Cylinder>
        ) : (
          <Box args={size}>
            <meshStandardMaterial color={color} />
          </Box>
        )}
        <Text
          position={[0, 0, (shape === "disc" ? shapeArgs[1] : size[2]) / 2 + 0.01]}
          fontSize={fontSize * 0.008}
          color={textcolor}
          anchorX="center"
          anchorY="middle"
        >
          {label}
        </Text>
      </group>

      {/* Nachricht anzeigen wenn Button gedrückt wurde */}
      {message && (
        <group ref={messageRef}>
          <Text
            fontSize={0.15}
            color="#FFD700"
            anchorX="center"
            anchorY="middle"
          >
            {message}
          </Text>
        </group>
      )}
    </group>
  );
}

export default CameraButton;
