import { Box, Text } from "@react-three/drei";
import { useCameraFollower } from "../hooks/useCameraFollower";
import { CATALOG } from "../models/catalog";

/**
 * Objektplatzierungsmenü, das an der Kamera hängt
 */
function ObjectPlacementMenu({ onSelectObject, selectedObject = null }) {
  const menuRef = useCameraFollower([0, 0, -0.2]);

  const buttonSpacing = 0.02;
  const items = CATALOG;

  return (
    <group ref={menuRef}>
      {/* Menü-Hintergrund */}
      <Box
        args={[0.12, items.length * buttonSpacing + 0.02, 0.01]}
        position={[0, 0, -0.005]}
      >
        <meshStandardMaterial color="#1a1a1a" transparent opacity={0.85} />
      </Box>

      {/* Titel */}
      <Text
        position={[0, (items.length * buttonSpacing) / 2 + 0.02, 0.006]}
        fontSize={0.012}
        color="#ffffff"
        anchorX="center"
        anchorY="top"
      >
        Objekte
      </Text>

      {/* Buttons */}
      {items.map((item, index) => {
        const yPos =
          (items.length * buttonSpacing) / 2 -
          index * buttonSpacing -
          0.02;

        const isSelected = selectedObject === item.key;

        return (
          <group key={item.key}>
            {/* Button */}
            <Box
              args={[0.1, buttonSpacing - 0.003, 0.01]}
              position={[0, yPos, 0]}
              onPointerDown={(e) => {
                e.stopPropagation();
                onSelectObject(item.key);
              }}
            >
              <meshStandardMaterial
                color={isSelected ? "#2ecc71" : "#6b4f2a"}
                transparent
                opacity={isSelected ? 1 : 0.75}
              />
            </Box>

            {/* Label */}
            <Text
              position={[0, yPos, 0.006]}
              fontSize={0.011}
              color="#ffffff"
              anchorX="center"
              anchorY="middle"
            >
              {item.icon} {item.label}
            </Text>
          </group>
        );
      })}
    </group>
  );
}

export default ObjectPlacementMenu;
