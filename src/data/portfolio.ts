import type {
  DeveloperProfile,
  PortfolioProject,
  SkillCategory,
  ZoneDestination,
} from '@/src/types';

export const DEVELOPER_PROFILE: DeveloperProfile = {
  brand: 'NEXUS',
  name: 'Alex Mercer',
  title: 'Creative Technologist & Systems Engineer',
  location: 'Editable Portfolio Identity · Local-First Architecture',
  tagline:
    'Designing interactive 3D worlds, real-time graphics pipelines, and resilient full-stack web products.',
  bio: [
    'NEXUS is an original playable 3D portfolio and interactive Future of Transportation exhibition engineered with React, TypeScript, Three.js, React Three Fiber, Rapier physics, and GSAP.',
    'All developer profile details, projects, skills, and exhibition vehicles live in typed local data modules so you can customize the entire portfolio or connect an optional Firebase backend without rewriting the UI.',
  ],
  philosophy: [
    {
      title: 'Spatial Clarity Over Visual Noise',
      detail:
        'Every architectural landmark, light source, and interactive trigger serves orientation and exploration rather than decorative clutter.',
    },
    {
      title: 'Performance As A Design Material',
      detail:
        'Adaptive pixel ratios, instanced geometry, lazy-loaded exhibition modules, and software-WebGL pacing keep frame rates responsive across devices.',
    },
    {
      title: 'Honest Engineering & Security',
      detail:
        'Zero hardcoded secrets, strict URL/upload sanitization, and transparent local-first fallbacks when cloud services are not configured.',
    },
  ],
  availability: 'Available for creative engineering, WebGL, and product architecture engagements',
  email: 'hello@nexus-portfolio.example.com',
  socials: [
    {
      label: 'GitHub',
      url: 'https://github.com/',
      handle: 'github.com/nexus-template',
    },
    {
      label: 'LinkedIn',
      url: 'https://www.linkedin.com/',
      handle: 'linkedin.com/in/nexus-template',
    },
    {
      label: 'X / Twitter',
      url: 'https://x.com/',
      handle: '@nexus_creative',
    },
  ],
};

export const WORLD_ZONES: ZoneDestination[] = [
  {
    id: 'arrival',
    label: 'Arrival',
    title: 'Arrival Rotunda',
    subtitle: 'Central architectural plaza and NEXUS orientation beacon',
    position: [0, 0, 0],
    spawnOffset: [0, 1.4, 7],
    accentHex: '#F59E0B',
  },
  {
    id: 'about',
    label: 'About',
    title: 'Philosophy Pavilion',
    subtitle: 'Engineering principles, craft, and architectural background',
    position: [-24, 0, -16],
    spawnOffset: [-18, 1.4, -10],
    accentHex: '#38BDF8',
  },
  {
    id: 'skills',
    label: 'Skills',
    title: 'Capabilities Observatory',
    subtitle: 'Nine engineering disciplines represented as 3D monoliths',
    position: [24, 0, -16],
    spawnOffset: [18, 1.4, -10],
    accentHex: '#A78BFA',
  },
  {
    id: 'projects',
    label: 'Projects',
    title: 'Work Exhibition Hall',
    subtitle: 'Interactive pedestals for software and spatial engineering projects',
    position: [-26, 0, 14],
    spawnOffset: [-18, 1.4, 12],
    accentHex: '#34D399',
  },
  {
    id: 'laboratory',
    label: 'Lab',
    title: 'Experimental Laboratory',
    subtitle: 'Rapier physics sandbox, custom GLSL shaders, and harmonic resonators',
    position: [26, 0, 14],
    spawnOffset: [18, 1.4, 12],
    accentHex: '#FB7185',
  },
  {
    id: 'transportation',
    label: 'Mobility',
    title: 'Future of Transportation',
    subtitle: 'Six-zone interactive mobility showroom and real-time 3D configurator',
    position: [0, 0, -34],
    spawnOffset: [0, 1.4, -24],
    accentHex: '#F59E0B',
  },
  {
    id: 'contact',
    label: 'Contact',
    title: 'Contact Sanctuary',
    subtitle: 'Direct inquiry form, social profiles, and backend readiness status',
    position: [0, 0, 28],
    spawnOffset: [0, 1.4, 21],
    accentHex: '#94A3B8',
  },
];

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: 'frontend',
    title: 'Frontend Development',
    summary: 'Component systems, accessible interfaces, and responsive state orchestration.',
    items: ['React 19', 'TypeScript', 'Tailwind CSS', 'HTML5 Semantic DOM', 'Accessible Dialogs & ARIA'],
    accentHex: '#F59E0B',
  },
  {
    id: 'backend',
    title: 'Backend Development',
    summary: 'Modular service layers, REST endpoints, validation, and cloud persistence adapters.',
    items: ['Node.js', 'Express', 'REST API Design', 'Input Validation', 'Rate Limiting'],
    accentHex: '#38BDF8',
  },
  {
    id: 'programming',
    title: 'Programming',
    summary: 'Strongly typed systems programming and mathematical modeling.',
    items: ['TypeScript (Strict)', 'JavaScript (ES2022)', 'GLSL Shaders', 'Python', 'WebAssembly Integration'],
    accentHex: '#34D399',
  },
  {
    id: 'creative',
    title: 'Creative Development',
    summary: 'Choreographed motion, Web Audio synthesis, and tactile interactive storytelling.',
    items: ['GSAP Timelines', 'Web Audio API', 'Procedural Canvas Textures', 'Micro-interaction Design'],
    accentHex: '#FB7185',
  },
  {
    id: 'graphics3d',
    title: '3D Graphics',
    summary: 'Physically based rendering, spatial cameras, and real-time collision physics.',
    items: ['Three.js', 'React Three Fiber', '@react-three/drei', '@react-three/rapier', 'PBR Materials & IBL'],
    accentHex: '#F59E0B',
  },
  {
    id: 'ai',
    title: 'Artificial Intelligence',
    summary: 'Server-side AI integration patterns, structured outputs, and multimodal workflows.',
    items: ['Server-Side SDK Proxies', 'Structured JSON Pipelines', 'Prompt Engineering', 'Context Grounding'],
    accentHex: '#A78BFA',
  },
  {
    id: 'engineering',
    title: 'Software Engineering',
    summary: 'Modular domain architecture, automated testing, and strict type safety.',
    items: ['Zustand State Stores', 'Vitest & Testing Library', 'Repository Pattern', 'Error Boundaries'],
    accentHex: '#60A5FA',
  },
  {
    id: 'cloud',
    title: 'Cloud & Infrastructure',
    summary: 'Zero-config static edge hosting and optional cloud database/auth integration.',
    items: ['Vercel Edge Headers', 'Netlify Redirects', 'Firebase Auth & Firestore', 'Firebase Storage Rules'],
    accentHex: '#2DD4BF',
  },
  {
    id: 'tools',
    title: 'Development Tools',
    summary: 'Reproducible local workflows tailored for VS Code, GitHub, and CI pipelines.',
    items: ['Vite Build Tooling', 'Git & GitHub Workflows', 'VS Code Debugging', 'Draco / glTF Pipeline'],
    accentHex: '#94A3B8',
  },
];

export const PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    id: 'nexus-mobility-engine',
    title: 'Future of Transportation Configurator',
    kicker: '3D Graphics · Product Visualization',
    year: '2026',
    description:
      'Interactive multi-environment vehicle exhibition featuring real-time PBR clearcoat paint swaps, swappable wheel assemblies, articulated doors and spoilers, exploded engineering views, and GLB drop-in asset mapping.',
    technologies: ['React Three Fiber', 'Three.js', 'GSAP', 'Zustand', 'PBR Materials'],
    features: [
      'Real-time paint, metallic/matte finish, and wheel geometry customization',
      'Six thematic 3D exhibition environments from showroom to coastal pier',
      'Side-by-side specification matrix with honest conceptual labeling',
    ],
    technicalChallenges: [
      'Maintaining crisp reflections across GPU and software-WebGL environments via RoomEnvironment PMREM generation',
      'Coordinating animated door hinges and exploded chassis offsets without intersecting wheel wells',
    ],
    previewAccent: '#F59E0B',
    previewDiagram: 'spatial',
    liveUrl: null,
    githubUrl: 'https://github.com/',
  },
  {
    id: 'orbital-telemetry-studio',
    title: 'Orbital Telemetry & Digital Twin',
    kicker: 'Spatial Simulation · Real-Time Data',
    year: '2025',
    description:
      'Low-overhead spatial simulation console visualizing kinematic trajectories, adaptive level-of-detail rendering, and WebGL performance budgets across desktop and tablet devices.',
    technologies: ['TypeScript', 'Three.js', 'InstancedMesh', 'Web Workers'],
    features: [
      'Instanced orbital node field rendering thousands of points in a single draw call',
      'Zero-allocation animation loop using pre-allocated Vector3 and Matrix4 buffers',
      'Deterministic frame delta clamping to prevent simulation jumps on tab switch',
    ],
    technicalChallenges: [
      'Eliminating garbage collection pauses during continuous 60 FPS matrix updates',
      'Synchronizing DOM inspection drawers with 3D raycast selection without re-mounting WebGL',
    ],
    previewAccent: '#38BDF8',
    previewDiagram: 'telemetry',
    liveUrl: null,
    githubUrl: 'https://github.com/',
  },
  {
    id: 'procedural-material-foundry',
    title: 'Procedural PBR Shader Foundry',
    kicker: 'GLSL · Procedural Textures',
    year: '2025',
    description:
      'Zero-dependency procedural texture and shader library generating carbon weave normal maps, brushed titanium anisotropy, and animated ocean surface ripples directly in browser memory.',
    technologies: ['GLSL', 'MeshPhysicalMaterial', 'onBeforeCompile', 'Canvas 2D'],
    features: [
      'Runtime Canvas2D normal, roughness, and metallic flake map synthesis',
      'Custom vertex wave injection on standard PBR water materials',
      'Calibrated sRGB albedo vs linear data texture color spaces',
    ],
    technicalChallenges: [
      'Preserving full PBR shadows and environment reflections inside custom shader hooks',
      'Eliminating external texture 404s for instant offline and local execution',
    ],
    previewAccent: '#A78BFA',
    previewDiagram: 'shader',
    liveUrl: null,
    githubUrl: 'https://github.com/',
  },
  {
    id: 'local-first-cloud-bridge',
    title: 'Local-First Cloud Adapter Architecture',
    kicker: 'Full-Stack · Security Engineering',
    year: '2026',
    description:
      'Clean repository and authentication abstraction enabling instant local development without cloud credentials while seamlessly upgrading to Firebase Auth, Firestore, and Storage when configured.',
    technologies: ['TypeScript', 'Firebase SDK', 'Firestore Rules', 'Vitest'],
    features: [
      'Strict separation between UI components, repository interfaces, and Firebase SDK',
      'Fail-closed admin and upload guards that never emulate fake authentication',
      'Client-side MIME, file-size, URL protocol, and plain-text sanitization',
    ],
    technicalChallenges: [
      'Preventing unconfigured environments from crashing on missing Firebase keys',
      'Designing restrictive Firestore and Storage rules aligned with role verification',
    ],
    previewAccent: '#34D399',
    previewDiagram: 'distributed',
    liveUrl: null,
    githubUrl: 'https://github.com/',
  },
];
