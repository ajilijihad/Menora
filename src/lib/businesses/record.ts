import type { BusinessRole } from "./access";
import type { BusinessType, OpeningHours, SocialLinks } from "./schema";

export type BusinessRecord = {
  id: string;
  role: BusinessRole;
  name: string;
  nameAr: string | null;
  nameFr: string | null;
  slug: string;
  businessType: BusinessType;
  description: string | null;
  descriptionAr: string | null;
  descriptionFr: string | null;
  phone: string | null;
  whatsapp: string | null;
  address: string | null;
  mapUrl: string | null;
  openingHours: OpeningHours;
  socialLinks: SocialLinks;
  defaultLanguage: "en" | "ar" | "fr";
  enabledLanguages: ("en" | "ar" | "fr")[];
  timeZone: string;
  logoPath: string | null;
  coverPath: string | null;
  status: "draft" | "active" | "archived";
  isPublished: boolean;
  dashboardColor: string;
};
