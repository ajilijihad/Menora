import assert from "node:assert/strict";
import test from "node:test";

import { planLimitsFromRow } from "../billing/plan-catalog";
import {
  defaultHomepageContent,
  isSafePublicHref,
  mergePlanCards,
  readHomepage,
  type PublicPlan,
} from "./schema";

const plan = (code: string, amountCents: number): PublicPlan => ({
  id: "00000000-0000-4000-8000-000000000010",
  ...planLimitsFromRow({
    code,
    name: code,
    description: null,
    amount_cents: amountCents,
    currency: "USD",
    is_active: true,
    max_businesses: 1,
    max_products: 25,
    max_categories: 10,
    max_themes: 1,
    analytics_retention_days: 7,
    custom_domains: false,
  }),
});

test("homepage content", async (t) => {
  await t.test("accepts the default document and rejects script links", () => {
    const content = defaultHomepageContent();
    assert.equal(content.testimonials.items.length, 0);
    assert.equal(content.testimonials.enabled, false);
    assert.equal(readHomepage(content).valid, true);
    assert.equal(content.platform.groups.length, 4);
    const legacyMenuSite = structuredClone(content) as Record<string, unknown>;
    delete legacyMenuSite.platform;
    legacyMenuSite.order = ["hero", "features", "how", "examples", "pricing", "testimonials", "faq", "cta"];
    (legacyMenuSite.nav as { platform?: unknown }).platform = undefined;
    (legacyMenuSite.hero as { title: { en: string; ar: string } }).title = { en: "Digital menus for every location.", ar: "قوائم رقمية لكل فرع." };
    (legacyMenuSite.features as { items: Array<{ title: { en: string; ar: string } }> }).items = [
      { title: { en: "Instant access", ar: "وصول فوري" } },
    ] as never;
    const upgraded = readHomepage(legacyMenuSite);
    assert.equal(upgraded.valid, true);
    assert.equal(upgraded.content.order.includes("platform"), true);
    assert.equal(upgraded.content.hero.title.en, "Run the menu, the floor, and the business from one place.");
    assert.equal(upgraded.content.features.items.length, 8);
    assert.equal(upgraded.content.platform.groups[0]?.title.en, "Guest experience");
    assert.equal(readHomepage({ ...content, hero: { ...content.hero, secondaryHref: "javascript:alert(1)" } }).valid, false);
    assert.equal(isSafePublicHref("#pricing"), true);
    assert.equal(isSafePublicHref("https://menor.example/pricing"), true);
    assert.equal(isSafePublicHref("//evil.example"), false);
    const legacy = structuredClone(content);
    legacy.examples.items[0] = { id: content.examples.items[0]?.id ?? "", enabled: true, theme: "clean-light", title: content.examples.items[0]?.title ?? { en: "", ar: "" }, body: content.examples.items[0]?.body ?? { en: "", ar: "" } } as unknown as (typeof legacy.examples.items)[number];
    const migrated = readHomepage(legacy);
    assert.equal(migrated.valid, true);
    assert.equal(migrated.content.examples.items[0]?.imagePath, "");
    const withoutSite = structuredClone(content) as Record<string, unknown>;
    delete withoutSite.site;
    const kept = readHomepage(withoutSite);
    assert.equal(kept.valid, true);
    assert.deepEqual(kept.content.site.name, { en: "", ar: "", fr: "" });
    assert.equal(kept.content.site.logoPath, "");
    assert.equal(kept.content.site.iconPath, "");
    assert.equal(kept.content.site.brandColor, "#ff5a24");
    assert.equal(kept.content.site.loaderPath, "");
    assert.equal(readHomepage({ ...content, site: { ...content.site, brandColor: "#2563EB" } }).content.site.brandColor, "#2563eb");
    assert.equal(readHomepage({ ...content, site: { ...content.site, brandColor: "orange" } }).content.site.brandColor, "#ff5a24");
    const loaderGif = "homepage/00000000-0000-4000-8000-000000000002.gif";
    const loaderSvg = "homepage/00000000-0000-4000-8000-000000000003.svg";
    assert.equal(readHomepage({ ...content, site: { ...content.site, loaderPath: loaderGif } }).content.site.loaderPath, loaderGif);
    assert.equal(readHomepage({ ...content, site: { ...content.site, loaderPath: loaderSvg } }).content.site.loaderPath, loaderSvg);
    assert.equal(readHomepage({ ...content, site: { ...content.site, loaderPath: "loader.gif" } }).content.site.loaderPath, "");
    assert.equal(readHomepage({ ...content, site: { ...content.site, loaderPath: "loader.svg" } }).content.site.loaderPath, "");
    assert.equal(readHomepage({ ...content, site: { ...content.site, loader: "ring" } }).content.site.loaderPath, "");
    const named = readHomepage({ ...content, site: { name: "  Grill  ", logoPath: "not-a-logo" } });
    assert.equal(named.valid, true);
    assert.equal(named.content.site.name.en, "Grill");
    assert.equal(named.content.site.name.ar, "");
    assert.equal(named.content.site.logoPath, "");
    const bilingual = readHomepage({ ...content, site: { name: { en: "Menor", ar: "مينور" }, logoPath: "" } });
    assert.equal(bilingual.valid, true);
    assert.equal(bilingual.content.site.name.ar, "مينور");
    const icon = "homepage/00000000-0000-4000-8000-000000000001.ico";
    const withIcon = readHomepage({ ...content, site: { ...content.site, iconPath: icon } });
    assert.equal(withIcon.content.site.iconPath, icon);
    assert.equal(readHomepage({ ...content, site: { ...content.site, iconPath: "favicon.ico" } }).content.site.iconPath, "");
    const legacyFooter = readHomepage({
      ...content,
      footer: {
        ...content.footer,
        links: [
          { id: content.footer.links[0]?.id ?? "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0101", enabled: true, label: { en: "How", ar: "" }, href: "#how" },
          { id: content.footer.links[1]?.id ?? "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0102", enabled: true, label: { en: "Site", ar: "" }, href: "https://menor.example", kind: "external" },
          { id: content.footer.links[2]?.id ?? "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0103", enabled: false, label: { en: "Later", ar: "" }, href: "", kind: "external" },
        ],
      },
    });
    assert.equal(legacyFooter.valid, true);
    assert.equal(legacyFooter.content.footer.links[0]?.href, "#how-it-works");
    assert.equal(legacyFooter.content.footer.links[0]?.kind, "section");
    assert.equal(legacyFooter.content.footer.links[1]?.kind, "external");
    const invalidExternal = readHomepage({
      ...content,
      footer: {
        ...content.footer,
        links: [{ id: content.footer.links[0]?.id ?? "6f1c0a2e-1b4a-4c1a-9a11-0a0b0c0d0101", enabled: true, label: { en: "Bad", ar: "" }, href: "", kind: "external" }],
      },
    });
    assert.equal(invalidExternal.valid, false);
  });

  await t.test("keeps live plan prices outside the homepage document and shows new plans", () => {
    const content = defaultHomepageContent();
    assert.equal("amountCents" in content.pricing, false);
    const merged = mergePlanCards(content, [plan("free", 0), plan("business", 5900)]);
    assert.deepEqual(
      merged.pricing.cards.map((card) => card.code),
      ["free", "business"],
    );
    assert.equal(merged.pricing.cards[0]?.badge.en, "");
    assert.equal(merged.pricing.cards.at(-1)?.visible, true);
  });
});
