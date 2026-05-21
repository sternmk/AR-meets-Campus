import { useState } from "react";

// ============================================================================
// PLACEHOLDER OBJECT COMPONENT
// ============================================================================
// Component for saving scene as draft
export function PlaceholderObject({ type }) {
  const [sceneObjects, setSceneObjects] = useState([]);

  const handleAddObject = () => {
    setSceneObjects((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        type: "chair",
        position: [1.2, 0, -2.5],
        rotation: [0, 1.57, 0],
        scale: [1, 1, 1],
      },
    ]);
  };

  const saveDraft = () => {
    const sceneDraft = {
      title: "iphone piano riff",
      author: typeof window !== "undefined" ? window.currentUser?.id : null,
      objects: sceneObjects,
      createdAt: new Date().toISOString(),
    };

    const draft = JSON.parse(localStorage.getItem("sceneDrafts")) || [];
    draft.push(sceneDraft);
    localStorage.setItem("sceneDrafts", JSON.stringify(draft));
  };

  return (
    <mesh>
      <boxGeometry />
      <meshStandardMaterial
        color={type === "chair" ? "pink" : "green"}
        wireframe
      />
    </mesh>
  );
}
