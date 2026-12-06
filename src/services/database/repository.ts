import { collection, getDocs, limit, orderBy, query } from 'firebase/firestore';
import {
  DEVELOPER_PROFILE,
  PORTFOLIO_PROJECTS,
  SKILL_CATEGORIES,
} from '@/src/data/portfolio';
import { TRANSPORTATION_VEHICLES } from '@/src/data/vehicles';
import { getFirebaseClient } from '@/src/services/firebase/firebaseClient';
import type {
  ContactSubmission,
  DeveloperProfile,
  PortfolioProject,
  SkillCategory,
  TransportationVehicle,
} from '@/src/types';

export interface PortfolioRepository {
  getProfile(): Promise<DeveloperProfile>;
  getSkills(): Promise<SkillCategory[]>;
  getProjects(): Promise<PortfolioProject[]>;
  getVehicles(): Promise<TransportationVehicle[]>;
  getRecentContactMessages(): Promise<ContactSubmission[]>;
}

class LocalPortfolioRepository implements PortfolioRepository {
  async getProfile(): Promise<DeveloperProfile> {
    return DEVELOPER_PROFILE;
  }

  async getSkills(): Promise<SkillCategory[]> {
    return SKILL_CATEGORIES;
  }

  async getProjects(): Promise<PortfolioProject[]> {
    return PORTFOLIO_PROJECTS;
  }

  async getVehicles(): Promise<TransportationVehicle[]> {
    return TRANSPORTATION_VEHICLES;
  }

  async getRecentContactMessages(): Promise<ContactSubmission[]> {
    return [];
  }
}

class FirestorePortfolioRepository extends LocalPortfolioRepository {
  override async getProjects(): Promise<PortfolioProject[]> {
    const fb = getFirebaseClient();
    if (!fb) {
      return PORTFOLIO_PROJECTS;
    }
    try {
      const snap = await getDocs(query(collection(fb.db, 'projects'), limit(24)));
      if (snap.empty) {
        return PORTFOLIO_PROJECTS;
      }
      return snap.docs.map((d) => ({
        ...(d.data() as PortfolioProject),
        id: d.id,
      }));
    } catch {
      return PORTFOLIO_PROJECTS;
    }
  }

  override async getRecentContactMessages(): Promise<ContactSubmission[]> {
    const fb = getFirebaseClient();
    if (!fb || !fb.auth.currentUser) {
      return [];
    }
    try {
      const snap = await getDocs(
        query(collection(fb.db, 'contact_messages'), orderBy('createdAt', 'desc'), limit(20)),
      );
      return snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          name: String(data.name ?? ''),
          email: String(data.email ?? ''),
          subject: String(data.subject ?? ''),
          message: String(data.message ?? ''),
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : '',
          source: 'firestore',
        };
      });
    } catch {
      return [];
    }
  }
}

export function createPortfolioRepository(): PortfolioRepository {
  return getFirebaseClient()
    ? new FirestorePortfolioRepository()
    : new LocalPortfolioRepository();
}
