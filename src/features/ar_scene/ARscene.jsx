import { useEffect, useMemo, useRef, useState } from "react";
import { Text } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { Canvas } from "@react-three/fiber";
import { XR, useXR, useXRHitTest } from "@react-three/xr";
import * as THREE from "three";

import CameraButton from "./ui/CameraButton";
import ObjectPlacementMenu from "./ui/ObjectPlacementMenu";
import GLBModel from "./models/GLBModel";

// Catalog reinziehen
import { CATALOG } from "./models/catalog";

/**
 * @typedef {[number, number, number]} Vector3
 */

/**
 * PlacedObject: ist ein Catalog-key (z.B. "stuhl", "sofa", ...)
 * @typedef {{ id: string; type: string; position: Vector3; rotationY: number }} PlacedObject
 */

// =====================================================
// ROTATION UI (NEU) – wird über dem ausgewählten Objekt angezeigt
// =====================================================
function RotationControls({
  position,
  onRotateLeft,
  onRotateRight,
  onUiClick,
}) {
  const groupRef = useRef(null);
  const { camera } = useThree();

  useFrame(() => {
    if (!groupRef.current) return;

    // Controls schweben über dem Objekt
    groupRef.current.position.set(position[0], position[1] + 0.25, position[2]);

    // Immer zur Kamera ausgerichtet
    groupRef.current.quaternion.copy(camera.quaternion);
  });

  return (
    <group ref={groupRef}>
      {/* Left */}
      <group position={[-0.15, 0, 0]}>
        <mesh
          onPointerDown={(e) => {
            e.stopPropagation();
            onUiClick?.();
            onRotateLeft?.();
          }}
        >
          <circleGeometry args={[0.05, 32]} />
          <meshBasicMaterial color="#4CAF50" transparent opacity={0.95} />
        </mesh>
        <Text position={[0, -0.08, 0]} fontSize={0.05} color="white">
          L
        </Text>
      </group>

      {/* Right */}
      <group position={[0.15, 0, 0]}>
        <mesh
          onPointerDown={(e) => {
            e.stopPropagation();
            onUiClick?.();
            onRotateRight?.();
          }}
        >
          <circleGeometry args={[0.05, 32]} />
          <meshBasicMaterial color="#2196F3" transparent opacity={0.95} />
        </mesh>
        <Text position={[0, -0.08, 0]} fontSize={0.05} color="white">
          R
        </Text>
      </group>
    </group>
  );
}

function ARSceneContent({ onExitAR, initialSceneData, store }) {
  // =====================================================
  // STATE (Objects / Rotation / Selection)
  // =====================================================
  /** @type {[Array<PlacedObject>, any]} */
  const [placedObjects, setPlacedObjects] = useState([]);

  const [menuOpen, setMenuOpen] = useState(false);

  /** selectedObjectType = Catalog Key oder null */
  /** @type {[string | null, any]} */
  const [selectedObjectType, setSelectedObjectType] = useState(null);

  /** @type {[(string | null), any]} */
  const [selected, setSelected] = useState(null);

  // UI/Status: ob wir gerade einen echten Hit-Test (Plane/Mesh) haben.
  const [hasHit, setHasHit] = useState(false);

  // Move-Mode trennt "ausgewählt" von "darf bewegt werden"
  const [isMoving, setIsMoving] = useState(false);

  // View Mode: nur zum Anschauen, ohne Bearbeitung
  const [isViewMode, setIsViewMode] = useState(false);

  // =====================================================
  // LOAD INITIAL SCENE DATA
  // =====================================================
  useEffect(() => {
    if (initialSceneData && Array.isArray(initialSceneData)) {
      setPlacedObjects(initialSceneData);
      setIsViewMode(true); // Aktiviere View Mode
    }
  }, [initialSceneData]);

  // =====================================================
  // SAVE/LOAD FUNCTIONS
  // =====================================================
  const saveScene = () => {
    const sceneName = prompt("Name für diese Szene eingeben:");
    if (!sceneName) return;

    const sceneDescription = prompt(
      "Beschreibung für diese Szene eingeben (optional):",
    );

    const sceneDraft = {
      title: sceneName,
      description:
        sceneDescription ||
        `${placedObjects.length} Objekte - Erstellt am ${new Date().toLocaleDateString()}`,
      author: typeof window !== "undefined" ? window.currentUser?.id : null,
      objects: placedObjects,
      createdAt: new Date().toISOString(),
    };

    const drafts = JSON.parse(localStorage.getItem("sceneDrafts")) || [];
    drafts.push(sceneDraft);
    localStorage.setItem("sceneDrafts", JSON.stringify(drafts));

    alert(`Szene "${sceneName}" gespeichert!`);

    // Trigger storage event for other components to reload
    window.dispatchEvent(new Event("sceneSaved"));

    // Exit AR and return to main menu
    if (onExitAR) {
      onExitAR();
    }
  };

  // =====================================================
  // CONSTANTS
  // =====================================================
  const ROTATION_STEP = Math.PI / 12; // 15 Grad
  const AIR_DISTANCE = 1.5; // Fallback: 1.5m vor Kamera
  const UI_SELECT_SUPPRESS_MS = 250;

  // HIT TEST: kurzer Hold, falls Tracking kurz droppt
  const HIT_HOLD_MS = 400;

  // =====================================================
  // XR (Session / Reticle)
  // =====================================================
  const session = useXR((xr) => xr.session);
  const { camera } = useThree();

  const reticleRef = useRef(null);
  const reticleMaterialRef = useRef(null);

  const tempDirRef = useRef(new THREE.Vector3());
  const tempPosRef = useRef(new THREE.Vector3());

  // =====================================================
  // HIT TEST REFS (NEU)
  // =====================================================
  const hasHitRef = useRef(false);
  const lastHitMsRef = useRef(0);
  const hitPositionRef = useRef(new THREE.Vector3());
  const hitMatrixRef = useRef(new THREE.Matrix4());

  // =====================================================
  // HIT TEST HOOK (NEU)
  // =====================================================
  useXRHitTest(
    (results, getWorldMatrix) => {
      if (!session) return;

      const nextHasHit = results.length > 0;
      hasHitRef.current = nextHasHit;

      if (nextHasHit) {
        lastHitMsRef.current = performance.now();
        getWorldMatrix(hitMatrixRef.current, results[0]);
        hitPositionRef.current.setFromMatrixPosition(hitMatrixRef.current);
      }
    },
    "viewer",
    ["plane", "mesh"],
  );

  // Wenn UI-Buttons gedrückt werden, ignorieren wir kurz den nächsten XR-Select.
  const lastUiInteractionMsRef = useRef(0);
  const markUiInteraction = () => {
    lastUiInteractionMsRef.current = performance.now();
  };

  // Wenn ein platziertes Objekt angeklickt wird, feuert oft zusätzlich ein XR "select".
  const suppressNextSelectRef = useRef(false);
  const suppressSelectUntilMsRef = useRef(0);

  const suppressNextSelect = () => {
    suppressNextSelectRef.current = true;
    suppressSelectUntilMsRef.current = performance.now() + 400;
  };

  /** @param {string} id */
  const handleSelectPlacedObject = (id) => {
    suppressNextSelect();
    setSelected(id);

    // Wenn man ein Objekt anklickst, darf es (bei Place) bewegt werden.
    setIsMoving(true);
  };

  const getAirPlacementPosition = () => {
    camera.getWorldDirection(tempDirRef.current);
    tempPosRef.current
      .copy(camera.position)
      .add(tempDirRef.current.multiplyScalar(AIR_DISTANCE));
    return tempPosRef.current;
  };

  // =====================================================
  // CATALOG HELPERS
  // =====================================================
  const catalogByKey = useMemo(() => {
    const map = new Map();
    for (const item of CATALOG) map.set(item.key, item);
    return map;
  }, []);

  const getCatalogItem = (key) => {
    if (!key) return null;
    return catalogByKey.get(key) || null;
  };

  // =====================================================
  // EVENT HANDLERS (Select / Menu)
  // =====================================================
  /** @param {string} typeKey (Catalog Key) */
  const handleSelectObjectType = (typeKey) => {
    markUiInteraction();
    setSelectedObjectType(typeKey);
    setMenuOpen(false);

    // Typ auswählen darf NIEMALS ein altes Objekt bewegen
    setIsMoving(false);
  };

  // =====================================================
  // PLACEMENT (HitTest zuerst, sonst Air)
  // =====================================================
  /** @param {THREE.Vector3} vec */
  const placeAtVector = (vec) => {
    const newPos = /** @type {Vector3} */ ([vec.x, vec.y, vec.z]);

    // Wenn ein Objekttyp ausgewählt ist: neues Objekt erzeugen
    if (selectedObjectType) {
      const newObject = {
        id: `${selectedObjectType}-${Date.now()}`,
        type: selectedObjectType, // Catalog key speichern
        position: newPos,
        rotationY: 0,
      };

      setPlacedObjects((prev) => [...prev, newObject]);
      setSelected(newObject.id);
      setSelectedObjectType(null);

      // Placement abgeschlossen => nicht automatisch weiter "ziehen"
      setIsMoving(false);
      return;
    }

    // Sonst: nur platzierte Objekte verschieben (wenn eins ausgewählt ist)
    // nur verschieben, wenn isMoving aktiv ist
    if (!selected || !isMoving) return;

    setPlacedObjects((prev) =>
      prev.map((obj) =>
        obj.id === selected ? { ...obj, position: newPos } : obj,
      ),
    );

    // Nach erfolgreichem Move wieder fixieren
    setIsMoving(false);
  };

  // placeSelected nutzt jetzt HitTest (grün) oder Air (gelb)
  const placeSelected = () => {
    const now = performance.now();
    const effectiveHasHit =
      hasHitRef.current || now - lastHitMsRef.current < HIT_HOLD_MS;

    const target = effectiveHasHit
      ? hitPositionRef.current
      : getAirPlacementPosition();
    placeAtVector(target);
  };

  const deleteSelected = () => {
    if (!selected) return;
    setPlacedObjects((prev) => prev.filter((o) => o.id !== selected));
    setSelected(null);

    // wenn gelöscht, kein move
    setIsMoving(false);
  };

  // =====================================================
  // ROTATION
  // =====================================================
  /** @param {"left" | "right"} direction */
  const rotateSelected = (direction) => {
    const delta = direction === "left" ? -ROTATION_STEP : ROTATION_STEP;
    if (!selected) return;

    setPlacedObjects((prev) =>
      prev.map((obj) =>
        obj.id === selected
          ? { ...obj, rotationY: obj.rotationY + delta }
          : obj,
      ),
    );
  };

  // Reticle folgt HitTest (grün) oder Air (gelb)
  useFrame(() => {
    if (!reticleRef.current) return;

    if (!session) {
      reticleRef.current.visible = false;
      return;
    }

    const now = performance.now();
    const effectiveHasHit =
      hasHitRef.current || now - lastHitMsRef.current < HIT_HOLD_MS;

    // optional: React-State für Debug/Overlay
    if (hasHit !== effectiveHasHit) setHasHit(effectiveHasHit);

    const target = effectiveHasHit
      ? hitPositionRef.current
      : getAirPlacementPosition();

    reticleRef.current.visible = true;
    reticleRef.current.position.copy(target);
    reticleRef.current.rotation.set(-Math.PI / 2, 0, 0);

    // Visuelles Feedback: grün = Hit, gelb = Air
    if (reticleMaterialRef.current) {
      const material = reticleMaterialRef.current;

      if (effectiveHasHit) {
        material.color.set("#00ff88");
        material.opacity = 0.9;
      } else {
        material.color.set("#ffcc00");
        material.opacity = 0.6;
      }

      material.transparent = true;
      material.needsUpdate = true;
    }
  });

  // Tap in AR => placeSelected
  useEffect(() => {
    if (!session) return;

    const onSelectAR = () => {
      // 1) UI hat gerade interagiert? -> block
      const msSinceUi = performance.now() - lastUiInteractionMsRef.current;
      if (msSinceUi >= 0 && msSinceUi < UI_SELECT_SUPPRESS_MS) return;

      // 2) Select-Klick kam vom Objekt-Tap? -> block einmalig
      if (suppressNextSelectRef.current) {
        suppressNextSelectRef.current = false;
        return;
      }
      if (performance.now() < suppressSelectUntilMsRef.current) return;

      placeSelected();
    };

    session.addEventListener("select", onSelectAR);
    return () => session.removeEventListener("select", onSelectAR);
  }, [session, selected, selectedObjectType]);

  // =====================================================
  // SELECTED PLACED OBJECT (für Rotation UI)
  // =====================================================
  const selectedPlacedObject = useMemo(() => {
    if (!selected) return null;
    return placedObjects.find((o) => o.id === selected) || null;
  }, [selected, placedObjects]);

  return (
    <>
      <ambientLight intensity={1} />
      <directionalLight position={[2, 5, 2]} />

      {/* Reticle */}
      <mesh ref={reticleRef} visible={false}>
        <ringGeometry args={[0.06, 0.08, 32]} />
        <meshBasicMaterial
          ref={reticleMaterialRef}
          color="lightblue"
          transparent
          opacity={0.9}
        />
      </mesh>

      {/* Platzierte Objekte */}
      {placedObjects.map((obj) => {
        const item = getCatalogItem(obj.type);

        // Fallback falls key nicht existiert (sollte nicht passieren)
        if (!item || item.kind !== "glb") return null;

        return (
          <GLBModel
            key={obj.id}
            modelPath={item.src}
            position={obj.position}
            rotationY={obj.rotationY}
            scale={item.scale ?? 1}
            yOffset={item.yOffset ?? 0}
            isSelected={selected === obj.id}
            onSelect={() => handleSelectPlacedObject(obj.id)}
          />
        );
      })}

      {/* 3D Menü */}
      {menuOpen && (
        <ObjectPlacementMenu
          onSelectObject={handleSelectObjectType}
          selectedObject={selectedObjectType}
        />
      )}

      {/* Buttons */}
      {!isViewMode && (
        <CameraButton
          label="☰"
          offset={[0, -0.06, -0.15]}
          color="#ffb5c0"
          shape="disc"
          onClick={() => {
            markUiInteraction();

            // Menü öffnen/close darf NICHT move aktivieren
            setIsMoving(false);

            setMenuOpen((v) => !v);
            return "";
          }}
        />
      )}

      {!isViewMode && (
        <CameraButton
          label="💾"
          offset={[0.04, 0.09, -0.2]}
          color="#ffb5c0"
          shape="disc"
          onClick={() => {
            markUiInteraction();
            saveScene();
            return "Szene wird gespeichert...";
          }}
        />
      )}

      {/* Exit Button - always available */}
      <CameraButton
        label="✕"
        offset={[-0.04, 0.09, -0.2]}
        color={isViewMode ? "#4CAF50" : "#ffb5c0"}
        shape="disc"
        onClick={async () => {
          markUiInteraction();
          // End XR session
          if (session) {
            try {
              await session.end();
            } catch (error) {
              console.error("Error ending XR session:", error);
            }
          }
          // Return to main menu
          if (onExitAR) {
            onExitAR();
          }
          return "Beende AR";
        }}
      />

      {!isViewMode && (
        <CameraButton
          label="⇓"
          offset={[0.04, -0.08, -0.2]}
          color="#ffb5c0"
          shape="disc"
          onClick={() => {
            markUiInteraction();
            placeSelected();
            return "";
          }}
        />
      )}

      {!isViewMode && (
        <CameraButton
          label="🗑"
          offset={[-0.04, -0.08, -0.2]}
          color="#ff0000"
          shape="disc"
          onClick={() => {
            markUiInteraction();
            deleteSelected();
            return "Löschen!";
          }}
        />
      )}

      {/* Status Text - only in edit mode */}
      {!isViewMode && (
        <Text position={[0, 2.5, -2]} fontSize={0.18} color="yellow">
          {selectedObjectType
            ? `Modus: ${selectedObjectType} platzieren – tippen zum Setzen`
            : selected
              ? isMoving
                ? "Ausgewählt – Place bewegt das Objekt"
                : "Ausgewählt – fixiert"
              : ""}
          {session && !hasHit
            ? "\nKeine Fläche erkannt → Fallback vor Kamera"
            : ""}
        </Text>
      )}

      {/* =====================================================
          ROTATION UI - only in edit mode
          ===================================================== */}
      {!isViewMode && selectedPlacedObject && (
        <RotationControls
          position={selectedPlacedObject.position}
          onRotateLeft={() => rotateSelected("left")}
          onRotateRight={() => rotateSelected("right")}
          onUiClick={markUiInteraction}
        />
      )}
    </>
  );
}

export default function ARScene({ store, onExitAR, initialSceneData }) {
  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        zIndex: 1000,
      }}
    >
      <Canvas style={{ width: "100%", height: "100%", background: "#000000" }}>
        <XR store={store}>
          <ARSceneContent
            onExitAR={onExitAR}
            initialSceneData={initialSceneData}
            store={store}
          />
        </XR>
      </Canvas>
    </div>
  );
}
