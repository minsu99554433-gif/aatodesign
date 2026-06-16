export interface UserProfile {
  userId: string;
  email: string;
  displayName: string;
  photoURL: string;
  role: 'user' | 'admin';
  createdAt: any; // Firestore Timestamp or Date
}

export interface Reservation {
  id: string;
  userId: string;
  clientName: string;
  clientPhone: string;
  visitDate: string; // YYYY-MM-DD
  visitTime: string; // e.g., "10:00 - 12:00"
  address: string;
  areaSize: number; // in Pyung (평)
  scope: string[]; // e.g., ["entire", "partial", "kitchen", "extension"]
  budget: string; // e.g., "3천만원 미만", etc.
  status: 'pending' | 'confirmed' | 'ongoing' | 'completed';
  notes?: string;
  createdAt: any;
  updatedAt: any;
}

export interface PortfolioItem {
  id: string;
  title: string;
  category: 'residential' | 'commercial';
  location: string;
  size: number; // Pyung
  concept: string;
  period: string;
  tags: string[];
  description: string;
  images: string[];
  details: {
    hardware: string; // specialized hardware like Blum, Hettich, etc.
    floor: string;
    walls: string;
    lighting: string;
  };
}
