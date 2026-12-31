import { emptyOpeningHours, type BusinessFormValues } from "@/lib/businesses/schema";
import type { BusinessRecord } from "@/lib/businesses/record";

export function blankBusinessForm(): BusinessFormValues {
  return {
    name: "",
    nameAr: "",
    nameFr: "",
    slug: "",
    businessType: "restaurant",
    description: "",
    descriptionAr: "",
    descriptionFr: "",
    phone: "",
    whatsapp: "",
    address: "",
    mapUrl: "",
    defaultLanguage: "en",
    enabledLanguages: ["en", "ar", "fr"],
    timeZone: "UTC",
    hours: emptyOpeningHours(),
    social: {
      instagram: "",
      facebook: "",
      tiktok: "",
      x: "",
      website: "",
    },
  };
}

export function formValuesFromBusiness(business: BusinessRecord): BusinessFormValues {
  return {
    name: business.name,
    nameAr: business.nameAr ?? "",
    nameFr: business.nameFr ?? "",
    slug: business.slug,
    businessType: business.businessType,
    description: business.description ?? "",
    descriptionAr: business.descriptionAr ?? "",
    descriptionFr: business.descriptionFr ?? "",
    phone: business.phone ?? "",
    whatsapp: business.whatsapp ?? "",
    address: business.address ?? "",
    mapUrl: business.mapUrl ?? "",
    defaultLanguage: business.defaultLanguage,
    enabledLanguages: business.enabledLanguages,
    timeZone: business.timeZone,
    hours: business.openingHours,
    social: {
      instagram: business.socialLinks.instagram ?? "",
      facebook: business.socialLinks.facebook ?? "",
      tiktok: business.socialLinks.tiktok ?? "",
      x: business.socialLinks.x ?? "",
      website: business.socialLinks.website ?? "",
    },
  };
}
