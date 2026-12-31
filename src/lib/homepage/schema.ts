import { z } from "zod";

import type { StoredPlan } from "@/lib/billing/plan-catalog";
import type { Locale } from "@/lib/i18n/locales";

export const homepageSectionIds = ["hero", "features", "platform", "how", "examples", "pricing", "testimonials", "faq", "cta"] as const;
export type HomepageSectionId = (typeof homepageSectionIds)[number];

export const featureIcons = ["zap", "palette", "sliders", "chart", "utensils", "receipt", "calendar", "users", "qr", "languages", "megaphone", "gift"] as const;
export type FeatureIcon = (typeof featureIcons)[number];

export const socialNetworks = ["instagram", "facebook", "tiktok", "x", "linkedin", "youtube"] as const;
export type SocialNetwork = (typeof socialNetworks)[number];

export const sectionAnchors = {
  hero: "hero",
  features: "features",
  platform: "platform",
  how: "how-it-works",
  examples: "menu-examples",
  pricing: "pricing",
  testimonials: "testimonials",
  faq: "faq",
  cta: "bottom",
} as const satisfies Record<HomepageSectionId, string>;

export const contactAnchor = "contact";
export type FooterLinkKind = "section" | "external";
export type FooterTargetId = HomepageSectionId | "contact";

const legacyAnchors: Record<string, string> = {
  top: sectionAnchors.hero,
  how: sectionAnchors.how,
  examples: sectionAnchors.examples,
  start: sectionAnchors.cta,
};

export function hrefForSection(id: FooterTargetId): string {
  return `#${id === "contact" ? contactAnchor : sectionAnchors[id]}`;
}

export function sectionIdForHref(href: string): FooterTargetId | null {
  const raw = href.startsWith("#") ? href.slice(1) : href;
  const canonical = legacyAnchors[raw] ?? raw;
  const match = (Object.entries(sectionAnchors) as Array<[HomepageSectionId, string]>).find(([, anchor]) => anchor === canonical);
  if (match) {
    return match[0];
  }
  return canonical === contactAnchor ? "contact" : null;
}

export function footerLinkKind(href: string, kind?: FooterLinkKind): FooterLinkKind {
  if (kind) {
    return kind;
  }
  return href.startsWith("#") || href === "" ? "section" : "external";
}

export function normalizeFooterHref(href: string, kind: FooterLinkKind): string {
  if (kind !== "section" || !href.startsWith("#")) {
    return href;
  }
  const id = sectionIdForHref(href);
  return id ? hrefForSection(id) : href;
}

export function legacySectionAnchor(id: HomepageSectionId): string | null {
  const current = sectionAnchors[id];
  const legacy = Object.entries(legacyAnchors).find(([, value]) => value === current)?.[0];
  return legacy && legacy !== current ? legacy : null;
}

const imagePathPattern = /^homepage\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp|ico)$/;
const loaderPathPattern = /^homepage\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp|gif|svg)$/;

export function isHomepageImagePath(path: string): boolean {
  return imagePathPattern.test(path);
}

export function isHomepageLoaderPath(path: string): boolean {
  return loaderPathPattern.test(path);
}

export function isHomepageStoredPath(path: string): boolean {
  return isHomepageImagePath(path) || isHomepageLoaderPath(path);
}

function localized(max: number) {
  return z.object({
    en: z.string().trim().max(max),
    ar: z.string().trim().max(max),
    fr: z.string().trim().max(max).optional().default(""),
  });
}

const safeLink = z
  .string()
  .trim()
  .max(300)
  .refine((value) => value === "" || isSafePublicHref(value), "invalid_link");

const email = z
  .string()
  .trim()
  .max(120)
  .refine((value) => value === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value), "invalid_email");

const entryId = z.string().uuid();

const featureSchema = z.object({
  id: entryId,
  enabled: z.boolean(),
  icon: z.enum(featureIcons),
  title: localized(80),
  body: localized(240),
});

const stepSchema = z.object({
  id: entryId,
  enabled: z.boolean(),
  title: localized(80),
  body: localized(240),
});

const exampleSchema = z
  .object({
    id: entryId,
    enabled: z.boolean(),
    theme: z.string().max(40).optional(),
    imagePath: z.string().optional().default(""),
    imageAlt: localized(140).optional(),
    title: localized(80),
    body: localized(180),
  })
  .transform((item) => ({
    id: item.id,
    enabled: item.enabled,
    imagePath: item.imagePath && isHomepageImagePath(item.imagePath) ? item.imagePath : "",
    imageAlt: item.imageAlt ?? { en: "", ar: "", fr: "" },
    title: item.title,
    body: item.body,
  }));

const testimonialSchema = z.object({
  id: entryId,
  enabled: z.boolean(),
  name: localized(80),
  role: localized(80),
  quote: localized(400),
});

const faqSchema = z.object({
  id: entryId,
  enabled: z.boolean(),
  question: localized(180),
  answer: localized(600),
});

const platformItemSchema = z.object({
  id: entryId,
  enabled: z.boolean(),
  title: localized(80),
  body: localized(240),
});

const platformGroupSchema = z.object({
  id: entryId,
  enabled: z.boolean(),
  title: localized(80),
  body: localized(240),
  items: z.array(platformItemSchema).max(8),
});

const linkSchema = z
  .object({
    id: entryId,
    enabled: z.boolean(),
    label: localized(40),
    href: safeLink,
    kind: z.enum(["section", "external"]).optional(),
  })
  .superRefine((link, ctx) => {
    const kind = footerLinkKind(link.href, link.kind);
    if (link.enabled && kind === "external" && !isSafePublicHref(link.href)) {
      ctx.addIssue({ code: "custom", message: "invalid_link", path: ["href"] });
    }
  })
  .transform((link) => {
    const kind = footerLinkKind(link.href, link.kind);
    return {
      id: link.id,
      enabled: link.enabled,
      label: link.label,
      kind,
      href: normalizeFooterHref(link.href, kind),
    };
  });

const planCardSchema = z.object({
  code: z.string().trim().regex(/^[a-z0-9_]+$/).max(40),
  visible: z.boolean(),
  badge: localized(40),
  blurb: localized(180),
  features: z.array(localized(80)).max(8),
  cta: localized(40),
});

const socialSchema = z.object({
  network: z.enum(socialNetworks),
  enabled: z.boolean(),
  url: safeLink,
});

export const homepageSchema = z.object({
  order: z
    .array(z.enum(homepageSectionIds))
    .length(homepageSectionIds.length)
    .refine((items) => new Set(items).size === homepageSectionIds.length, "order"),
  nav: z.object({
    features: localized(40),
    platform: localized(40),
    pricing: localized(40),
    how: localized(40),
    examples: localized(40),
    faq: localized(40),
    login: localized(40),
    register: localized(40),
  }),
  hero: z.object({
    enabled: z.boolean(),
    badge: localized(80),
    title: localized(140),
    description: localized(500),
    primaryLabel: localized(40),
    secondaryLabel: localized(40),
    secondaryHref: safeLink,
    imagePath: z.string().refine((value) => value === "" || isHomepageImagePath(value)),
    imageAlt: localized(140),
    points: z.array(localized(60)).max(4),
  }),
  features: z.object({
    enabled: z.boolean(),
    title: localized(120),
    items: z.array(featureSchema).max(12),
  }),
  platform: z.object({
    enabled: z.boolean(),
    eyebrow: localized(40),
    title: localized(140),
    description: localized(300),
    groups: z.array(platformGroupSchema).max(6),
  }),
  how: z.object({
    enabled: z.boolean(),
    eyebrow: localized(40),
    title: localized(140),
    items: z.array(stepSchema).max(6),
  }),
  examples: z.object({
    enabled: z.boolean(),
    eyebrow: localized(40),
    title: localized(140),
    description: localized(240),
    items: z.array(exampleSchema).max(6),
  }),
  pricing: z.object({
    enabled: z.boolean(),
    eyebrow: localized(40),
    title: localized(140),
    description: localized(300),
    cards: z.array(planCardSchema).max(12),
  }),
  testimonials: z.object({
    enabled: z.boolean(),
    title: localized(140),
    items: z.array(testimonialSchema).max(8),
  }),
  faq: z.object({
    enabled: z.boolean(),
    title: localized(140),
    items: z.array(faqSchema).max(16),
  }),
  cta: z.object({
    enabled: z.boolean(),
    title: localized(140),
    description: localized(240),
    label: localized(40),
  }),
  footer: z.object({
    enabled: z.boolean(),
    description: localized(240),
    links: z.array(linkSchema).max(10),
  }),
  contact: z.object({
    email,
    phone: z.string().trim().max(40),
    address: localized(200),
    supportUrl: safeLink,
    socials: z.array(socialSchema).length(socialNetworks.length),
  }),
  site: z
    .object({
      name: z.preprocess(
        (value) => (typeof value === "string" ? { en: value, ar: "", fr: "" } : value ?? { en: "", ar: "", fr: "" }),
        localized(80),
      ),
      logoPath: z.string().optional().default(""),
      iconPath: z.string().optional().default(""),
      brandColor: z.string().optional().default("#ff5a24"),
      loaderPath: z.string().optional().default(""),
    })
    .optional()
    .default({ name: { en: "", ar: "", fr: "" }, logoPath: "", iconPath: "", brandColor: "#ff5a24", loaderPath: "" })
    .transform((site) => ({
      name: site.name,
      logoPath: site.logoPath && isHomepageImagePath(site.logoPath) ? site.logoPath : "",
      iconPath: site.iconPath && isHomepageImagePath(site.iconPath) ? site.iconPath : "",
      brandColor: /^#[0-9A-Fa-f]{6}$/.test(site.brandColor) ? site.brandColor.toLowerCase() : "#ff5a24",
      loaderPath: site.loaderPath && isHomepageLoaderPath(site.loaderPath) ? site.loaderPath : "",
    })),
  seo: z.object({
    title: localized(70),
    description: localized(180),
    ogTitle: localized(70),
    ogDescription: localized(180),
    imagePath: z.string().refine((value) => value === "" || isHomepageImagePath(value)),
    imageAlt: localized(140),
    index: z.boolean(),
  }),
});

export type HomepageContent = z.infer<typeof homepageSchema>;
export type LocalizedText = HomepageContent["hero"]["title"];
export type PlanCard = HomepageContent["pricing"]["cards"][number];

export type PublicPlan = StoredPlan & {
  id: string;
};

const text = (en: string, ar: string, fr = en): LocalizedText => ({ en, ar, fr });

const ids = {
  instant: "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0001",
  design: "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0002",
  manage: "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0003",
  growth: "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0004",
  step1: "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0011",
  step2: "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0012",
  step3: "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0013",
  modern: "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0021",
  minimal: "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0022",
  dark: "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0023",
  faq1: "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0031",
  faq2: "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0032",
  faq3: "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0033",
  faq4: "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0034",
  faq5: "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0035",
  faq6: "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0036",
  linkFeatures: "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0041",
  linkPricing: "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0042",
  linkHow: "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0043",
  linkFaq: "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0044",
  linkPrivacy: "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0045",
  linkTerms: "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0046",
  linkSupport: "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0047",
  linkPlatform: "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0048",
  ordering: "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0005",
  pos: "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0006",
  floor: "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0007",
  loyalty: "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0008",
  team: "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0009",
  locations: "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0010",
  step4: "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0014",
  faq7: "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0037",
  faq8: "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0038",
  faq9: "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0039",
  faq10: "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0040",
  guest: "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0051",
  service: "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0052",
  growthGroup: "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0053",
  operations: "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0054",
  guestMenu: "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0061",
  guestQr: "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0062",
  guestLang: "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0063",
  guestOrder: "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0064",
  guestAds: "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0065",
  guestReviews: "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0066",
  servicePos: "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0071",
  serviceOrders: "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0072",
  serviceTables: "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0073",
  serviceReserve: "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0074",
  growthCoupons: "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0081",
  growthLoyalty: "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0082",
  growthAnalytics: "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0083",
  growthDomain: "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0084",
  opsTeam: "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0091",
  opsHr: "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0092",
  opsExpenses: "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0093",
  opsProfit: "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0094",
  opsTax: "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0095",
  opsLocations: "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0096",
} as const;

export function defaultHomepageContent(): HomepageContent {
  return homepageSchema.parse({
    order: [...homepageSectionIds],
    nav: {
      features: text("Features", "المزايا", "Fonctionnalités"),
      platform: text("Platform", "المنصة", "Plateforme"),
      pricing: text("Pricing", "الأسعار", "Tarifs"),
      how: text("How it works", "كيف يعمل", "Comment ça marche"),
      examples: text("Menu examples", "أمثلة القوائم", "Exemples de menus"),
      faq: text("FAQ", "الأسئلة", "FAQ"),
      login: text("Log in", "تسجيل الدخول", "Connexion"),
      register: text("Create account", "إنشاء حساب", "Créer un compte"),
    },
    hero: {
      enabled: true,
      badge: text("Complete restaurant system", "نظام مطاعم متكامل", "Système restaurant complet"),
      title: text("Run the menu, the floor, and the business from one place.", "أدِر القائمة والصالة والعمل من مكان واحد.", "Gérez le menu, la salle et l'activité depuis un seul endroit."),
      description: text(
        "Menor is a complete restaurant platform. Publish a digital menu, take online and counter orders, manage tables and reservations, run coupons and loyalty, and follow sales, staff, expenses, and profit from one dashboard.",
        "مينور منصة مطاعم متكاملة. انشر قائمة رقمية، واستقبل طلبات الموقع والكاشير، وأدر الطاولات والحجوزات، وشغّل الكوبونات والولاء، وتابع المبيعات والموظفين والمصروفات والأرباح من لوحة واحدة.",
        "Menor est une plateforme restaurant complète. Publiez un menu numérique, prenez les commandes en ligne et au comptoir, gérez les tables et les réservations, lancez les coupons et la fidélité, et suivez les ventes, le personnel, les dépenses et le bénéfice depuis un seul tableau de bord.",
      ),
      primaryLabel: text("Start free", "ابدأ مجانًا", "Commencer gratuitement"),
      secondaryLabel: text("See the platform", "شاهد المنصة", "Voir la plateforme"),
      secondaryHref: "#platform",
      imagePath: "",
      imageAlt: text("Restaurant dashboard beside a digital menu and QR code", "لوحة المطعم بجانب قائمة رقمية ورمز QR", "Tableau de bord restaurant à côté d'un menu numérique et d'un code QR"),
      points: [
        text("Digital menu and QR", "قائمة رقمية ورمز QR", "Menu numérique et QR"),
        text("Orders, POS, and tables", "طلبات ونقطة بيع وطاولات", "Commandes, caisse et tables"),
        text("Staff, costs, and profit", "موظفون وتكاليف وأرباح", "Personnel, coûts et bénéfice"),
      ],
    },
    features: {
      enabled: true,
      title: text("Everything a restaurant needs", "كل ما يحتاجه المطعم", "Tout ce dont un restaurant a besoin"),
      items: [
        { id: ids.instant, enabled: true, icon: "qr", title: text("Digital menu and QR", "قائمة رقمية ورمز QR", "Menu numérique et QR"), body: text("Guests open a multilingual menu from a link or QR code, with your colors, photos, and layout.", "يفتح الزبائن قائمة متعددة اللغات من رابط أو رمز QR، بألوانك وصورك وتخطيطك.", "Les clients ouvrent un menu multilingue depuis un lien ou un code QR, avec vos couleurs, photos et mise en page.") },
        { id: ids.ordering, enabled: true, icon: "utensils", title: text("Online ordering", "الطلب أونلاين", "Commande en ligne"), body: text("Guests order from the public menu for pickup or delivery, with tax, coupons, and loyalty.", "يطلب الزبائن من القائمة العامة للاستلام أو التوصيل، مع الضريبة والكوبونات والولاء.", "Les clients commandent depuis le menu public pour un retrait ou une livraison, avec taxe, coupons et fidélité.") },
        { id: ids.pos, enabled: true, icon: "receipt", title: text("Point of sale", "نقطة البيع", "Point de vente"), body: text("Staff take counter orders, apply discounts, and keep online and POS sales in one place.", "يسجّل الموظفون طلبات الكاشير ويطبّقون الخصم، وتبقى مبيعات الموقع ونقطة البيع في مكان واحد.", "Le personnel prend les commandes au comptoir, applique les remises, et garde les ventes en ligne et caisse au même endroit.") },
        { id: ids.floor, enabled: true, icon: "calendar", title: text("Tables and reservations", "الطاولات والحجوزات", "Tables et réservations"), body: text("Keep a floor plan, seat guests, and receive reservation requests from the public menu.", "احتفظ بمخطط الصالة، وأجلس الزبائن، واستقبل طلبات الحجز من القائمة العامة.", "Gardez un plan de salle, placez les clients et recevez les demandes de réservation depuis le menu public.") },
        { id: ids.loyalty, enabled: true, icon: "gift", title: text("Coupons, loyalty, and ads", "كوبونات وولاء وإعلانات", "Coupons, fidélité et publicités"), body: text("Publish offers, reward returning guests, and show banner or intro ads on the menu.", "انشر العروض، وكافئ الزبائن العائدين، واعرض إعلانات البنر أو الافتتاح على القائمة.", "Publiez des offres, récompensez les clients fidèles et affichez des bannières ou des publicités d'introduction sur le menu.") },
        { id: ids.growth, enabled: true, icon: "chart", title: text("Analytics", "التحليلات", "Analyses"), body: text("See menu views, orders, and sales for the retention window included in the plan.", "شاهد مشاهدات القائمة والطلبات والمبيعات ضمن مدة الاحتفاظ المشمولة في الخطة.", "Consultez les vues du menu, les commandes et les ventes pendant la période de conservation incluse dans la formule.") },
        { id: ids.team, enabled: true, icon: "users", title: text("Team, staff, and payroll", "الفريق والموظفون والرواتب", "Équipe, personnel et paie"), body: text("Invite staff with roles, keep employee records, and run payroll from the same account.", "ادعُ الموظفين بأدوار محددة، واحفظ سجلاتهم، وشغّل الرواتب من الحساب نفسه.", "Invitez le personnel avec des rôles, conservez les fiches employés et gérez la paie depuis le même compte.") },
        { id: ids.locations, enabled: true, icon: "languages", title: text("Branches, languages, and domains", "الفروع واللغات والنطاقات", "Succursales, langues et domaines"), body: text("Manage more than one business, show English, Arabic, and French, and connect a custom domain when the plan includes it.", "أدر أكثر من نشاط، واعرض العربية والإنجليزية والفرنسية، واربط نطاقًا خاصًا عندما تشمله الخطة.", "Gérez plus d'un établissement, affichez l'anglais, l'arabe et le français, et connectez un domaine personnalisé lorsque la formule l'inclut.") },
      ],
    },
    platform: {
      enabled: true,
      eyebrow: text("The platform", "المنصة", "La plateforme"),
      title: text("One system for guests, staff, and owners.", "نظام واحد للزبائن والموظفين وأصحاب العمل.", "Un seul système pour les clients, le personnel et les propriétaires."),
      description: text("Each part of the restaurant stays connected. Guests use the menu. Staff run service. Owners see the full picture.", "كل جزء من المطعم يبقى متصلًا. الزبون يستخدم القائمة. الموظف يدير الخدمة. وصاحب العمل يرى الصورة كاملة.", "Chaque partie du restaurant reste connectée. Les clients utilisent le menu. Le personnel gère le service. Les propriétaires voient l'ensemble."),
      groups: [
        {
          id: ids.guest,
          enabled: true,
          title: text("Guest experience", "تجربة الزبون", "Expérience client"),
          body: text("The public menu is the front door: browse, order, reserve, and come back.", "القائمة العامة هي الباب الأول: تصفح، اطلب، احجز، وعد مرة أخرى.", "Le menu public est la porte d'entrée : parcourir, commander, réserver et revenir."),
          items: [
            { id: ids.guestMenu, enabled: true, title: text("Branded digital menu", "قائمة رقمية بهوية المطعم", "Menu numérique à l'image du restaurant"), body: text("Five menu styles, theme colors, photos, categories, and featured items.", "خمسة أنماط للقائمة، وألوان، وصور، وتصنيفات، وأصناف مميزة.", "Cinq styles de menu, couleurs du thème, photos, catégories et articles mis en avant.") },
            { id: ids.guestQr, enabled: true, title: text("QR code and share link", "رمز QR ورابط المشاركة", "Code QR et lien de partage"), body: text("Print a QR code or send a link. Guests open the menu without an app.", "اطبع رمز QR أو أرسل رابطًا. يفتح الزبائن القائمة بلا تطبيق.", "Imprimez un code QR ou envoyez un lien. Les clients ouvrent le menu sans application.") },
            { id: ids.guestLang, enabled: true, title: text("English, Arabic, and French", "العربية والإنجليزية والفرنسية", "Anglais, arabe et français"), body: text("Show the menu in English, Arabic, and French, or keep the business default language.", "اعرض القائمة بالعربية والإنجليزية والفرنسية، أو أبقِ لغة العمل الافتراضية.", "Affichez le menu en anglais, en arabe et en français, ou conservez la langue par défaut de l'établissement.") },
            { id: ids.guestOrder, enabled: true, title: text("Online ordering", "الطلب أونلاين", "Commande en ligne"), body: text("Pickup and delivery orders land in the dashboard with the guest details.", "تصل طلبات الاستلام والتوصيل إلى اللوحة مع بيانات الزبون.", "Les commandes à emporter et en livraison arrivent dans le tableau de bord avec les informations du client.") },
            { id: ids.guestAds, enabled: true, title: text("Menu ads", "إعلانات القائمة", "Publicités du menu"), body: text("Banner ads and intro ads appear on the public menu.", "تظهر إعلانات البنر والإعلانات الافتتاحية على القائمة العامة.", "Les bannières et les publicités d'introduction apparaissent sur le menu public.") },
            { id: ids.guestReviews, enabled: true, title: text("Order reviews", "تقييم الطلبات", "Avis sur les commandes"), body: text("Guests can rate a completed order.", "يستطيع الزبون تقييم طلب مكتمل.", "Les clients peuvent noter une commande terminée.") },
          ],
        },
        {
          id: ids.service,
          enabled: true,
          title: text("Service floor", "صالة الخدمة", "Salle de service"),
          body: text("Counter, tables, and reservations stay in the same workspace as online orders.", "الكاشير والطاولات والحجوزات تبقى في مساحة العمل نفسها مع طلبات الموقع.", "Le comptoir, les tables et les réservations restent dans le même espace que les commandes en ligne."),
          items: [
            { id: ids.servicePos, enabled: true, title: text("Point of sale", "نقطة البيع", "Point de vente"), body: text("Staff build a ticket, take payment notes, and send the order through.", "يبني الموظف التذكرة ويسجّل الطلب ويكمل البيع.", "Le personnel compose un ticket, note le paiement et envoie la commande.") },
            { id: ids.serviceOrders, enabled: true, title: text("Order board", "لوحة الطلبات", "Tableau des commandes"), body: text("Online and POS orders appear together for the kitchen and the counter.", "تظهر طلبات الموقع ونقطة البيع معًا للمطبخ والكاشير.", "Les commandes en ligne et caisse apparaissent ensemble pour la cuisine et le comptoir.") },
            { id: ids.serviceTables, enabled: true, title: text("Floor plan", "مخطط الطاولات", "Plan de salle"), body: text("Save tables, follow occupancy, and keep the floor organized.", "احفظ الطاولات، وتابع الإشغال، وأبقِ الصالة مرتبة.", "Enregistrez les tables, suivez l'occupation et gardez la salle organisée.") },
            { id: ids.serviceReserve, enabled: true, title: text("Reservations", "الحجوزات", "Réservations"), body: text("Guests request a table from the menu. Staff confirm and seat them.", "يطلب الزبون طاولة من القائمة. يؤكد الموظف الحجز ويجلسه.", "Les clients demandent une table depuis le menu. Le personnel confirme et les place.") },
          ],
        },
        {
          id: ids.growthGroup,
          enabled: true,
          title: text("Growth", "النمو", "Croissance"),
          body: text("Offers, returning guests, and a clear view of what the menu is doing.", "عروض، وزبائن عائدون، وصورة واضحة لما تحققه القائمة.", "Offres, clients fidèles et une vue claire de ce que produit le menu."),
          items: [
            { id: ids.growthCoupons, enabled: true, title: text("Coupons", "الكوبونات", "Coupons"), body: text("Create codes and apply them to online or counter orders.", "أنشئ رموزًا وطبّقها على طلبات الموقع أو الكاشير.", "Créez des codes et appliquez-les aux commandes en ligne ou au comptoir.") },
            { id: ids.growthLoyalty, enabled: true, title: text("Loyalty", "الولاء", "Fidélité"), body: text("Guests earn points and spend them on later orders.", "يكسب الزبائن نقاطًا ويصرفونها في طلبات لاحقة.", "Les clients gagnent des points et les utilisent sur des commandes suivantes.") },
            { id: ids.growthAnalytics, enabled: true, title: text("Analytics", "التحليلات", "Analyses"), body: text("Track menu opens, orders, and sales for the plan window.", "تابع فتح القائمة والطلبات والمبيعات ضمن مدة الخطة.", "Suivez les ouvertures du menu, les commandes et les ventes pendant la période de la formule.") },
            { id: ids.growthDomain, enabled: true, title: text("Custom domain", "نطاق خاص", "Domaine personnalisé"), body: text("Connect the restaurant domain when the plan includes it.", "اربط نطاق المطعم عندما تشمله الخطة.", "Connectez le domaine du restaurant lorsque la formule l'inclut.") },
          ],
        },
        {
          id: ids.operations,
          enabled: true,
          title: text("Operations", "التشغيل", "Exploitation"),
          body: text("People, costs, tax, and profit stay next to the daily sales.", "الأشخاص والتكاليف والضريبة والأرباح تبقى بجانب مبيعات اليوم.", "Les personnes, les coûts, la taxe et le bénéfice restent à côté des ventes du jour."),
          items: [
            { id: ids.opsTeam, enabled: true, title: text("Team roles", "أدوار الفريق", "Rôles d'équipe"), body: text("Give each staff member only the pages they need.", "امنح كل موظف الصفحات التي يحتاجها فقط.", "Donnez à chaque membre du personnel uniquement les pages dont il a besoin.") },
            { id: ids.opsHr, enabled: true, title: text("Staff and payroll", "الموظفون والرواتب", "Personnel et paie"), body: text("Keep employee records and run payroll.", "احفظ سجلات الموظفين وشغّل الرواتب.", "Conservez les fiches employés et gérez la paie.") },
            { id: ids.opsExpenses, enabled: true, title: text("Expenses and invoices", "المصروفات والفواتير", "Dépenses et factures"), body: text("Record fixed costs and expense invoices.", "سجّل التكاليف الثابتة وفواتير المصروف.", "Enregistrez les coûts fixes et les factures de dépenses.") },
            { id: ids.opsProfit, enabled: true, title: text("Profit report", "تقرير الأرباح", "Rapport de bénéfices"), body: text("See sales against costs in one report.", "شاهد المبيعات مقابل التكاليف في تقرير واحد.", "Comparez les ventes et les coûts dans un seul rapport.") },
            { id: ids.opsTax, enabled: true, title: text("Tax", "الضريبة", "Taxe"), body: text("Add tax on orders when the business needs it.", "أضف الضريبة على الطلبات عندما يحتاجها العمل.", "Ajoutez la taxe sur les commandes lorsque l'établissement en a besoin.") },
            { id: ids.opsLocations, enabled: true, title: text("Multiple businesses", "عدة أنشطة", "Plusieurs établissements"), body: text("One account can run more than one restaurant, up to the plan limit.", "حساب واحد يدير أكثر من مطعم، حتى حد الخطة.", "Un compte peut gérer plus d'un restaurant, jusqu'à la limite de la formule.") },
          ],
        },
      ],
    },
    how: {
      enabled: true,
      eyebrow: text("How it works", "كيف يعمل", "Comment ça marche"),
      title: text("Open the restaurant system in a few steps.", "افتح نظام المطعم خلال خطوات قليلة.", "Ouvrez le système restaurant en quelques étapes."),
      items: [
        { id: ids.step1, enabled: true, title: text("Create your account", "أنشئ حسابك", "Créez votre compte"), body: text("Sign up and add the restaurant name, languages, and contact details.", "سجّل وأضف اسم المطعم واللغات وبيانات التواصل.", "Inscrivez-vous et ajoutez le nom du restaurant, les langues et les coordonnées.") },
        { id: ids.step2, enabled: true, title: text("Build the menu", "ابنِ القائمة", "Construisez le menu"), body: text("Add categories, items, photos, prices, and the menu style.", "أضف التصنيفات والأصناف والصور والأسعار ونمط القائمة.", "Ajoutez les catégories, les articles, les photos, les prix et le style du menu.") },
        { id: ids.step3, enabled: true, title: text("Turn on service", "شغّل الخدمة", "Activez le service"), body: text("Enable ordering, point of sale, tables, and reservations as the plan allows.", "فعّل الطلب ونقطة البيع والطاولات والحجوزات حسب ما تسمح به الخطة.", "Activez la commande, la caisse, les tables et les réservations selon ce que permet la formule.") },
        { id: ids.step4, enabled: true, title: text("Invite the team and share", "ادعُ الفريق وشارك", "Invitez l'équipe et partagez"), body: text("Give staff their roles, then share the QR code or menu link with guests.", "امنح الموظفين أدوارهم، ثم شارك رمز QR أو رابط القائمة مع الزبائن.", "Attribuez les rôles au personnel, puis partagez le code QR ou le lien du menu avec les clients.") },
      ],
    },
    examples: {
      enabled: true,
      eyebrow: text("Beautiful menus", "قوائم جميلة", "De beaux menus"),
      title: text("Make your menu look amazing.", "اجعل قائمتك تبدو مميزة.", "Rendez votre menu remarquable."),
      description: text("Upload a picture of each menu you want to show.", "ارفع صورة لكل قائمة تريد عرضها.", "Téléversez une image de chaque menu que vous voulez montrer."),
      items: [
        { id: ids.modern, enabled: true, imagePath: "", imageAlt: text("Modern menu", "قائمة حديثة", "Menu moderne"), title: text("Modern", "حديث", "Moderne"), body: text("A bright layout for everyday menus.", "تخطيط فاتح للقوائم اليومية.", "Une mise en page claire pour les menus du quotidien.") },
        { id: ids.minimal, enabled: true, imagePath: "", imageAlt: text("Minimal menu", "قائمة بسيطة", "Menu minimal"), title: text("Minimal", "بسيط", "Minimal"), body: text("A calm layout with room for photos.", "تخطيط هادئ يترك مساحة للصور.", "Une mise en page calme avec de la place pour les photos.") },
        { id: ids.dark, enabled: true, imagePath: "", imageAlt: text("Dark menu", "قائمة داكنة", "Menu sombre"), title: text("Dark", "داكن", "Sombre"), body: text("A dark layout for evening service.", "تخطيط داكن مناسب للخدمة المسائية.", "Une mise en page sombre pour le service du soir.") },
      ],
    },
    pricing: {
      enabled: true,
      eyebrow: text("Simple pricing", "أسعار واضحة", "Tarifs simples"),
      title: text("Plans for every stage.", "خطط لكل مرحلة.", "Des formules pour chaque étape."),
      description: text("Prices, limits, and billing periods come from the live plans. Start free and upgrade when you need higher limits.", "الأسعار والحدود وفترة الفوترة تأتي من الخطط الفعلية. ابدأ بالمجان ورقِّ عندما تحتاج حدودًا أعلى.", "Les prix, les limites et les périodes de facturation viennent des formules en ligne. Commencez gratuitement et passez à une formule supérieure lorsque vous avez besoin de limites plus élevées."),
      cards: [
        { code: "free", visible: true, badge: text("", "", ""), blurb: text("", "", ""), features: [], cta: text("Get started", "ابدأ الآن", "Commencer") },
        { code: "starter", visible: true, badge: text("", "", ""), blurb: text("", "", ""), features: [], cta: text("Choose plan", "اختر الخطة", "Choisir la formule") },
        { code: "pro", visible: true, badge: text("Most popular", "الأكثر طلبًا", "Le plus populaire"), blurb: text("", "", ""), features: [], cta: text("Choose plan", "اختر الخطة", "Choisir la formule") },
      ],
    },
    testimonials: {
      enabled: false,
      title: text("What businesses say", "ماذا تقول الأعمال", "Ce que disent les établissements"),
      items: [],
    },
    faq: {
      enabled: true,
      title: text("Frequently asked questions.", "الأسئلة الشائعة.", "Questions fréquentes."),
      items: [
        { id: ids.faq1, enabled: true, question: text("Do customers need an app to view my menu?", "هل يحتاج الزبائن إلى تطبيق لمشاهدة قائمتي؟", "Les clients ont-ils besoin d'une application pour voir mon menu ?"), answer: text("No. Customers open the menu in their browser from a link or QR code.", "لا. يفتح الزبائن القائمة في المتصفح عبر رابط أو رمز QR.", "Non. Les clients ouvrent le menu dans leur navigateur depuis un lien ou un code QR.") },
        { id: ids.faq2, enabled: true, question: text("Can I customize the design?", "هل يمكنني تخصيص التصميم؟", "Puis-je personnaliser le design ?"), answer: text("Yes. Choose a menu theme and adjust colors and layout from your dashboard.", "نعم. اختر ثيم القائمة وعدّل الألوان والتخطيط من لوحة التحكم.", "Oui. Choisissez un thème de menu et ajustez les couleurs et la mise en page depuis votre tableau de bord.") },
        { id: ids.faq3, enabled: true, question: text("Is there a free plan?", "هل توجد خطة مجانية؟", "Existe-t-il une formule gratuite ?"), answer: text("Yes. The Free plan is available without a payment. Paid plans stay optional.", "نعم. الخطة المجانية متاحة دون دفعة. الخطط المدفوعة اختيارية.", "Oui. La formule gratuite est disponible sans paiement. Les formules payantes restent facultatives.") },
        { id: ids.faq4, enabled: true, question: text("Can I use my own domain?", "هل يمكنني استخدام نطاقي؟", "Puis-je utiliser mon propre domaine ?"), answer: text("Custom domains are available on plans that include that feature.", "النطاق الخاص متاح في الخطط التي تتضمن هذه الميزة.", "Les domaines personnalisés sont disponibles sur les formules qui incluent cette fonctionnalité.") },
        { id: ids.faq5, enabled: true, question: text("Can I manage multiple locations?", "هل يمكنني إدارة عدة فروع؟", "Puis-je gérer plusieurs établissements ?"), answer: text("Yes, up to the location limit on your current plan.", "نعم، حتى حد الفروع في خطتك الحالية.", "Oui, jusqu'à la limite d'établissements de votre formule actuelle.") },
        { id: ids.faq6, enabled: true, question: text("Can I change my plan later?", "هل يمكنني تغيير الخطة لاحقًا؟", "Puis-je changer de formule plus tard ?"), answer: text("Yes. You can choose another plan from billing. A paid plan starts after payment is confirmed.", "نعم. يمكنك اختيار خطة أخرى من الفوترة. تبدأ الخطة المدفوعة بعد تأكيد الدفع.", "Oui. Vous pouvez choisir une autre formule depuis la facturation. Une formule payante commence après confirmation du paiement.") },
        { id: ids.faq7, enabled: true, question: text("Does Menor include a point of sale?", "هل يتضمن مينور نقطة بيع؟", "Menor inclut-il un point de vente ?"), answer: text("Yes. Staff can take counter orders from the point of sale when the plan includes it.", "نعم. يستطيع الموظف أخذ طلبات الكاشير من نقطة البيع عندما تتضمنها الخطة.", "Oui. Le personnel peut prendre les commandes au comptoir depuis le point de vente lorsque la formule l'inclut.") },
        { id: ids.faq8, enabled: true, question: text("Can guests reserve a table?", "هل يستطيع الزبائن حجز طاولة؟", "Les clients peuvent-ils réserver une table ?"), answer: text("Yes. Guests can send a reservation request from the menu, and staff manage tables from the dashboard.", "نعم. يستطيع الزبون إرسال طلب حجز من القائمة، ويدير الموظف الطاولات من اللوحة.", "Oui. Les clients peuvent envoyer une demande de réservation depuis le menu, et le personnel gère les tables depuis le tableau de bord.") },
        { id: ids.faq9, enabled: true, question: text("Can I add staff with different permissions?", "هل يمكنني إضافة موظفين بصلاحيات مختلفة؟", "Puis-je ajouter du personnel avec des autorisations différentes ?"), answer: text("Yes. Team roles control which pages each staff member can open.", "نعم. أدوار الفريق تحدد الصفحات التي يفتحها كل موظف.", "Oui. Les rôles d'équipe contrôlent les pages que chaque membre du personnel peut ouvrir.") },
        { id: ids.faq10, enabled: true, question: text("Can I see expenses and profit?", "هل يمكنني رؤية المصروفات والأرباح؟", "Puis-je voir les dépenses et le bénéfice ?"), answer: text("Yes. Record expenses and invoices, then open the profit report for the business.", "نعم. سجّل المصروفات والفواتير، ثم افتح تقرير الأرباح للعمل.", "Oui. Enregistrez les dépenses et les factures, puis ouvrez le rapport de bénéfices de l'établissement.") },
      ],
    },
    cta: {
      enabled: true,
      title: text("Open your restaurant system today.", "افتح نظام مطعمك اليوم.", "Ouvrez votre système restaurant dès aujourd'hui."),
      description: text("Start with the free plan, publish the menu, and add ordering, service, and reports as you grow.", "ابدأ بالخطة المجانية، وانشر القائمة، ثم أضف الطلب والخدمة والتقارير مع نمو العمل.", "Commencez avec la formule gratuite, publiez le menu, puis ajoutez la commande, le service et les rapports au fur et à mesure."),
      label: text("Create account", "إنشاء حساب", "Créer un compte"),
    },
    footer: {
      enabled: true,
      description: text("A complete restaurant system for menus, orders, service, staff, and profit.", "نظام مطاعم متكامل للقوائم والطلبات والخدمة والموظفين والأرباح.", "Un système restaurant complet pour les menus, les commandes, le service, le personnel et le bénéfice."),
      links: [
        { id: ids.linkFeatures, enabled: true, label: text("Features", "المزايا", "Fonctionnalités"), kind: "section" as const, href: "#features" },
        { id: ids.linkPlatform, enabled: true, label: text("Platform", "المنصة", "Plateforme"), kind: "section" as const, href: "#platform" },
        { id: ids.linkPricing, enabled: true, label: text("Pricing", "الأسعار", "Tarifs"), kind: "section" as const, href: "#pricing" },
        { id: ids.linkHow, enabled: true, label: text("How it works", "كيف يعمل", "Comment ça marche"), kind: "section" as const, href: "#how-it-works" },
        { id: ids.linkFaq, enabled: true, label: text("FAQ", "الأسئلة", "FAQ"), kind: "section" as const, href: "#faq" },
        { id: ids.linkPrivacy, enabled: false, label: text("Privacy Policy", "سياسة الخصوصية", "Politique de confidentialité"), kind: "section" as const, href: "" },
        { id: ids.linkTerms, enabled: false, label: text("Terms of Service", "شروط الخدمة", "Conditions d'utilisation"), kind: "section" as const, href: "" },
        { id: ids.linkSupport, enabled: false, label: text("Support", "الدعم", "Assistance"), kind: "section" as const, href: "" },
      ],
    },
    site: {
      name: text("", "", ""),
      logoPath: "",
      iconPath: "",
      brandColor: "#ff5a24",
      loaderPath: "",
    },
    contact: {
      email: "",
      phone: "",
      address: text("", "", ""),
      supportUrl: "",
      socials: socialNetworks.map((network) => ({ network, enabled: false, url: "" })),
    },
    seo: {
      title: text("Menor · Restaurant system", "مينور · نظام المطاعم", "Menor · Système restaurant"),
      description: text("Run digital menus, orders, point of sale, reservations, staff, and profit from one restaurant platform.", "أدِر القوائم الرقمية والطلبات ونقطة البيع والحجوزات والموظفين والأرباح من منصة مطاعم واحدة.", "Gérez les menus numériques, les commandes, le point de vente, les réservations, le personnel et le bénéfice depuis une seule plateforme restaurant."),
      ogTitle: text("Menor · Restaurant system", "مينور · نظام المطاعم", "Menor · Système restaurant"),
      ogDescription: text("A complete restaurant platform for menus, service, staff, and profit.", "منصة مطاعم متكاملة للقوائم والخدمة والموظفين والأرباح.", "Une plateforme restaurant complète pour les menus, le service, le personnel et le bénéfice."),
      imagePath: "",
      imageAlt: text("Menor digital menu", "قائمة مينور الرقمية", "Menu numérique Menor"),
      index: true,
    },
  });
}

function localizedValue(value: unknown): { en: string; ar: string; fr: string } | null {
  if (!value || typeof value !== "object") {
    return null;
  }
  const record = value as { en?: unknown; ar?: unknown; fr?: unknown };
  return {
    en: typeof record.en === "string" ? record.en : "",
    ar: typeof record.ar === "string" ? record.ar : "",
    fr: typeof record.fr === "string" ? record.fr : "",
  };
}

function sameText(value: unknown, en: string, ar: string): boolean {
  const current = localizedValue(value);
  return Boolean(current && (current.en === en || current.ar === ar));
}

export function upgradeHomepageDocument(value: unknown): unknown {
  if (!value || typeof value !== "object") {
    return value;
  }
  const draft = structuredClone(value) as Record<string, unknown>;
  const defaults = defaultHomepageContent();
  const order = Array.isArray(draft.order) ? draft.order.filter((item): item is string => typeof item === "string") : [];
  if (order.length > 0 && !order.includes("platform")) {
    const featuresAt = order.indexOf("features");
    order.splice(featuresAt >= 0 ? featuresAt + 1 : 1, 0, "platform");
    draft.order = order;
  }
  const nav = draft.nav && typeof draft.nav === "object" ? draft.nav as Record<string, unknown> : null;
  if (nav && !nav.platform) {
    nav.platform = defaults.nav.platform;
  }
  if (!draft.platform) {
    draft.platform = defaults.platform;
  }

  const hero = draft.hero && typeof draft.hero === "object" ? draft.hero as Record<string, unknown> : null;
  if (hero && sameText(hero.title, "Digital menus for every location.", "قوائم رقمية لكل فرع.")) {
    draft.hero = {
      ...defaults.hero,
      enabled: hero.enabled !== false,
      imagePath: typeof hero.imagePath === "string" ? hero.imagePath : "",
      imageAlt: localizedValue(hero.imageAlt) ?? defaults.hero.imageAlt,
    };
  }

  const features = draft.features && typeof draft.features === "object" ? draft.features as { title?: unknown; items?: Array<{ title?: unknown }> } : null;
  if (features?.items?.some((item) => sameText(item.title, "Instant access", "وصول فوري"))) {
    draft.features = { ...defaults.features, enabled: (draft.features as { enabled?: boolean }).enabled !== false };
  }

  const how = draft.how && typeof draft.how === "object" ? draft.how as Record<string, unknown> : null;
  if (how && sameText(how.title, "Get your digital menu in minutes.", "احصل على قائمتك الرقمية خلال دقائق.")) {
    draft.how = { ...defaults.how, enabled: how.enabled !== false };
  }

  const faq = draft.faq && typeof draft.faq === "object" ? draft.faq as { enabled?: boolean; items?: Array<{ question?: unknown }> } : null;
  if (faq?.items?.some((item) => sameText(item.question, "Do customers need an app to view my menu?", "هل يحتاج الزبائن إلى تطبيق لمشاهدة قائمتي؟")) && (faq.items?.length ?? 0) <= 6) {
    draft.faq = { ...defaults.faq, enabled: faq.enabled !== false };
  }

  const cta = draft.cta && typeof draft.cta === "object" ? draft.cta as Record<string, unknown> : null;
  if (cta && sameText(cta.title, "Create your digital menu today.", "أنشئ قائمتك الرقمية اليوم.")) {
    draft.cta = { ...defaults.cta, enabled: cta.enabled !== false };
  }

  const footer = draft.footer && typeof draft.footer === "object" ? draft.footer as { enabled?: boolean; description?: unknown; links?: Array<Record<string, unknown>> } : null;
  if (footer) {
    if (sameText(footer.description, "Digital menus for restaurants and multi-location businesses.", "قوائم رقمية للمطاعم والأعمال متعددة الفروع.")) {
      footer.description = defaults.footer.description;
    }
    const links = Array.isArray(footer.links) ? footer.links : [];
    const hasDefaultNav = links.some((link) => link.href === "#features") && links.some((link) => link.href === "#pricing");
    if (hasDefaultNav && !links.some((link) => link.href === "#platform") && links.length < 10) {
      links.splice(1, 0, defaults.footer.links[1]!);
      footer.links = links;
    }
  }

  const seo = draft.seo && typeof draft.seo === "object" ? draft.seo as Record<string, unknown> : null;
  if (seo && sameText(seo.title, "Menor · Digital menus", "مينور · قوائم رقمية")) {
    draft.seo = {
      ...defaults.seo,
      imagePath: typeof seo.imagePath === "string" ? seo.imagePath : "",
      imageAlt: localizedValue(seo.imageAlt) ?? defaults.seo.imageAlt,
      index: seo.index !== false,
    };
  }

  return draft;
}

const knownFrenchByEnglish: Record<string, string> = {
  "These are Menor menu themes. They are product previews, not customer restaurants.":
    "Voici les thèmes de menu Menor. Ce sont des aperçus du produit, pas des restaurants clients.",
};

function isLocalizedRecord(value: unknown): value is { en: string; ar: string; fr?: string } {
  return Boolean(
    value
    && typeof value === "object"
    && !Array.isArray(value)
    && typeof (value as { en?: unknown }).en === "string"
    && typeof (value as { ar?: unknown }).ar === "string",
  );
}

function fillMissingFrench(value: unknown, defaults: unknown): unknown {
  if (isLocalizedRecord(value)) {
    const french = typeof value.fr === "string" ? value.fr : "";
    if (french.trim()) {
      return { en: value.en, ar: value.ar, fr: french };
    }
    if (isLocalizedRecord(defaults) && defaults.en === value.en && (defaults.fr ?? "").trim()) {
      return { en: value.en, ar: value.ar, fr: defaults.fr ?? "" };
    }
    const known = knownFrenchByEnglish[value.en];
    if (known) {
      return { en: value.en, ar: value.ar, fr: known };
    }
    return { en: value.en, ar: value.ar, fr: french };
  }

  if (Array.isArray(value)) {
    const fallback = Array.isArray(defaults) ? defaults : [];
    return value.map((item, index) => {
      if (item && typeof item === "object" && !Array.isArray(item)) {
        const record = item as { id?: unknown; code?: unknown };
        const match = fallback.find((candidate) => {
          if (!candidate || typeof candidate !== "object" || Array.isArray(candidate)) {
            return false;
          }
          const other = candidate as { id?: unknown; code?: unknown };
          return (typeof record.id === "string" && other.id === record.id)
            || (typeof record.code === "string" && other.code === record.code);
        });
        return fillMissingFrench(item, match ?? fallback[index]);
      }
      return fillMissingFrench(item, fallback[index]);
    });
  }

  if (value && typeof value === "object" && defaults && typeof defaults === "object" && !Array.isArray(defaults)) {
    const source = value as Record<string, unknown>;
    const base = defaults as Record<string, unknown>;
    const next: Record<string, unknown> = { ...source };
    for (const key of Object.keys(source)) {
      next[key] = fillMissingFrench(source[key], base[key]);
    }
    return next;
  }

  return value;
}

export function readHomepage(value: unknown): { content: HomepageContent; valid: boolean } {
  const parsed = homepageSchema.safeParse(upgradeHomepageDocument(value));
  if (!parsed.success) {
    return { content: defaultHomepageContent(), valid: false };
  }
  const filled = homepageSchema.safeParse(fillMissingFrench(parsed.data, defaultHomepageContent()));
  return { content: filled.success ? filled.data : parsed.data, valid: true };
}

export function sectionTargetVisible(content: HomepageContent, id: FooterTargetId): boolean {
  if (id === "contact") {
    return content.footer.enabled;
  }
  if (id === "hero") {
    return content.hero.enabled;
  }
  if (id === "features") {
    return content.features.enabled && content.features.items.some((item) => item.enabled);
  }
  if (id === "platform") {
    return content.platform.enabled && content.platform.groups.some((group) => group.enabled && group.items.some((item) => item.enabled));
  }
  if (id === "how") {
    return content.how.enabled && content.how.items.some((item) => item.enabled);
  }
  if (id === "examples") {
    return content.examples.enabled && content.examples.items.some((item) => item.enabled);
  }
  if (id === "pricing") {
    return content.pricing.enabled;
  }
  if (id === "testimonials") {
    return content.testimonials.enabled && content.testimonials.items.some((item) => item.enabled && item.quote.en.trim().length + item.quote.ar.trim().length + item.quote.fr.trim().length > 0);
  }
  if (id === "faq") {
    return content.faq.enabled && content.faq.items.some((item) => item.enabled);
  }
  return content.cta.enabled;
}

export function localizedText(value: LocalizedText, locale: Locale): string {
  const chosen = (value[locale] ?? "").trim();
  if (chosen) {
    return chosen;
  }
  if (value.en.trim()) {
    return value.en.trim();
  }
  return value.ar.trim();
}

export function isSafePublicHref(value: string): boolean {
  if (value.startsWith("#")) {
    return /^#[a-z0-9-]+$/.test(value);
  }
  if (value.startsWith("/")) {
    return !value.startsWith("//") && !value.includes("..") && !value.includes("\\");
  }
  if (value.startsWith("mailto:")) {
    return /^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }
  try {
    const url = new URL(value);
    return (url.protocol === "https:" || url.protocol === "http:") && !url.username && !url.password;
  } catch {
    return false;
  }
}

export function mergePlanCards(content: HomepageContent, plans: PublicPlan[]): HomepageContent {
  const known = new Map(content.pricing.cards.map((card) => [card.code, card]));
  const cards = [
    ...content.pricing.cards.filter((card) => plans.some((plan) => plan.code === card.code)),
    ...plans
      .filter((plan) => !known.has(plan.code))
      .map((plan) => ({
        code: plan.code,
        visible: true,
        badge: text("", ""),
        blurb: text("", ""),
        features: [],
        cta: text("", ""),
      })),
  ];
  return { ...content, pricing: { ...content.pricing, cards } };
}

export function blankLocalized(): LocalizedText {
  return text("", "");
}
