// src/app/App.jsx
import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { XR, createXRStore } from "@react-three/xr";
import ARScene from "../features/ar_scene/ARScene";
import MuseumHud from "../features/ar_scene/ui/MuseumHud";
import "./App.css";

const store = createXRStore();

function App() {
  const [arSupported, setArSupported] = useState(null);
  const [error, setError] = useState("");
  const [inXR, setInXR] = useState(false);
  const [hudCollapsed, setHudCollapsed] = useState(false);

  const arApiRef = useRef(null);

  const catalogOptions = useMemo(
    () => [
      { value: "bench", label: "Bank" },
      { value: "tree", label: "Baum" },
    ],
    []
  );

  const [catalogValue, setCatalogValue] = useState("bench");

  useEffect(() => {
    navigator.xr?.isSessionSupported("immersive-ar").then(
      (ok) => setArSupported(ok),
      () => setArSupported(false)
    );
  }, []);

  const handleEnterAR = async () => {
    try {
      await store.enterAR({
        sessionInit: {
          
          requiredFeatures: ["hit-test", "dom-overlay"],
          domOverlay: { root: document.body },
        },
      });
      setInXR(true);
    } catch (e) {
      setError(String(e));
    }
  };

  const handleExitXR = async () => {
    await arApiRef.current?.session?.end();
    setInXR(false);
    setHudCollapsed(false);
  };

  return (
    <div className="app">
      <Canvas>
        <XR store={store}>
          <ARScene
            onApiReady={(api) => {
              arApiRef.current = api;
              setInXR(Boolean(api?.session));
            }}
          />
        </XR>
      </Canvas>

      {/* STARTSCREEN */}
      {!inXR && (
        <>
          <div className="ui-overlay">
            <h1>AR Campus Experience</h1>
            <p>Erkunde die 3D-Szene mit der Maus</p>
            {arSupported && <p className="ar-status">✓ AR verfügbar</p>}
            {error && <p className="error-message">{error}</p>}
          </div>

          {arSupported && (
            <button className="ar-button" onClick={handleEnterAR}>
              Enter AR
            </button>
          )}
        </>
      )}

      {/* MUSEUM HUD */}
      <MuseumHud
        visible={inXR}
        collapsed={hudCollapsed}
        onToggleCollapsed={() => setHudCollapsed((v) => !v)}
        statusText={
          arApiRef.current?.hasHit
            ? "Fläche erkannt"
            : "Keine Fläche erkannt"
        }
        catalogValue={catalogValue}
        catalogOptions={catalogOptions}
        onCatalogChange={(v) => {
          setCatalogValue(v);
          arApiRef.current?.setType(v);
        }}
        onPlace={() => arApiRef.current?.placeSelected()}
        onDelete={() => arApiRef.current?.deleteSelected()}
        deleteDisabled={!arApiRef.current?.selected}
        onExitXR={handleExitXR}
        exitDisabled={!arApiRef.current?.session}
        onMarkUiInteraction={() => arApiRef.current?.markUiInteraction()}
      />
    </div>
  );
}

export default App;
