# 3D Modelle - GLB Format

## Setup

Lege deine GLB-Dateien in dieses Verzeichnis ein:

```
public/models/
├── chair.glb      (für Sessel-Modelle)
├── plant.glb      (für Pflanzen-Modelle)
└── ... weitere Modelle
```

## GLBModel Component verwenden

In `AppUI.jsx` wird der GLBModel-Component automatisch geladen:

```jsx
<GLBModel 
  modelPath="/models/chair.glb"    // Pfad zur GLB-Datei
  animation="rotate"                // 'rotate' | 'float' | 'none'
  scale={1}                          // Skalierung
  position={[0, 0, 0]}              // Position [x, y, z]
/>
```

## Animation-Optionen

- **rotate**: Das Modell dreht sich um die Y-Achse (gut für Sessel)
- **float**: Das Modell bewegt sich sanft auf und ab (gut für Pflanzen)
- **none**: Keine Animation

## GLB-Modelle konvertieren

Falls du GLTF (.gltf) oder andere Formate hast, kannst du sie mit Tools wie:
- Blender (Export → glTF Binary (.glb))
- Online Converters (z.B. https://modelconverter.com/)
- Three.js Editor

## Performance Tipps

- Halte die GLB-Dateien unter 5MB
- Nutze möglichst wenig Polygone (optimierte Modelle)
- Baue die Modelle in deinem 3D-Editor bereits im richtigen Maßstab auf
