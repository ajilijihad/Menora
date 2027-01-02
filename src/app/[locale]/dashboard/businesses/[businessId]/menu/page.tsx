import type { Metadata } from "next";
import { Box, Check, Eye, Folder, FolderTree, ImageIcon, Pencil, Plus, Search } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";

import { Notice } from "@/components/auth/notice";
import { UpgradePrompt } from "@/components/billing/upgrade-prompt";
import { CopyValue } from "@/components/dashboard/domain-controls";
import { CategoryForm } from "@/components/menu/category-form";
import { CategoryGlyph } from "@/components/menu/category-glyph";
import { CategorySorter } from "@/components/menu/category-sorter";
import { MenuEditorDialog } from "@/components/menu/menu-editor-dialog";
import { ProductForm } from "@/components/menu/product-form";
import { MenuTabs } from "@/components/menu/menu-tabs";
import { MenuFilters } from "@/components/menu/menu-filters";
import { Select } from "@/components/ui/select";
import { RowActions } from "@/components/menu/row-actions";
import { ThemePreview } from "@/components/menu/theme-preview";
import { LoadingState } from "@/components/states/loading-state";
import { canEditBusiness, canEditMenu } from "@/lib/businesses/access";
import { EnvConfigError } from "@/lib/env/error";
import { getPublicEnv } from "@/lib/env/public";
import { canonicalMenuUrl } from "@/lib/menus/public-url";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { formatMoney } from "@/lib/i18n/format";
import { isLocale, type Locale } from "@/lib/i18n/locales";
import { menuPhotoUrl } from "@/lib/menus/image-url";
import { currencyExponent, formatMinor, saleMinorUnits } from "@/lib/menus/money";
import {
  messageFromMenuQuery,
  parseMenuFilter,
  parsePage,
  searchTerm,
  menuFilters,
} from "@/lib/menus/schema";
import type { MenuCopy } from "@/lib/i18n/menu-copy";
import { withinLimit } from "@/lib/billing/entitlements";
import { loadBusinessEntitlement } from "@/modules/billing/plan-guard";
import { businessCategoryLimit, businessProductLimit } from "@/modules/billing/queries";
import { resolveMenuTheme } from "@/lib/menus/public-menu";
import { preload } from "@/modules/businesses/preload";
import { getMyBusiness } from "@/modules/businesses/queries";
import { businessCurrency, getCategory, getProduct, listCategories, listProducts, menuStats, menuThemeSetting, type MenuCategoryRecord, type MenuProductRecord } from "@/modules/menus/queries";

type MenuPageProps = {
  params: Promise<{ locale: string; businessId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const cardClassName = "rounded-3xl border border-line bg-surface p-4 shadow-[var(--shadow-card)] sm:p-5";
const primaryClassName = "inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-brand px-4 text-sm font-semibold text-white hover:bg-brand-hover";
const secondaryClassName = "inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-brand/40 px-4 text-sm font-semibold text-brand";
const editClassName = "inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-brand/40 bg-surface px-3 text-sm font-medium text-brand hover:bg-orange-500/10";

export async function generateMetadata({ params }: MenuPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) {
    return {};
  }
  return { title: getDictionary(locale).menu.title, robots: { index: false, follow: false } };
}

export default function MenuPage({ params, searchParams }: MenuPageProps) {
  return (
    <Suspense fallback={<LoadingState fill />}>
      <MenuContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function fill(template: string, count: number) {
  return template.replaceAll("{count}", String(count));
}

function errorNotice(notice: string) {
  return notice === "save_failed" || notice === "not_found" || notice.endsWith("invalid") || notice.includes("failed") || notice === "forbidden" || notice === "rate_limited" || notice === "unconfigured" || notice === "name_taken" || notice === "image_limit" || notice === "plan_limit" || notice === "category_plan_limit";
}

async function MenuContent({
  params,
  searchParams,
}: {
  params: MenuPageProps["params"];
  searchParams: MenuPageProps["searchParams"];
}) {
  const [{ locale, businessId }, query] = await Promise.all([params, searchParams]);
  if (!isLocale(locale)) {
    notFound();
  }

  const dictionary = getDictionary(locale);
  const copy = dictionary.menu;
  const notice = messageFromMenuQuery(query.notice);
  const term = searchTerm(first(query.q));
  const filter = parseMenuFilter(first(query.filter));
  const page = parsePage(first(query.page));
  const categoryId = first(query.category) ?? "";
  const categoryTerm = searchTerm(first(query.cq));
  const categorySort = first(query.csort) === "name" ? "name" : "order";
  const tab = first(query.tab) === "products" ? "products" : "categories";
  const editCategoryId = first(query.editCategory);
  const editProductId = first(query.editProduct);
  const loading = preload(businessId, async (id) => {
    const categoriesPromise = listCategories(id);
    // Only a category filter has to be checked against the list before the products are read.
    const productsPromise = (async () => {
      const known = categoryId ? (await categoriesPromise).some((category) => category.id === categoryId) : false;
      return listProducts(id, { term, filter, categoryId: known ? categoryId : null, page });
    })();
    return Promise.all([
      categoriesPromise,
      businessCurrency(id),
      menuThemeSetting(id),
      menuStats(id),
      productsPromise,
      editCategoryId ? getCategory(id, editCategoryId) : null,
      editProductId ? getProduct(id, editProductId) : null,
    ]);
  });
  // Plan limits are only for owners and managers; the database refuses them to anyone else.
  const limitsLoading = preload(businessId, (id) => Promise.all([businessProductLimit(id), businessCategoryLimit(id)]));
  const entitlementLoading = preload(businessId, (id) => loadBusinessEntitlement(id));

  const business = await getMyBusiness(businessId);
  if (!business || !canEditMenu(business.role)) {
    notFound();
  }

  const canManageLimits = canEditBusiness(business.role);
  const [[categories, currency, themeSetting, stats, listed, editingCategory, editingProduct], limits, entitlement] =
    await Promise.all([
      loading,
      canManageLimits ? limitsLoading : Promise.resolve([null, null] as const),
      entitlementLoading,
    ]);
  const [productLimit, categoryLimit] = limits;
  const theme = resolveMenuTheme(themeSetting, business.businessType);
  const selectedCategory = categories.some((category) => category.id === categoryId) ? categoryId : null;
  const productAllowed = productLimit === null ? true : withinLimit(stats.products, productLimit);
  const categoryAllowed = categoryLimit === null ? true : withinLimit(categories.length, categoryLimit);
  const { products, total, pageSize } = listed;
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const base = `/${locale}/dashboard/businesses/${business.id}/menu`;
  const publicPath = `/menu/${business.slug}`;
  let publicUrl = publicPath;
  try {
    publicUrl = canonicalMenuUrl(business.slug, getPublicEnv().NEXT_PUBLIC_APP_URL, process.env.NODE_ENV ?? "development") ?? publicPath;
  } catch (error) {
    if (!(error instanceof EnvConfigError)) {
      throw error;
    }
  }
  const publishedMenu = business.isPublished && business.status === "active";
  const qrAllowed = entitlement.featureQr;
  const productLimitReached = !productAllowed;
  const categoryLimitReached = !categoryAllowed;
  const planLimitReached = productLimitReached || categoryLimitReached;
  const numbers = new Intl.NumberFormat(locale);
  const filtered = Boolean(term || filter !== "all" || selectedCategory);
  const shownCategories = categories
    .filter((category) => {
      if (!categoryTerm) {
        return true;
      }
      return `${category.name} ${category.nameAr ?? ""} ${category.nameFr ?? ""}`.toLocaleLowerCase().includes(categoryTerm.toLocaleLowerCase());
    })
    .sort((left, right) => (
      categorySort === "name"
        ? displayCategory(left.name, left.nameAr, left.nameFr, locale).localeCompare(displayCategory(right.name, right.nameAr, right.nameFr, locale), locale)
        : left.sortOrder - right.sortOrder
    ));
  const canReorder = categorySort === "order" && !categoryTerm;
  const unpublished = Math.max(0, stats.products - stats.published);
  const add = first(query.add);
  const exponent = currencyExponent(currency) ?? 2;

  function pageHref(nextPage: number, nextTab = tab) {
    const params = new URLSearchParams();
    if (term) params.set("q", term);
    if (filter !== "all") params.set("filter", filter);
    if (selectedCategory) params.set("category", selectedCategory);
    if (categoryTerm) params.set("cq", categoryTerm);
    if (categorySort === "name") params.set("csort", "name");
    if (nextTab === "products") params.set("tab", "products");
    if (nextPage > 1) params.set("page", String(nextPage));
    const search = params.toString();
    return search ? `${base}?${search}` : base;
  }

  const emptyCopy = !filtered
    ? { title: copy.emptyProductsTitle, body: copy.emptyProductsDescription }
    : term
      ? { title: copy.noMatches, body: copy.noMatches }
      : selectedCategory
        ? { title: copy.noCategoryMatches, body: copy.noCategoryMatches }
        : { title: copy.noStatusMatches, body: copy.noStatusMatches };

  return (
    <main className="flex flex-col gap-5">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">{copy.title}</h1>
        <p className="mt-1 text-sm text-muted">{copy.description}</p>
      </header>
      {planLimitReached ? (
        <UpgradePrompt
          title={dictionary.billing.upgradeTitle}
          description={
            productLimitReached && categoryLimitReached
              ? dictionary.billing.upgradeDescription
              : productLimitReached
                ? copy.messages.plan_limit
                : copy.messages.category_plan_limit
          }
          href={`/${locale}/dashboard/billing`}
          action={dictionary.billing.upgradeAction}
        />
      ) : null}
      {notice ? <Notice tone={errorNotice(notice) ? "error" : "success"}>{copy.messages[notice]}</Notice> : null}
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat icon={<Folder className="size-5" />} tint="bg-orange-500/10 text-brand" label={copy.statCategories} value={numbers.format(categories.length)} />
        <Stat icon={<Box className="size-5" />} tint="bg-violet-500/10 text-violet-600 dark:text-violet-300" label={copy.statProducts} value={numbers.format(stats.products)} />
        <Stat icon={<Check className="size-5" />} tint="bg-emerald-500/10 text-emerald-600 dark:text-emerald-300" label={copy.statPublished} value={numbers.format(stats.published)} />
        <Stat icon={<Eye className="size-5" />} tint="bg-sky-500/10 text-sky-600 dark:text-sky-300" label={copy.statUnpublished} value={numbers.format(unpublished)} />
      </section>
      <section className={`${cardClassName} flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between`}>
        <div className="flex min-w-0 items-center gap-3">
          <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-line">
            <div className="w-28 origin-top scale-[0.58]"><ThemePreview theme={theme} /></div>
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold">{copy.publicMenu}</p>
            <p dir="ltr" className="truncate text-sm text-muted">{publicPath}</p>
            <p className="mt-1 text-xs text-muted">{copy.themeLabel}: {dictionary.appearance.themes[theme]}</p>
          </div>
          <CopyValue value={publicUrl} label={copy.copyUrl} copiedLabel={copy.copied} />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {publishedMenu ? null : <p className="text-sm text-muted">{copy.publicHidden}</p>}
          <Link href={`${base}/appearance`} className={primaryClassName}>{copy.customizeAppearance}</Link>
          {qrAllowed ? <Link href={`${base}/qr`} className={secondaryClassName}>{dictionary.qr.title}</Link> : null}
        </div>
      </section>
      <MenuTabs
        active={tab}
        categoriesLabel={copy.categoriesTitle}
        productsLabel={copy.productsTitle}
        categoriesHref={pageHref(page, "categories")}
        productsHref={pageHref(page, "products")}
      />
      {tab === "categories" ? <section id="menu-categories" className={cardClassName}>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-lg font-semibold">{copy.categoriesTitle}</h2>
            <p className="text-sm text-muted">{copy.categoriesSubtitle}</p>
          </div>
          <MenuFilters action={base} className="flex flex-col gap-2 sm:flex-row sm:items-center">
            {term ? <input type="hidden" name="q" value={term} /> : null}
            {filter !== "all" ? <input type="hidden" name="filter" value={filter} /> : null}
            {selectedCategory ? <input type="hidden" name="category" value={selectedCategory} /> : null}
            <label className="relative min-w-0 sm:w-56">
              <span className="sr-only">{copy.searchCategories}</span>
              <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
              <input name="cq" defaultValue={categoryTerm} placeholder={copy.searchCategories} className="h-10 w-full rounded-xl border border-line bg-surface ps-10 pe-3 text-sm" />
            </label>
            <label className="relative">
              <span className="sr-only">{copy.sort}</span>
              <Select
                name="csort"
                ariaLabel={copy.sort}
                defaultValue={categorySort}
                submitOnChange
                options={[{ value: "order", label: copy.sortManual }, { value: "name", label: copy.sortName }]}
                className="h-10 rounded-xl border border-line bg-surface px-3 text-sm"
              />
            </label>
              {categoryLimitReached ? null : <Link href={`${base}?add=category`} className={primaryClassName}><Plus className="size-4" />{copy.addCategory}</Link>}
            <button type="submit" className="sr-only">{copy.search}</button>
          </MenuFilters>
        </div>
        {categories.length === 0 ? (
          <div className="mt-6 flex flex-col items-center px-4 py-8 text-center">
            <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-orange-500/10 text-brand"><FolderTree className="size-7" /></span>
            <h3 className="mt-3 font-semibold">{copy.emptyCategoriesTitle}</h3>
            <p className="mt-1 max-w-sm text-sm text-muted">{copy.emptyCategoriesDescription}</p>
            {!categoryLimitReached ? <Link href={`${base}?add=category`} className={`${primaryClassName} mt-4`}>{copy.addCategory}</Link> : null}
          </div>
        ) : shownCategories.length === 0 ? (
          <p className="mt-6 text-sm text-muted">{copy.noMatches}</p>
        ) : (
          <CategorySorter locale={locale} businessId={business.id} ids={shownCategories.map((category) => category.id)} enabled={canReorder} label={copy.moveUp}>
            {shownCategories.map((category) => {
              const count = stats.byCategory.get(category.id) ?? 0;
              const primary = displayCategory(category.name, category.nameAr, category.nameFr, locale);
              const cover = menuPhotoUrl(category.imagePath);
              return (
                <div key={category.id} className="flex min-w-0 flex-1 flex-wrap items-center gap-3">
                  {cover || category.icon ? (
                    <span className="inline-flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-surface-muted text-brand">
                      <CategoryGlyph icon={category.icon} imageUrl={cover} className="size-5" imageClassName="size-12 object-cover" />
                    </span>
                  ) : (
                    <span className="size-12 shrink-0" />
                  )}
                  <div className="min-w-32 flex-1">
                    <p dir="auto" className="break-words font-medium">{primary}</p>
                    <p className="text-sm text-muted">{count === 1 ? copy.oneProduct : fill(copy.manyProducts, count)}</p> 
                  </div>
                  <StatusBadge published={category.isPublished} copy={copy} />
                  <Link href={`${base}?editCategory=${category.id}`} className={editClassName}><Pencil className="size-3.5" />{copy.edit}</Link>
                  <RowActions locale={locale} copy={copy} businessId={business.id} recordId={category.id} kind="category" className="ms-auto" isPublished={category.isPublished} editHref={`${base}?editCategory=${category.id}`} />
                </div>
              );
            })}
          </CategorySorter>
        )}
      </section> : <section id="menu-products" className={cardClassName}>
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="min-w-0">
            <h2 className="text-lg font-semibold">{copy.productsTitle}</h2>
            <p className="text-sm text-muted">{copy.productsSubtitle}</p>
          </div>
          {categories.length > 0 ? (
            <MenuFilters action={base} className="flex flex-col gap-2 lg:flex-row lg:flex-wrap lg:items-center">
              {categoryTerm ? <input type="hidden" name="cq" value={categoryTerm} /> : null}
              {categorySort === "name" ? <input type="hidden" name="csort" value="name" /> : null}
              <input type="hidden" name="tab" value="products" />
              <label className="relative min-w-0 lg:w-48">
                <span className="sr-only">{copy.searchLabel}</span>
                <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
                <input name="q" defaultValue={term} placeholder={copy.searchLabel} className="h-10 w-full rounded-xl border border-line bg-surface ps-10 pe-3 text-sm" />
              </label>
              <Select
                name="category"
                ariaLabel={copy.categoryLabel}
                defaultValue={selectedCategory ?? ""}
                submitOnChange
                options={[{ value: "", label: copy.allCategories }, ...categories.map((category) => ({ value: category.id, label: displayCategory(category.name, category.nameAr, category.nameFr, locale) }))]}
                className="h-10 rounded-xl border border-line bg-surface px-3 text-sm"
              />
              <Select
                name="filter"
                ariaLabel={copy.filterLabel}
                defaultValue={filter}
                submitOnChange
                options={menuFilters.map((item) => ({ value: item, label: copy.filters[item] }))}
                className="h-10 rounded-xl border border-line bg-surface px-3 text-sm"
              />
              {productLimitReached ? null : <Link href={`${base}?tab=products&add=product`} className={primaryClassName}><Plus className="size-4" />{copy.addProduct}</Link>}
              <button type="submit" className="sr-only">{copy.search}</button>
            </MenuFilters>
          ) : null}
        </div>
        {products.length === 0 ? (
          <div className="mt-6 flex flex-col items-center px-4 py-8 text-center">
            <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-violet-500/10 text-violet-600 dark:text-violet-300"><Box className="size-7" /></span>
            <h3 className="mt-3 font-semibold">{emptyCopy.title}</h3>
            <p className="mt-1 max-w-sm text-sm text-muted">{emptyCopy.body}</p>
            {!filtered && categories.length > 0 && !productLimitReached ? <Link href={`${base}?tab=products&add=product`} className={`${primaryClassName} mt-4`}>{copy.addProduct}</Link> : null}
            {filtered ? <Link href={clearProductFilters(base, categoryTerm, categorySort)} className={`${secondaryClassName} mt-4`}>{copy.filters.all}</Link> : null}
          </div>
        ) : (
          <ProductList
            products={products}
            categories={categories}
            locale={locale}
            currency={currency}
            copy={copy}
            businessId={business.id}
            base={base}
          />
        )}
        {pages > 1 ? (
          <nav className="mt-4 flex items-center gap-4 text-sm">
            {page > 1 ? <Link href={pageHref(page - 1)}>{copy.previous}</Link> : <span className="text-muted">{copy.previous}</span>}
            <span>{page} / {pages}</span>
            {page < pages ? <Link href={pageHref(page + 1)}>{copy.next}</Link> : <span className="text-muted">{copy.next}</span>}
          </nav>
        ) : null}
      </section>}
      {add === "category" && !categoryLimitReached ? (
        <MenuEditorDialog title={copy.categoryTitle} closeLabel={copy.back}>
          <CategoryForm
            locale={locale}
            copy={copy}
            businessId={business.id}
            initial={{ name: "", nameAr: "", nameFr: "", description: "", descriptionAr: "", descriptionFr: "", isActive: true, isPublished: false, icon: null, imageUrl: null }}
          />
        </MenuEditorDialog>
      ) : null}
      {editingCategory ? (
        <MenuEditorDialog title={copy.categoryEditTitle} closeLabel={copy.back}>
          <CategoryForm
            key={`${editingCategory.id}:${editingCategory.icon ?? ""}:${editingCategory.imagePath ?? ""}`}
            locale={locale}
            copy={copy}
            businessId={business.id}
            categoryId={editingCategory.id}
            initial={{
              name: editingCategory.name,
              nameAr: editingCategory.nameAr ?? "",
              nameFr: editingCategory.nameFr ?? "",
              description: editingCategory.description ?? "",
              descriptionAr: editingCategory.descriptionAr ?? "",
              descriptionFr: editingCategory.descriptionFr ?? "",
              isActive: editingCategory.isActive,
              isPublished: editingCategory.isPublished,
              icon: editingCategory.icon,
              imageUrl: menuPhotoUrl(editingCategory.imagePath),
            }}
          />
        </MenuEditorDialog>
      ) : null}
      {add === "product" && !productLimitReached ? (
        <MenuEditorDialog title={copy.productTitle} closeLabel={copy.back}>
          {categories.length === 0 ? (
            <div>
              <p className="text-sm text-muted">{copy.emptyCategoriesDescription}</p>
              <Link href={`${base}?add=category`} className={`${primaryClassName} mt-4`}>{copy.addCategory}</Link>
            </div>
          ) : (
            <ProductForm
              locale={locale}
              copy={copy}
              businessId={business.id}
              currency={currency}
              categories={categories.map((category) => ({ id: category.id, name: category.name }))}
              initial={{
                categoryId: categories[0]?.id ?? "",
                name: "",
                nameAr: "",
                nameFr: "",
                description: "",
                descriptionAr: "",
                descriptionFr: "",
                price: "",
                discount: "",
                isActive: true,
                isPublished: false,
                isFeatured: false,
                freeDelivery: false,
                priceIncludesTva: false,
                pointsEarn: "0",
                outOfStock: false,
                labels: [],
              }}
              variants={[]}
              addons={[]}
              images={[]}
            />
          )}
        </MenuEditorDialog>
      ) : null}
      {editingProduct ? (
        <MenuEditorDialog title={copy.productEditTitle} closeLabel={copy.back}>
          <ProductForm
            locale={locale}
            copy={copy}
            businessId={business.id}
            currency={currency}
            productId={editingProduct.id}
            categories={categories.map((category) => ({ id: category.id, name: category.name }))}
            initial={{
              categoryId: editingProduct.categoryId,
              name: editingProduct.name,
              nameAr: editingProduct.nameAr ?? "",
              nameFr: editingProduct.nameFr ?? "",
              description: editingProduct.description ?? "",
              descriptionAr: editingProduct.descriptionAr ?? "",
              descriptionFr: editingProduct.descriptionFr ?? "",
              price: formatMinor(editingProduct.priceCents, exponent),
              discount: editingProduct.discountPercent === null ? "" : String(editingProduct.discountPercent),
              isActive: editingProduct.isActive,
              isPublished: editingProduct.isPublished,
              isFeatured: editingProduct.isFeatured,
              freeDelivery: editingProduct.freeDelivery,
              priceIncludesTva: editingProduct.priceIncludesTva,
              pointsEarn: String(editingProduct.pointsEarn),
              outOfStock: editingProduct.stockStatus === "out_of_stock",
              labels: editingProduct.dietaryLabels,
            }}
            variants={editingProduct.variants.map((variant) => ({
              key: variant.id,
              id: variant.id,
              name: variant.name,
              nameAr: variant.nameAr ?? "",
              nameFr: variant.nameFr ?? "",
              price: formatMinor(variant.priceCents, exponent),
              active: variant.isActive,
            }))}
            addons={editingProduct.addons.map((addon) => ({
              key: addon.id,
              id: addon.id,
              name: addon.name,
              nameAr: addon.nameAr ?? "",
              nameFr: addon.nameFr ?? "",
              price: formatMinor(addon.priceCents, exponent),
              active: addon.isActive,
            }))}
            images={editingProduct.images.flatMap((image) => {
              const url = menuPhotoUrl(image.path);
              return url ? [{ id: image.id, url, alt: editingProduct.name }] : [];
            })}
          />
        </MenuEditorDialog>
      ) : null}
    </main>
  );
}

function Stat({ icon, tint, label, value }: { icon: ReactNode; label: string; value: string; tint: string }) {
  return (
    <article className="flex items-center gap-3 rounded-3xl border border-line bg-surface px-4 py-3 shadow-[var(--shadow-card)]">
      <span className={`inline-flex size-11 items-center justify-center rounded-2xl ${tint}`}>{icon}</span>
      <span>
        <span className="block text-sm text-muted">{label}</span>
        <span className="block text-2xl font-semibold tabular-nums">{value}</span>
      </span>
    </article>
  );
}

function StatusBadge({ published, copy }: { published: boolean; copy: MenuCopy }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${published ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" : "bg-amber-500/15 text-amber-800 dark:text-amber-200"}`}>
      <span className={`size-1.5 rounded-full ${published ? "bg-emerald-500" : "bg-amber-500"}`} />
      {published ? copy.published : copy.draft}
    </span>
  );
}

function displayName(product: MenuProductRecord, locale: Locale) {
  if (locale === "ar" && product.nameAr) return product.nameAr;
  if (locale === "fr" && product.nameFr) return product.nameFr;
  return product.name;
}

function displayCategory(name: string, nameAr: string | null, nameFr: string | null, locale: Locale) {
  if (locale === "ar" && nameAr) return nameAr;
  if (locale === "fr" && nameFr) return nameFr;
  return name;
}

function categoryLabel(categories: MenuCategoryRecord[], categoryId: string, locale: Locale) {
  const category = categories.find((item) => item.id === categoryId);
  return category ? displayCategory(category.name, category.nameAr, category.nameFr, locale) : "";
}

function clearProductFilters(base: string, categoryTerm: string, categorySort: string) {
  const params = new URLSearchParams();
  if (categoryTerm) params.set("cq", categoryTerm);
  if (categorySort === "name") params.set("csort", "name");
  params.set("tab", "products");
  const search = params.toString();
  return `${base}?${search}`;
}

function PriceLine({ product, currency, locale }: { product: MenuProductRecord; currency: string; locale: Locale }) {
  const sale = saleMinorUnits(product.priceCents, product.discountPercent);
  return (
    <p className="text-sm font-semibold">
      {formatMoney(sale, currency, locale)}
      {product.discountPercent !== null && sale < product.priceCents ? (
        <>
          <span className="ms-2 font-normal text-muted line-through">{formatMoney(product.priceCents, currency, locale)}</span>
          <span className="ms-2 text-xs font-semibold text-brand">{product.discountPercent}%</span>
        </>
      ) : null}
    </p>
  );
}

function ProductMarks({ product, copy }: { product: MenuProductRecord; copy: MenuCopy }) {
  if (product.stockStatus !== "out_of_stock" && !product.isFeatured) {
    return null;
  }
  return (
    <p className="text-xs text-muted">
      {product.stockStatus === "out_of_stock" ? copy.filters.out_of_stock : null}
      {product.stockStatus === "out_of_stock" && product.isFeatured ? " · " : null}
      {product.isFeatured ? copy.filters.featured : null}
    </p>
  );
}

function ProductList({
  products,
  categories,
  locale,
  currency,
  copy,
  businessId,
  base,
}: {
  products: MenuProductRecord[];
  categories: MenuCategoryRecord[];
  locale: Locale;
  currency: string;
  copy: MenuCopy;
  businessId: string;
  base: string;
}) {
  return (
    <>
    <ul className="mt-4 divide-y divide-line md:hidden">
      {products.map((product) => {
        const photo = menuPhotoUrl(product.imagePath);
        const editHref = `${base}?tab=products&editProduct=${product.id}`;
        return (
          <li key={product.id} className="flex flex-col gap-3 py-3">
            <div className="flex min-w-0 items-start gap-3">
              {photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={photo} alt="" className="size-14 shrink-0 rounded-xl object-cover" />
              ) : (
                <span className="inline-flex size-14 shrink-0 items-center justify-center rounded-xl bg-surface-muted text-muted"><ImageIcon className="size-5" /></span>
              )}
              <div className="min-w-0 flex-1 space-y-1">
                <p dir="auto" className="break-words font-medium">{displayName(product, locale)}</p>
                <p className="truncate text-xs text-muted">{categoryLabel(categories, product.categoryId, locale)}</p>
                <PriceLine product={product} currency={currency} locale={locale} />
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                <StatusBadge published={product.isPublished} copy={copy} />
                <ProductMarks product={product} copy={copy} />
              </div>
              <div className="flex items-center gap-2">
                <Link href={editHref} className={editClassName}><Pencil className="size-3.5" />{copy.edit}</Link>
                <RowActions locale={locale} copy={copy} businessId={businessId} recordId={product.id} kind="product" isPublished={product.isPublished} editHref={editHref} />
              </div>
            </div>
          </li>
        );
      })}
    </ul>
    <div className="mt-4 hidden overflow-x-auto md:block">
      <table className="w-full min-w-[46rem] text-sm">
        <thead>
          <tr className="border-b border-line text-start text-muted">
            <th className="px-3 py-2 font-medium">{copy.productsTitle}</th>
            <th className="px-3 py-2 font-medium">{copy.categoryLabel}</th>
            <th className="px-3 py-2 font-medium">{copy.fields.price}</th>
            <th className="px-3 py-2 font-medium">{copy.filterLabel}</th>
            <th className="px-3 py-2 text-end font-medium">{copy.edit}</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => {
            const photo = menuPhotoUrl(product.imagePath);
            const editHref = `${base}?tab=products&editProduct=${product.id}`;
            return (
              <tr key={product.id} className="border-b border-line/80 hover:bg-surface-muted">
                <td className="px-3 py-3">
                  <div className="flex items-center gap-3">
                    {photo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={photo} alt="" className="size-12 shrink-0 rounded-xl object-cover" />
                    ) : (
                      <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-xl bg-surface-muted text-muted"><ImageIcon className="size-4" /></span>
                    )}
                    <span dir="auto" className="font-medium">{displayName(product, locale)}</span>
                  </div>
                </td>
                <td className="px-3 py-3 text-muted">{categoryLabel(categories, product.categoryId, locale)}</td>
                <td className="px-3 py-3"><PriceLine product={product} currency={currency} locale={locale} /></td>
                <td className="px-3 py-3">
                  <StatusBadge published={product.isPublished} copy={copy} />
                  <ProductMarks product={product} copy={copy} />
                </td>
                <td className="px-3 py-3">
                  <div className="flex items-center justify-end gap-2">
                    <Link href={editHref} className={editClassName}><Pencil className="size-3.5" />{copy.edit}</Link>
                    <RowActions locale={locale} copy={copy} businessId={businessId} recordId={product.id} kind="product" isPublished={product.isPublished} editHref={editHref} />
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
    </>
  );
}
