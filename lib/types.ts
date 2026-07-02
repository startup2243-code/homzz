import type { Timestamp } from "firebase/firestore";

export type DesignerStatus = "pending" | "approved" | "rejected";
export type CallbackStatus = "new" | "contacted";

export interface PortfolioImage {
  url: string;
  category: string;
}

export interface Designer {
  id: string;
  name: string;
  email: string;
  phone: string;
  location: string;
  bio: string;
  yearsExperience: number;
  priceRange: string;
  services: string[];
  style: string;
  status: DesignerStatus;
  rating: number;
  reviewCount: number;
  portfolioImages: PortfolioImage[];
  createdAt: Timestamp | Date | null;
}

export interface CreateDesignerInput {
  name: string;
  email: string;
  phone: string;
  location: string;
  bio: string;
  yearsExperience: number;
  priceRange: string;
  services: string[];
  style: string;
  portfolioImages: PortfolioImage[];
}

export interface CallbackRequestInput {
  designerId: string | null;
  name: string;
  phone: string;
  city: string;
}
