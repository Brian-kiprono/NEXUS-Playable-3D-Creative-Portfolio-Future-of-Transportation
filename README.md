# NEXUS — Playable 3D Creative Universe & Future of Transportation

**NEXUS** is an original, explorable 3D developer portfolio and interactive **Future of Transportation** exhibition engineered with React 19, TypeScript, Three.js, React Three Fiber, `@react-three/rapier` physics, GSAP, and Zustand.

It runs completely **locally from a fresh install without requiring Firebase credentials, paid APIs, or cloud storage**, while providing clean, modular adapters for optional Firebase Authentication, Firestore, Firebase Storage, and external contact endpoints.

---

## 1. Project Overview & Main Objectives

1. **Playable 3D Portfolio**: Explore an architectural 3D campus via WASD/Arrow keys, jump physics, orbit camera, or mobile virtual thumbstick, or jump directly to any section from the navigation bar and bottom dock.
2. **Future of Transportation Exhibition**: Inspect 10 original conceptual vehicles across 6 mobility categories inside 6 distinct 3D stages, complete with a real-time PBR paint/finish switcher, swappable 3D wheels, articulated doors/spoilers, exploded engineering view, and side-by-side specification comparison.
3. **Production Engineering Standards**: Strict TypeScript, lazy-loaded 3D canvases, adaptive `HIGH` / `BALANCED` / `LOW` quality profiles, software-WebGL detection, accessible 2D fallback mode, fail-closed authentication architecture, and deployment configs for Vercel and Netlify.

---

## 2. Core Features

- **Main 3D Campus (`src/scene/World/`)**:
  - **Arrival Rotunda**: Gyroscopic titanium landmark, developer introduction, and fast-travel orientation.
  - **About Pavilion**: Architectural monoliths, kinetic pendulum, and engineering philosophy overlay.
  - **Skills Observatory**: 9 categorized technical discipline pillars (Frontend, Backend, Programming, Creative Dev, 3D Graphics, AI, Software Engineering, Cloud/Infrastructure, Development Tools).
  - **Projects Exhibition**: 4 interactive museum pedestals with custom inline architectural diagrams and case studies.
  - **Experimental Laboratory**: Real `@react-three/rapier` dynamic rigid-body physics stack, custom GLSL vertex-displacement torus-knot shader, and procedural Web Audio synthesizer.
  - **Future of Transportation Portal**: Monumental parabolic arch transitioning directly into the vehicle exhibition.
  - **Contact Sanctuary**: Validated contact form with anti-spam honeypot, rate limiting, and `mailto:` local-first fallback.
- **Future of Transportation Configurator (`src/features/transportation/`, `src/scene/Vehicles/`)**:
  - **6 Categories**: Future Automobiles, Future Aviation, Future Rail, Marine Mobility, Urban Mobility, Experimental.
  - **6 Environments**: Luxury Showroom, Aviation Hangar, Maglev Terminal, Coastal Pier (with animated GLSL wave ocean), City Dusk Plaza, Propulsion Lab.
  - **Real 3D Customization**: 7 clearcoat/metallic/satin/matte exterior paints, 3 swappable 3D wheel assemblies (`Aero Turbine 10`, `Forged Y-Spoke 5`, `Carbon Monoblock`), headlights/taillights, articulated doors, active rear wings, exploded engineering view, and GSAP camera presets.
  - **Honest Asset & Spec Labeling**: All built-in vehicles are clearly marked as *Original Concept Studies* with *Illustrative Concept Specifications* and a drop-in GLB/Draco integration contract.
- **Procedural Audio (`src/services/audio/audioEngine.ts`)**: Opt-in Web Audio API synthesizer with mute and master volume controls (never autoplays).
- **Accessible 2D Fallback (`src/features/fallback/Portfolio2DFallback.tsx`)**: Automatically engages if WebGL is unavailable or when toggled via the `2D View` button.

---

## 3. Technology Stack

| Area | Technology |
| :--- | :--- |
| **UI Framework** | React 19, TypeScript (Strict), Tailwind CSS v4, Lucide Icons |
| **3D Engine** | Three.js, `@react-three/fiber`, `@react-three/drei` |
| **Physics** | `@react-three/rapier` |
| **Animation** | GSAP (camera choreography) + frame-rate independent damping |
| **State Management** | Zustand (with safe non-sensitive `localStorage` preferences) |
| **Optional Backend** | Firebase v13 (Auth, Firestore, Storage) — lazy-initialized only when configured |
| **Build & Testing** | Vite 8, Vitest, React Testing Library, JSDOM |
| **Hosting Targets** | Vercel (`vercel.json`) and Netlify (`netlify.toml`) |

---

## 4. Architecture & Folder Structure

```text
nexus/
├── .env.example                 # Placeholder environment variables (never commit real secrets)
├── .gitignore                   # Excludes node_modules, dist, .env*, logs, caches
├── firestore.rules              # Restrictive Firestore security rules (admin-gated writes)
├── storage.rules                # Restrictive Firebase Storage rules (MIME & size limits)
├── vercel.json                  # Vercel SPA rewrites, CSP, HSTS, and asset caching headers
├── netlify.toml                 # Netlify SPA redirects, CSP, HSTS, and asset caching headers
├── index.html                   # SEO metadata, OpenGraph, Twitter cards, JSON-LD, Google Fonts
├── package.json                 # Scripts: dev, build, preview, lint, typecheck, test
├── public/
│   ├── favicon.svg
│   ├── robots.txt
│   ├── sitemap.xml
│   └── assets/models/
│       └── manifest.json        # Registry for drop-in licensed GLB vehicle models
├── src/
│   ├── App.tsx                  # Root layout, lazy 3D scenes, ErrorBoundary, 2D fallback
│   ├── index.css                # Tailwind v4 + typography + reduced-motion rules
│   ├── main.tsx
│   ├── components/
│   │   ├── layout/TopNavBar.tsx
│   │   ├── overlays/WorldBottomDock.tsx
│   │   ├── overlays/ControlsGuideModal.tsx
│   │   └── ui/                  # ErrorBoundary, MobileTouchControls
│   ├── data/
│   │   ├── portfolio.ts         # Editable developer profile, skills, projects, world zones
│   │   └── vehicles.ts          # Vehicles, paints, wheel designs, categories, environments
│   ├── features/
│   │   ├── about/AboutModal.tsx
│   │   ├── admin/AdminPanelModal.tsx
│   │   ├── contact/ContactModal.tsx
│   │   ├── fallback/Portfolio2DFallback.tsx
│   │   ├── laboratory/LaboratoryModal.tsx
│   │   ├── projects/ProjectsModal.tsx
│   │   ├── skills/SkillsModal.tsx
│   │   └── transportation/      # Configurator HUD & Vehicle Comparison Matrix
│   ├── scene/
│   │   ├── Camera/ExhibitionCameraRig.tsx
│   │   ├── Environments/ExhibitionEnvironmentStage.tsx
│   │   ├── Lighting/StudioEnvironment.tsx
│   │   ├── Materials/proceduralTextures.ts
│   │   ├── Objects/ZoneInstallations.tsx
│   │   ├── Player/PlayerController.tsx
│   │   ├── Vehicles/            # GlbVehicleLoader, SculptedVehicles, VehicleWheelAssembly
│   │   └── World/               # NexusWorldScene, WorldTerrain
│   ├── services/
│   │   ├── api/contactService.ts
│   │   ├── audio/audioEngine.ts
│   │   ├── auth/authService.ts
│   │   ├── config/env.ts
│   │   ├── database/repository.ts
│   │   ├── firebase/firebaseClient.ts
│   │   └── storage/storageService.ts
│   ├── stores/useNexusStore.ts
│   ├── types/index.ts
│   └── utils/                   # performance.ts, security.ts
└── tests/                       # Vitest + React Testing Library test suites
```

---

## 5. Prerequisites & Windows VS Code Setup

### Prerequisites
- **Node.js**: v20.x LTS or v22.x LTS (`node -v`)
- **npm**: v10.x or newer (`npm -v`)
- **Git**: For repository management
- **Visual Studio Code** (Windows): Recommended extensions: *ESLint*, *Tailwind CSS IntelliSense*, *TypeScript Vue/React Language Features*.

### Windows PowerShell Installation & Local Startup

1. Open the project folder in **Visual Studio Code**.
2. Open the VS Code Integrated Terminal (**PowerShell**) with `` Ctrl + ` ``.
3. Install dependencies:
   ```powershell
   npm install
   ```
4. *(Optional)* Create `.env.local` if you want to connect Firebase or a contact webhook:
   ```powershell
   Copy-Item .env.example .env.local
   ```
   *(Skip this step to run in local-first mode with zero credentials.)*
5. Start the development server:
   ```powershell
   npm run dev
   ```
6. Open your browser to:
   **`http://localhost:3000`**

---

## 6. Available npm Scripts

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Starts Vite development server on port `3000` |
| `npm run build` | Builds production bundle into `dist/` |
| `npm run preview` | Serves production `dist/` locally on port `4173` |
| `npm run typecheck` | Runs strict TypeScript compiler check (`tsc --noEmit`) |
| `npm run lint` | Runs `tsc --noEmit` validation |
| `npm run test` | Executes Vitest + React Testing Library suite once |
| `npm run test:watch` | Runs Vitest in interactive watch mode |

---

## 7. Environment Variables & API Configuration

All environment variables are documented in `.env.example`. Client-exposed public variables use the `VITE_` prefix; private server-only variables must never use `VITE_`.

- `VITE_APP_URL`: Canonical base URL (defaults to `http://localhost:3000`).
- `VITE_CONTACT_ENDPOINT`: Optional HTTPS webhook/endpoint (e.g., Formspree or serverless function) accepting JSON `POST` contact submissions. When omitted, contact submissions fall back to Firestore (if configured) or honest local validation + `mailto:` launch.
- `VITE_FIREBASE_*`: Optional Firebase Web SDK configuration (`API_KEY`, `AUTH_DOMAIN`, `PROJECT_ID`, `STORAGE_BUCKET`, `MESSAGING_SENDER_ID`, `APP_ID`).

### Optional Firebase Setup (Auth, Firestore & Storage)
1. Create a free Spark-plan project in the [Firebase Console](https://console.firebase.google.com/).
2. Enable **Authentication** (Email/Password and/or Google Sign-In), **Cloud Firestore**, and **Firebase Storage**.
3. Copy your Web App SDK config into `.env.local` using the `VITE_FIREBASE_*` keys from `.env.example`.
4. Deploy the included `firestore.rules` and `storage.rules`:
   ```powershell
   firebase deploy --only firestore:rules,storage
   ```
5. Grant admin role to your user via Firebase Custom Claims (`admin: true`) or create `/users/{your-uid}` with `{ "role": "admin" }` in Firestore Console. Without Firebase credentials, all admin mutations stay strictly locked.

---

## 8. 3D Asset Management & Licensed Vehicle GLB Integration

### Why Procedural Studio Studies Are Used Out of the Box
No external copyrighted automotive binaries or unstable hotlinked `.glb` URLs are bundled in this repository. Each featured vehicle renders as a sculpted multi-part procedural study (`ExtrudeGeometry`, `LatheGeometry`, `MeshPhysicalMaterial` clearcoat, carbon-weave roughness maps, articulated doors, active aero wings, and swappable wheel assemblies) and is transparently labeled **Procedural Studio Study** in the UI.

### How to Integrate a Real Licensed Production `.glb` Model
1. Obtain a properly licensed (e.g., CC0, CC-BY with attribution, or commercial license) `.glb` vehicle model and optimize it with `gltf-transform` or Draco compression.
2. Name key meshes inside Blender/your DCC tool to match `modelAsset.meshNodes` in `src/data/vehicles.ts` (e.g., `Body_Chassis`, `Wheel_FL`, `Door_Left`, `Spoiler_Wing`, `Headlight_L`, `Taillight_Bar`, `Canopy_Glass`).
3. Place the `.glb` file at the exact `expectedGlbPath` inside `public/assets/models/vehicles/` (for example, `public/assets/models/vehicles/aether_gtr.glb`).
4. Add the filename (e.g., `"aether_gtr.glb"`) to `public/assets/models/manifest.json` under `"available"`.
   - *Note*: Checking `manifest.json` ensures missing optional `.glb` files never produce 404 errors in the browser console.
5. If using Draco-compressed `.glb` files, copy Three.js's `node_modules/three/examples/jsm/libs/draco/` decoder folder into `public/assets/draco/`.

---

## 9. Updating Portfolio Content, Projects & Vehicles

- **Developer Bio, Philosophy & Social Links**: Edit `DEVELOPER_PROFILE` in `src/data/portfolio.ts`.
- **Skills**: Edit `SKILL_CATEGORIES` in `src/data/portfolio.ts` (9 categories).
- **Projects**: Add or update entries in `PORTFOLIO_PROJECTS` in `src/data/portfolio.ts`.
- **Adding Vehicles**: Append a `TransportationVehicle` entry in `src/data/vehicles.ts`, specify `supportedControls` accurately so non-applicable UI controls stay hidden, and set `specBasis: 'illustrative-concept'` for fictional designs.
- **Customizing Colors & Wheels**: Edit `VEHICLE_PAINTS` or `VEHICLE_WHEELS` in `src/data/vehicles.ts` and corresponding geometry in `src/scene/Vehicles/VehicleWheelAssembly.tsx`.

---

## 10. Performance Optimization & Security Practices

- **Performance**:
  - `NexusWorldScene` and `TransportationExhibitionScene` are code-split via `React.lazy` so initial HTML/UI loads immediately.
  - Procedural Canvas2D textures (`proceduralTextures.ts`) are cached as singletons and disposed cleanly on unmount.
  - Distant horizon monoliths use `THREE.InstancedMesh` with `computeBoundingSphere()`.
  - Adaptive `HIGH` / `BALANCED` / `LOW` rendering modes plus automatic software-WebGL (`SwiftShader` / `llvmpipe`) detection adjust DPR and shadow maps automatically.
- **Security**:
  - Zero hardcoded secrets; `.env*` files are excluded in `.gitignore`.
  - External links pass through `sanitizeExternalUrl()` blocking `javascript:` and `data:` schemes.
  - Uploads pass through `validateUploadFile()` enforcing MIME allowlists and 5 MB / 25 MB caps.
  - Contact form includes plain-text sanitization, hidden honeypot spam check, and submit cooldown.
  - `vercel.json` and `netlify.toml` configure `Content-Security-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and `Permissions-Policy`.

---

## 11. GitHub, Vercel & Netlify Deployment

### Push to GitHub (PowerShell)
```powershell
git init
git add .
git commit -m "Initial commit: NEXUS 3D Portfolio & Future of Transportation"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

### Deploy to Vercel
1. Import the GitHub repository in [Vercel](https://vercel.com/).
2. `vercel.json` automatically sets `npm run build`, output directory `dist`, SPA rewrites, and security headers.
3. Add optional `VITE_FIREBASE_*` or `VITE_CONTACT_ENDPOINT` variables in **Project Settings → Environment Variables**.

### Deploy to Netlify
1. Import the GitHub repository in [Netlify](https://app.netlify.com/).
2. `netlify.toml` automatically sets `npm run build`, publish directory `dist`, SPA `/* -> /index.html` redirect, and security headers.
3. Add optional environment variables in **Site Configuration → Environment Variables**.

---

## 12. Troubleshooting & Known Limitations

- **Blank WebGL Canvas on Very Old Hardware**: NEXUS automatically falls back to `Portfolio2DFallback` when WebGL is unavailable, or you can click `2D View` in the dock/controls menu.
- **Local Testing Environment**: Unit and React Testing Library tests run via `npm run test` (JSDOM). Live WebGL shader execution and real multi-device touch physics require a browser GPU context; Playwright E2E browser binaries are not bundled by default to keep installation lightweight.
- **Contact Form Without Backend**: Without `VITE_CONTACT_ENDPOINT` or Firebase, submissions validate locally and offer a `mailto:` launch rather than pretending a remote email was delivered.
- **License**: Application source code is provided for portfolio use. Add attribution in this section for any third-party CC-BY `.glb` models you drop into `public/assets/models/vehicles/`.
