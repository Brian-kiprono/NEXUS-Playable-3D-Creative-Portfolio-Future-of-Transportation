export type QualityMode = 'HIGH' | 'BALANCED' | 'LOW';

export type WorldZoneId =
  | 'arrival'
  | 'about'
  | 'skills'
  | 'projects'
  | 'laboratory'
  | 'transportation'
  | 'contact';

export type AppOverlayMode =
  | 'none'
  | 'about'
  | 'skills'
  | 'projects'
  | 'laboratory'
  | 'transportation'
  | 'contact'
  | 'controls'
  | 'admin';

export type SkillCategoryId =
  | 'frontend'
  | 'backend'
  | 'programming'
  | 'creative'
  | 'graphics3d'
  | 'ai'
  | 'engineering'
  | 'cloud'
  | 'tools';

export interface SkillCategory {
  id: SkillCategoryId;
  title: string;
  summary: string;
  items: string[];
  accentHex: string;
}

export interface PortfolioProject {
  id: string;
  title: string;
  kicker: string;
  year: string;
  description: string;
  technologies: string[];
  features: string[];
  technicalChallenges: string[];
  previewAccent: string;
  previewDiagram: 'spatial' | 'telemetry' | 'shader' | 'distributed';
  liveUrl: string | null;
  githubUrl: string | null;
}

export interface DeveloperProfile {
  brand: string;
  name: string;
  title: string;
  location: string;
  tagline: string;
  bio: string[];
  philosophy: Array<{ title: string; detail: string }>;
  availability: string;
  email: string;
  socials: Array<{ label: string; url: string; handle: string }>;
}

export type TransportationCategory =
  | 'automobiles'
  | 'aviation'
  | 'rail'
  | 'marine'
  | 'urban'
  | 'experimental';

export type TransportationEnvironmentId =
  | 'showroom'
  | 'hangar'
  | 'rail-terminal'
  | 'coastal-pier'
  | 'city-dusk'
  | 'propulsion-lab';

export type WheelDesignId = 'aero-turbine' | 'forged-yspoke' | 'carbon-monoblock';

export type PaintFinishType = 'metallic' | 'matte' | 'satin';

export type CameraViewPreset =
  | 'three-quarter'
  | 'front'
  | 'side'
  | 'rear'
  | 'top'
  | 'cockpit';

export interface VehiclePaintOption {
  id: string;
  name: string;
  hex: string;
  metalness: number;
  roughness: number;
  clearcoat: number;
}

export interface VehicleWheelOption {
  id: WheelDesignId;
  name: string;
  description: string;
  spokeCount: number;
}

export interface VehicleSpecifications {
  specBasis: 'illustrative-concept';
  powertrain: string;
  batteryOrEnergy: string | null;
  estimatedRange: string | null;
  powerOutput: string | null;
  acceleration: string | null;
  maxSpeed: string | null;
  dimensions: string | null;
  seatingCapacity: string | null;
}

export interface VehicleSupportedControls {
  paint: boolean;
  wheels: boolean;
  headlights: boolean;
  taillights: boolean;
  doors: boolean;
  spoiler: boolean;
  cockpitCamera: boolean;
  explodedView: boolean;
}

export interface VehicleModelAssetContract {
  status: 'procedural-studio-study' | 'glb-ready';
  expectedGlbPath: string;
  licenseNote: string;
  meshNodes: {
    bodyPaint: string[];
    wheels: string[];
    doors: string[];
    spoiler?: string[];
    headlights: string[];
    taillights: string[];
    glass: string[];
  };
}

export interface TransportationVehicle {
  id: string;
  name: string;
  subtitle: string;
  category: TransportationCategory;
  environmentId: TransportationEnvironmentId;
  isConceptual: boolean;
  conceptBadgeLabel: string;
  bodyArchetype:
    | 'hypercar'
    | 'gt-sedan'
    | 'autonomous-rover'
    | 'evtol'
    | 'blended-wing'
    | 'maglev-train'
    | 'hydrofoil-vessel'
    | 'electric-moto'
    | 'urban-shuttle'
    | 'hypertube-pod';
  description: string;
  designPhilosophy: string;
  keyFeatures: string[];
  defaultPaintId: string;
  defaultWheelId: WheelDesignId;
  supportedControls: VehicleSupportedControls;
  specifications: VehicleSpecifications;
  modelAsset: VehicleModelAssetContract;
}

export interface VehicleConfigurationState {
  paintId: string;
  finishType: PaintFinishType;
  wheelId: WheelDesignId;
  headlightsOn: boolean;
  taillightsOn: boolean;
  doorsOpen: boolean;
  spoilerDeployed: boolean;
  explodedFactor: number;
  autoRotate: boolean;
}

export interface ContactSubmission {
  id?: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
  source: 'endpoint' | 'firestore' | 'local-preview';
}

export interface AuthUserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  role: 'admin' | 'viewer';
}

export interface UploadValidationResult {
  valid: boolean;
  error?: string;
}

export interface UploadedAssetRecord {
  id: string;
  name: string;
  path: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
  uploadedAt: string;
}

export interface ZoneDestination {
  id: WorldZoneId;
  label: string;
  title: string;
  subtitle: string;
  position: [number, number, number];
  spawnOffset: [number, number, number];
  accentHex: string;
}
