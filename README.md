# Campus mit Kuss (AR-Projekt)

Dieses Repository enthält unsere Web-AR-Anwendung „Campus mit Kuss“. Die Idee des Projekts ist, reale Campus-Umgebungen mit virtuellen Objekten zu ergänzen, dadurch Gestaltungsvorschläge sichtbar zu machen und diese in einer Community-Ansicht zu diskutieren und zu bewerten.

Die Anwendung verbindet eine klassische Web-Oberfläche mit einem AR-Editor. So kann ein Vorschlag zuerst in der UI angeschaut werden und anschließend direkt im Raum getestet werden. Im aktuellen Stand liegt der Fokus auf einem funktionalen End-to-End-Prototypen mit realem AR-Placement, einfacher Benutzerverwaltung und lokalem Szenen-Workflow.

---

## 1) Zielsetzung und Projektidee

Im Campusalltag gibt es viele Orte, an denen Möblierung oder Gestaltung verbessert werden kann (z. B. Sitzgelegenheiten, Dekoration, Aufenthaltsbereiche). Das Projekt adressiert genau diesen Anwendungsfall:

- Nutzerinnen und Nutzer erstellen AR-Szenen mit 3D-Objekten.
- Szenen können gespeichert und später erneut aufgerufen werden.
- Andere Vorschläge lassen sich über eine Kartenansicht mit Voting ansehen.
- Über die 3D-Preview kann man Objekte vor dem AR-Start vorab beurteilen.

Ziel ist nicht ein vollständiges Produkt, sondern ein belastbarer Prototyp, der die zentrale Nutzungslogik technisch demonstriert und für eine spätere Erweiterung vorbereitet ist.

---

## 2) Funktionsumfang (Ist-Stand)

### 2.1 2D-App-UI und Community-Bereich

- Startoberfläche mit Vorschlägen in zwei Bereichen:
	- „Vorschläge in der Nähe“
	- „Beliebte Vorschläge“
- Kartenansicht mit Titel, Beschreibung und Community-Votes
- Upvote-/Downvote-Funktion in Karten und Detailansicht
- Drawer-basierte Navigation für ein mobiles Nutzungsszenario
- Vollflächige Detailansicht mit 3D-Preview der Modelle (Orbit Controls)

### 2.2 Benutzerverwaltung (Firebase Auth)

- Registrierung mit E-Mail/Passwort
- Login mit E-Mail/Passwort
- Passwort-Reset per E-Mail
- Profil-Drawer mit Basis-Accountdaten
- Logout aus der Profilansicht

### 2.3 AR-Editor

- Einstieg in AR über Floating Action Button
- WebXR-Session mit Hit-Test für Flächenerkennung
- Reticle-Farbfeedback:
	- Grün: Fläche erkannt (Hit-Test erfolgreich)
	- Gelb: Fallback-Platzierung vor der Kamera
- Objektkatalog für mehrere GLB-Modelle (u. a. Stuhl, Sessel, Pflanze, Wasserspender)
- Objektoperationen im AR-Modus:
	- Platzieren
	- Auswählen
	- Verschieben
	- Rotieren
	- Löschen

### 2.4 Szenen-Workflow

- Speichern von Entwürfen als Szene
- Wiederladen gespeicherter Szenen aus der Hauptansicht
- Speicherung aktuell browserlokal über `localStorage` unter dem Schlüssel `sceneDrafts`

---

## 3) Technische Architektur

Die App ist modular in Features organisiert. Dadurch bleiben UI, Authentifizierung und AR-Logik getrennt und einfacher wartbar.

- `src/app/main.jsx` initialisiert Chakra UI, AuthProvider und die Hauptanwendung.
- `src/contexts/AuthContext.jsx` stellt den globalen Auth-Status bereit.
- `src/features/ui/AppUI.jsx` enthält die zentrale 2D-Oberfläche, Drawer-Navigation, Vorschläge und AR-Startlogik.
- `src/features/ar_scene/ARscene.jsx` enthält den AR-Editor (Session-Handling, Hit-Test, Platzierung und Interaktionen).
- `src/features/ar_scene/models/catalog.js` definiert den Modellkatalog.
- `src/features/ar_scene/models/GLBModel.jsx` lädt und rendert GLB-Assets.
- `src/features/ui/firebase.js` und `src/features/ui/auth.js` kapseln Firebase und Auth-Helferfunktionen.

Verwendeter Stack:

- Frontend: React 18, Vite
- UI: Chakra UI, React Icons
- 3D/AR: Three.js, React Three Fiber, @react-three/drei, @react-three/xr
- Auth: Firebase Authentication
- Utility: html2canvas

---

## 4) Voraussetzungen

- Node.js 18 oder höher (empfohlen: aktuelles LTS)
- npm
- Für AR-Tests zusätzlich:
	- WebXR-kompatibler Browser (z. B. Chrome auf Android)
	- AR-fähiges Endgerät
	- Kamerafreigabe im Browser

Wichtig: WebXR benötigt eine sichere Umgebung. Das Projekt nutzt deshalb ein SSL-Plugin im Vite-Devserver.

---

## 5) Installation, Kompilieren und Ausführen

### 5.1 Abhängigkeiten installieren

```bash
npm install
```

### 5.2 Entwicklungsmodus starten

```bash
npm run dev
```

Hinweis: Beim ersten Aufruf muss das lokale Zertifikat im Browser bestätigt werden.

### 5.3 Produktionsbuild erstellen

```bash
npm run build
```

Ergebnis: gebaute Dateien im Verzeichnis `dist/`.

### 5.4 Build lokal prüfen

```bash
npm run preview
```

---

## 6) Nutzungsszenario (Schritt für Schritt)

1. Anwendung starten und Vorschläge in der Startansicht durchsuchen.
2. Optional über Login/Registrierung anmelden.
3. Vorschlag auswählen und in der Detailansicht als 3D-Modell betrachten.
4. Über den Plus-Button in den AR-Modus wechseln.
5. Objektkatalog öffnen und ein Modell auswählen.
6. Objekt auf erkannter Fläche platzieren (grünes Reticle) oder per Fallback vor der Kamera setzen (gelbes Reticle).
7. Objekt auswählen, bei Bedarf verschieben und rotieren.
8. Szene speichern und später erneut laden.

---

## 7) 3D-Modelle und Katalogpflege

- Ablage der Assets unter `public/models/`
- Einbindung über Katalog in `src/features/ar_scene/models/catalog.js`
- Unterstütztes Format: `.glb`

Beispiel eines Katalogeintrags:

```js
{
	key: "stuhl",
	label: "Stuhl",
	kind: "glb",
	src: "/models/Stuhl.glb",
	scale: 1.0,
	yOffset: 0,
}
```

Empfehlung für stabile Laufzeit:

- möglichst optimierte Modelle verwenden
- unnötig große Texturen vermeiden
- einheitliche Maßstäbe und sinnvolle `scale`-Werte pflegen

---



## 8) Vollständige Projektstruktur

```text
.
├── .gitignore
├── README.md
├── index.html
├── package-lock.json
├── package.json
├── tsconfig.json
├── vite.config.js
├── .idea/
│   ├── .gitignore
│   ├── ar-campus-mit-kuss.iml
│   ├── misc.xml
│   ├── modules.xml
│   ├── vcs.xml
│   ├── workspace.xml
│   └── inspectionProfiles/
│       └── profiles_settings.xml
├── public/
│   └── models/
│       ├── PLACE_YOUR_GLB_FILES_HERE.txt
│       ├── README.md
│       ├── Schwarzes_Sofa.glb
│       ├── Sessel.glb
│       ├── Stuhl.glb
│       ├── TopfPflanzeEins.glb
│       └── Wasserspender.glb
└── src/
	├── app/
	│   ├── App.jsx
	│   ├── index.css
	│   └── main.jsx
	├── contexts/
	│   └── AuthContext.jsx
	└── features/
		├── ar_scene/
		│   ├── ARscene.jsx
		│   ├── hooks/
		│   │   └── useCameraFollower.js
		│   ├── models/
		│   │   ├── catalog.js
		│   │   └── GLBModel.jsx
		│   └── ui/
		│       ├── CameraButton.jsx
		│       ├── MuseumHud.css
		│       ├── MuseumHud.jsx
		│       └── ObjectPlacementMenu.jsx
		├── auth/
		│   ├── index.jsx
		│   ├── Login.jsx
		│   └── Register.jsx
		├── profile/
		│   └── UserProfile.jsx
		└── ui/
			├── AppUI.jsx
			├── auth.js
			├── firebase.js
			├── PlaceholderObject.jsx
			└── ScreenshotCapture.jsx
```


---



## 9) Grenzen des aktuellen Prototyps

- Szenenpersistenz derzeit nur lokal im Browser (kein Cloud-Sync)
- AR-Verfügbarkeit abhängig von Endgerät/Betriebssystem/Browser
- Teilweise UI-Platzhalter vorhanden (z. B. nicht vollständig ausgebaute Sektionen)
- Performance kann bei sehr großen oder unoptimierten Modellen sinken

Diese Punkte sind bekannte, bewusst akzeptierte Einschränkungen des aktuellen Projektstands.

---

## 10) Geplante Weiterentwicklungen

- Persistente Szenenspeicherung pro Benutzerkonto
- Erweiterte Bewertungs- und Kommentarfunktionen
- Verbesserte Moderation und Qualitätskontrolle für Vorschläge
- Optimierung für größere Modellbibliotheken
- Erweiterte Rollen (z. B. Admin/Moderation)
