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
    imageAlt: item.imageAlt ?? { en: "", ar: "" },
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
        (value) => (typeof value === "string" ? { en: value, ar: "" } : value ?? { en: "", ar: "" }),
        localized(80),
      ),
      logoPath: z.string().optional().default(""),
      iconPath: z.string().optional().default(""),
      brandColor: z.string().optional().default("#ff5a24"),
      loaderPath: z.string().optional().default(""),
    })
    .optional()
    .default({ name: { en: "", ar: "" }, logoPath: "", iconPath: "", brandColor: "#ff5a24", loaderPath: "" })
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

const text = (en: string, ar: string): LocalizedText => ({ en, ar });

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
      features: text("Features", "المزايا"),
      platform: text("Platform", "المنصة"),
      pricing: text("Pricing", "الأسعار"),
      how: text("How it works", "كيف يعمل"),
      examples: text("Menu examples", "أمثلة القوائم"),
      faq: text("FAQ", "الأسئلة"),
      login: text("Log in", "تسجيل الدخول"),
      register: text("Create account", "إنشاء حساب"),
    },
    hero: {
      enabled: true,
      badge: text("Complete restaurant system", "نظام مطاعم متكامل"),
      title: text("Run the menu, the floor, and the business from one place.", "أدِر القائمة والصالة والعمل من مكان واحد."),
      description: text(
        "Menor is a complete restaurant platform. Publish a digital menu, take online and counter orders, manage tables and reservations, run coupons and loyalty, and follow sales, staff, expenses, and profit from one dashboard.",
        "مينور منصة مطاعم متكاملة. انشر قائمة رقمية، واستقبل طلبات الموقع والكاشير، وأدر الطاولات والحجوزات، وشغّل الكوبونات والولاء، وتابع المبيعات والموظفين والمصروفات والأرباح من لوحة واحدة.",
      ),
      primaryLabel: text("Start free", "ابدأ مجانًا"),
      secondaryLabel: text("See the platform", "شاهد المنصة"),
      secondaryHref: "#platform",
      imagePath: "",
      imageAlt: text("Restaurant dashboard beside a digital menu and QR code", "لوحة المطعم بجانب قائمة رقمية ورمز QR"),
      points: [
        text("Digital menu and QR", "قائمة رقمية ورمز QR"),
        text("Orders, POS, and tables", "طلبات ونقطة بيع وطاولات"),
        text("Staff, costs, and profit", "موظفون وتكاليف وأرباح"),
      ],
    },
    features: {
      enabled: true,
      title: text("Everything a restaurant needs", "كل ما يحتاجه المطعم"),
      items: [
        { id: ids.instant, enabled: true, icon: "qr", title: text("Digital menu and QR", "قائمة رقمية ورمز QR"), body: text("Guests open a bilingual menu from a link or QR code, with your colors, photos, and layout.", "يفتح الزبائن قائمة ثنائية اللغة من رابط أو رمز QR، بألوانك وصورك وتخطيطك.") },
        { id: ids.ordering, enabled: true, icon: "utensils", title: text("Online ordering", "الطلب أونلاين"), body: text("Guests order from the public menu for pickup or delivery, with tax, coupons, and loyalty.", "يطلب الزبائن من القائمة العامة للاستلام أو التوصيل، مع الضريبة والكوبونات والولاء.") },
        { id: ids.pos, enabled: true, icon: "receipt", title: text("Point of sale", "نقطة البيع"), body: text("Staff take counter orders, apply discounts, and keep online and POS sales in one place.", "يسجّل الموظفون طلبات الكاشير ويطبّقون الخصم، وتبقى مبيعات الموقع ونقطة البيع في مكان واحد.") },
        { id: ids.floor, enabled: true, icon: "calendar", title: text("Tables and reservations", "الطاولات والحجوزات"), body: text("Keep a floor plan, seat guests, and receive reservation requests from the public menu.", "احتفظ بمخطط الصالة، وأجلس الزبائن، واستقبل طلبات الحجز من القائمة العامة.") },
        { id: ids.loyalty, enabled: true, icon: "gift", title: text("Coupons, loyalty, and ads", "كوبونات وولاء وإعلانات"), body: text("Publish offers, reward returning guests, and show banner or intro ads on the menu.", "انشر العروض، وكافئ الزبائن العائدين، واعرض إعلانات البنر أو الافتتاح على القائمة.") },
        { id: ids.growth, enabled: true, icon: "chart", title: text("Analytics", "التحليلات"), body: text("See menu views, orders, and sales for the retention window included in the plan.", "شاهد مشاهدات القائمة والطلبات والمبيعات ضمن مدة الاحتفاظ المشمولة في الخطة.") },
        { id: ids.team, enabled: true, icon: "users", title: text("Team, staff, and payroll", "الفريق والموظفون والرواتب"), body: text("Invite staff with roles, keep employee records, and run payroll from the same account.", "ادعُ الموظفين بأدوار محددة، واحفظ سجلاتهم، وشغّل الرواتب من الحساب نفسه.") },
        { id: ids.locations, enabled: true, icon: "languages", title: text("Branches, languages, and domains", "الفروع واللغات والنطاقات"), body: text("Manage more than one business, show English and Arabic, and connect a custom domain when the plan includes it.", "أدر أكثر من نشاط، واعرض العربية والإنجليزية، واربط نطاقًا خاصًا عندما تشمله الخطة.") },
      ],
    },
    platform: {
      enabled: true,
      eyebrow: text("The platform", "المنصة"),
      title: text("One system for guests, staff, and owners.", "نظام واحد للزبائن والموظفين وأصحاب العمل."),
      description: text("Each part of the restaurant stays connected. Guests use the menu. Staff run service. Owners see the full picture.", "كل جزء من المطعم يبقى متصلًا. الزبون يستخدم القائمة. الموظف يدير الخدمة. وصاحب العمل يرى الصورة كاملة."),
      groups: [
        {
          id: ids.guest,
          enabled: true,
          title: text("Guest experience", "تجربة الزبون"),
          body: text("The public menu is the front door: browse, order, reserve, and come back.", "القائمة العامة هي الباب الأول: تصفح، اطلب، احجز، وعد مرة أخرى."),
          items: [
            { id: ids.guestMenu, enabled: true, title: text("Branded digital menu", "قائمة رقمية بهوية المطعم"), body: text("Five menu styles, theme colors, photos, categories, and featured items.", "خمسة أنماط للقائمة، وألوان، وصور، وتصنيفات، وأصناف مميزة.") },
            { id: ids.guestQr, enabled: true, title: text("QR code and share link", "رمز QR ورابط المشاركة"), body: text("Print a QR code or send a link. Guests open the menu without an app.", "اطبع رمز QR أو أرسل رابطًا. يفتح الزبائن القائمة بلا تطبيق.") },
            { id: ids.guestLang, enabled: true, title: text("English and Arabic", "العربية والإنجليزية"), body: text("Show the menu in both languages, or keep the business default language.", "اعرض القائمة باللغتين، أو أبقِ لغة العمل الافتراضية.") },
            { id: ids.guestOrder, enabled: true, title: text("Online ordering", "الطلب أونلاين"), body: text("Pickup and delivery orders land in the dashboard with the guest details.", "تصل طلبات الاستلام والتوصيل إلى اللوحة مع بيانات الزبون.") },
            { id: ids.guestAds, enabled: true, title: text("Menu ads", "إعلانات القائمة"), body: text("Banner ads and intro ads appear on the public menu.", "تظهر إعلانات البنر والإعلانات الافتتاحية على القائمة العامة.") },
            { id: ids.guestReviews, enabled: true, title: text("Order reviews", "تقييم الطلبات"), body: text("Guests can rate a completed order.", "يستطيع الزبون تقييم طلب مكتمل.") },
          ],
        },
        {
          id: ids.service,
          enabled: true,
          title: text("Service floor", "صالة الخدمة"),
          body: text("Counter, tables, and reservations stay in the same workspace as online orders.", "الكاشير والطاولات والحجوزات تبقى في مساحة العمل نفسها مع طلبات الموقع."),
          items: [
            { id: ids.servicePos, enabled: true, title: text("Point of sale", "نقطة البيع"), body: text("Staff build a ticket, take payment notes, and send the order through.", "يبني الموظف التذكرة ويسجّل الطلب ويكمل البيع.") },
            { id: ids.serviceOrders, enabled: true, title: text("Order board", "لوحة الطلبات"), body: text("Online and POS orders appear together for the kitchen and the counter.", "تظهر طلبات الموقع ونقطة البيع معًا للمطبخ والكاشير.") },
            { id: ids.serviceTables, enabled: true, title: text("Floor plan", "مخطط الطاولات"), body: text("Save tables, follow occupancy, and keep the floor organized.", "احفظ الطاولات، وتابع الإشغال، وأبقِ الصالة مرتبة.") },
            { id: ids.serviceReserve, enabled: true, title: text("Reservations", "الحجوزات"), body: text("Guests request a table from the menu. Staff confirm and seat them.", "يطلب الزبون طاولة من القائمة. يؤكد الموظف الحجز ويجلسه.") },
          ],
        },
        {
          id: ids.growthGroup,
          enabled: true,
          title: text("Growth", "النمو"),
          body: text("Offers, returning guests, and a clear view of what the menu is doing.", "عروض، وزبائن عائدون، وصورة واضحة لما تحققه القائمة."),
          items: [
            { id: ids.growthCoupons, enabled: true, title: text("Coupons", "الكوبونات"), body: text("Create codes and apply them to online or counter orders.", "أنشئ رموزًا وطبّقها على طلبات الموقع أو الكاشير.") },
            { id: ids.growthLoyalty, enabled: true, title: text("Loyalty", "الولاء"), body: text("Guests earn points and spend them on later orders.", "يكسب الزبائن نقاطًا ويصرفونها في طلبات لاحقة.") },
            { id: ids.growthAnalytics, enabled: true, title: text("Analytics", "التحليلات"), body: text("Track menu opens, orders, and sales for the plan window.", "تابع فتح القائمة والطلبات والمبيعات ضمن مدة الخطة.") },
            { id: ids.growthDomain, enabled: true, title: text("Custom domain", "نطاق خاص"), body: text("Connect the restaurant domain when the plan includes it.", "اربط نطاق المطعم عندما تشمله الخطة.") },
          ],
        },
        {
          id: ids.operations,
          enabled: true,
          title: text("Operations", "التشغيل"),
          body: text("People, costs, tax, and profit stay next to the daily sales.", "الأشخاص والتكاليف والضريبة والأرباح تبقى بجانب مبيعات اليوم."),
          items: [
            { id: ids.opsTeam, enabled: true, title: text("Team roles", "أدوار الفريق"), body: text("Give each staff member only the pages they need.", "امنح كل موظف الصفحات التي يحتاجها فقط.") },
            { id: ids.opsHr, enabled: true, title: text("Staff and payroll", "الموظفون والرواتب"), body: text("Keep employee records and run payroll.", "احفظ سجلات الموظفين وشغّل الرواتب.") },
            { id: ids.opsExpenses, enabled: true, title: text("Expenses and invoices", "المصروفات والفواتير"), body: text("Record fixed costs and expense invoices.", "سجّل التكاليف الثابتة وفواتير المصروف.") },
            { id: ids.opsProfit, enabled: true, title: text("Profit report", "تقرير الأرباح"), body: text("See sales against costs in one report.", "شاهد المبيعات مقابل التكاليف في تقرير واحد.") },
            { id: ids.opsTax, enabled: true, title: text("Tax", "الضريبة"), body: text("Add tax on orders when the business needs it.", "أضف الضريبة على الطلبات عندما يحتاجها العمل.") },
            { id: ids.opsLocations, enabled: true, title: text("Multiple businesses", "عدة أنشطة"), body: text("One account can run more than one restaurant, up to the plan limit.", "حساب واحد يدير أكثر من مطعم، حتى حد الخطة.") },
          ],
        },
      ],
    },
    how: {
      enabled: true,
      eyebrow: text("How it works", "كيف يعمل"),
      title: text("Open the restaurant system in a few steps.", "افتح نظام المطعم خلال خطوات قليلة."),
      items: [
        { id: ids.step1, enabled: true, title: text("Create your account", "أنشئ حسابك"), body: text("Sign up and add the restaurant name, languages, and contact details.", "سجّل وأضف اسم المطعم واللغات وبيانات التواصل.") },
        { id: ids.step2, enabled: true, title: text("Build the menu", "ابنِ القائمة"), body: text("Add categories, items, photos, prices, and the menu style.", "أضف التصنيفات والأصناف والصور والأسعار ونمط القائمة.") },
        { id: ids.step3, enabled: true, title: text("Turn on service", "شغّل الخدمة"), body: text("Enable ordering, point of sale, tables, and reservations as the plan allows.", "فعّل الطلب ونقطة البيع والطاولات والحجوزات حسب ما تسمح به الخطة.") },
        { id: ids.step4, enabled: true, title: text("Invite the team and share", "ادعُ الفريق وشارك"), body: text("Give staff their roles, then share the QR code or menu link with guests.", "امنح الموظفين أدوارهم، ثم شارك رمز QR أو رابط القائمة مع الزبائن.") },
      ],
    },
    examples: {
      enabled: true,
      eyebrow: text("Beautiful menus", "قوائم جميلة"),
      title: text("Make your menu look amazing.", "اجعل قائمتك تبدو مميزة."),
      description: text("Upload a picture of each menu you want to show.", "ارفع صورة لكل قائمة تريد عرضها."),
      items: [
        { id: ids.modern, enabled: true, imagePath: "", imageAlt: text("Modern menu", "قائمة حديثة"), title: text("Modern", "حديث"), body: text("A bright layout for everyday menus.", "تخطيط فاتح للقوائم اليومية.") },
        { id: ids.minimal, enabled: true, imagePath: "", imageAlt: text("Minimal menu", "قائمة بسيطة"), title: text("Minimal", "بسيط"), body: text("A calm layout with room for photos.", "تخطيط هادئ يترك مساحة للصور.") },
        { id: ids.dark, enabled: true, imagePath: "", imageAlt: text("Dark menu", "قائمة داكنة"), title: text("Dark", "داكن"), body: text("A dark layout for evening service.", "تخطيط داكن مناسب للخدمة المسائية.") },
      ],
    },
    pricing: {
      enabled: true,
      eyebrow: text("Simple pricing", "أسعار واضحة"),
      title: text("Plans for every stage.", "خطط لكل مرحلة."),
      description: text("Prices, limits, and billing periods come from the live plans. Start free and upgrade when you need higher limits.", "الأسعار والحدود وفترة الفوترة تأتي من الخطط الفعلية. ابدأ بالمجان ورقِّ عندما تحتاج حدودًا أعلى."),
      cards: [
        { code: "free", visible: true, badge: text("", ""), blurb: text("", ""), features: [], cta: text("Get started", "ابدأ الآن") },
        { code: "starter", visible: true, badge: text("", ""), blurb: text("", ""), features: [], cta: text("Choose plan", "اختر الخطة") },
        { code: "pro", visible: true, badge: text("Most popular", "الأكثر طلبًا"), blurb: text("", ""), features: [], cta: text("Choose plan", "اختر الخطة") },
      ],
    },
    testimonials: {
      enabled: false,
      title: text("What businesses say", "ماذا تقول الأعمال"),
      items: [],
    },
    faq: {
      enabled: true,
      title: text("Frequently asked questions.", "الأسئلة الشائعة."),
      items: [
        { id: ids.faq1, enabled: true, question: text("Do customers need an app to view my menu?", "هل يحتاج الزبائن إلى تطبيق لمشاهدة قائمتي؟"), answer: text("No. Customers open the menu in their browser from a link or QR code.", "لا. يفتح الزبائن القائمة في المتصفح عبر رابط أو رمز QR.") },
        { id: ids.faq2, enabled: true, question: text("Can I customize the design?", "هل يمكنني تخصيص التصميم؟"), answer: text("Yes. Choose a menu theme and adjust colors and layout from your dashboard.", "نعم. اختر ثيم القائمة وعدّل الألوان والتخطيط من لوحة التحكم.") },
        { id: ids.faq3, enabled: true, question: text("Is there a free plan?", "هل توجد خطة مجانية؟"), answer: text("Yes. The Free plan is available without a payment. Paid plans stay optional.", "نعم. الخطة المجانية متاحة دون دفعة. الخطط المدفوعة اختيارية.") },
        { id: ids.faq4, enabled: true, question: text("Can I use my own domain?", "هل يمكنني استخدام نطاقي؟"), answer: text("Custom domains are available on plans that include that feature.", "النطاق الخاص متاح في الخطط التي تتضمن هذه الميزة.") },
        { id: ids.faq5, enabled: true, question: text("Can I manage multiple locations?", "هل يمكنني إدارة عدة فروع؟"), answer: text("Yes, up to the location limit on your current plan.", "نعم، حتى حد الفروع في خطتك الحالية.") },
        { id: ids.faq6, enabled: true, question: text("Can I change my plan later?", "هل يمكنني تغيير الخطة لاحقًا؟"), answer: text("Yes. You can choose another plan from billing. A paid plan starts after payment is confirmed.", "نعم. يمكنك اختيار خطة أخرى من الفوترة. تبدأ الخطة المدفوعة بعد تأكيد الدفع.") },
        { id: ids.faq7, enabled: true, question: text("Does Menor include a point of sale?", "هل يتضمن مينور نقطة بيع؟"), answer: text("Yes. Staff can take counter orders from the point of sale when the plan includes it.", "نعم. يستطيع الموظف أخذ طلبات الكاشير من نقطة البيع عندما تتضمنها الخطة.") },
        { id: ids.faq8, enabled: true, question: text("Can guests reserve a table?", "هل يستطيع الزبائن حجز طاولة؟"), answer: text("Yes. Guests can send a reservation request from the menu, and staff manage tables from the dashboard.", "نعم. يستطيع الزبون إرسال طلب حجز من القائمة، ويدير الموظف الطاولات من اللوحة.") },
        { id: ids.faq9, enabled: true, question: text("Can I add staff with different permissions?", "هل يمكنني إضافة موظفين بصلاحيات مختلفة؟"), answer: text("Yes. Team roles control which pages each staff member can open.", "نعم. أدوار الفريق تحدد الصفحات التي يفتحها كل موظف.") },
        { id: ids.faq10, enabled: true, question: text("Can I see expenses and profit?", "هل يمكنني رؤية المصروفات والأرباح؟"), answer: text("Yes. Record expenses and invoices, then open the profit report for the business.", "نعم. سجّل المصروفات والفواتير، ثم افتح تقرير الأرباح للعمل.") },
      ],
    },
    cta: {
      enabled: true,
      title: text("Open your restaurant system today.", "افتح نظام مطعمك اليوم."),
      description: text("Start with the free plan, publish the menu, and add ordering, service, and reports as you grow.", "ابدأ بالخطة المجانية، وانشر القائمة، ثم أضف الطلب والخدمة والتقارير مع نمو العمل."),
      label: text("Create account", "إنشاء حساب"),
    },
    footer: {
      enabled: true,
      description: text("A complete restaurant system for menus, orders, service, staff, and profit.", "نظام مطاعم متكامل للقوائم والطلبات والخدمة والموظفين والأرباح."),
      links: [
        { id: ids.linkFeatures, enabled: true, label: text("Features", "المزايا"), kind: "section" as const, href: "#features" },
        { id: ids.linkPlatform, enabled: true, label: text("Platform", "المنصة"), kind: "section" as const, href: "#platform" },
        { id: ids.linkPricing, enabled: true, label: text("Pricing", "الأسعار"), kind: "section" as const, href: "#pricing" },
        { id: ids.linkHow, enabled: true, label: text("How it works", "كيف يعمل"), kind: "section" as const, href: "#how-it-works" },
        { id: ids.linkFaq, enabled: true, label: text("FAQ", "الأسئلة"), kind: "section" as const, href: "#faq" },
        { id: ids.linkPrivacy, enabled: false, label: text("Privacy Policy", "سياسة الخصوصية"), kind: "section" as const, href: "" },
        { id: ids.linkTerms, enabled: false, label: text("Terms of Service", "شروط الخدمة"), kind: "section" as const, href: "" },
        { id: ids.linkSupport, enabled: false, label: text("Support", "الدعم"), kind: "section" as const, href: "" },
      ],
    },
    site: {
      name: text("", ""),
      logoPath: "",
      iconPath: "",
      brandColor: "#ff5a24",
      loaderPath: "",
    },
    contact: {
      email: "",
      phone: "",
      address: text("", ""),
      supportUrl: "",
      socials: socialNetworks.map((network) => ({ network, enabled: false, url: "" })),
    },
    seo: {
      title: text("Menor · Restaurant system", "مينور · نظام المطاعم"),
      description: text("Run digital menus, orders, point of sale, reservations, staff, and profit from one restaurant platform.", "أدِر القوائم الرقمية والطلبات ونقطة البيع والحجوزات والموظفين والأرباح من منصة مطاعم واحدة."),
      ogTitle: text("Menor · Restaurant system", "مينور · نظام المطاعم"),
      ogDescription: text("A complete restaurant platform for menus, service, staff, and profit.", "منصة مطاعم متكاملة للقوائم والخدمة والموظفين والأرباح."),
      imagePath: "",
      imageAlt: text("Menor digital menu", "قائمة مينور الرقمية"),
      index: true,
    },
  });
}

function localizedValue(value: unknown): { en: string; ar: string } | null {
  if (!value || typeof value !== "object") {
    return null;
  }
  const record = value as { en?: unknown; ar?: unknown };
  return {
    en: typeof record.en === "string" ? record.en : "",
    ar: typeof record.ar === "string" ? record.ar : "",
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

export function readHomepage(value: unknown): { content: HomepageContent; valid: boolean } {
  const parsed = homepageSchema.safeParse(upgradeHomepageDocument(value));
  if (!parsed.success) {
    return { content: defaultHomepageContent(), valid: false };
  }
  return { content: parsed.data, valid: true };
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
    return content.testimonials.enabled && content.testimonials.items.some((item) => item.enabled && item.quote.en.trim().length + item.quote.ar.trim().length > 0);
  }
  if (id === "faq") {
    return content.faq.enabled && content.faq.items.some((item) => item.enabled);
  }
  return content.cta.enabled;
}

export function localizedText(value: LocalizedText, locale: Locale): string {
  const chosen = value[locale].trim();
  if (chosen) {
    return chosen;
  }
  return value[locale === "en" ? "ar" : "en"].trim();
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
