"use client";

import { BarChart3, Check, CircleHelp, Crown, Database, Layers, Leaf, MoreHorizontal, Pencil, Plane, Plus, Search, Trash2, Users, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { AdminPager } from "@/components/admin/frame";
import { Checkbox } from "@/components/ui/checkbox";
import { Select } from "@/components/ui/select";
import { useFormDirty } from "@/hooks/use-form-dirty";
import { adminHref } from "@/lib/admin/list";
import { planCountFields, planFlagFields } from "@/lib/billing/plan-catalog";
import { menuThemes, normalizeAllowedThemes, type MenuTheme } from "@/lib/menus/appearance";
import type { AdminCopy } from "@/lib/i18n/admin-copy";
import { formatMoney } from "@/lib/i18n/format";
import type { Locale } from "@/lib/i18n/locales";
import { currencies } from "@/lib/menus/money";
import { deletePlanFormAction, savePlanFormAction } from "@/modules/admin/actions";

const descriptionLimit = 2000;
const fieldClassName =
  "h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm text-foreground outline-none transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-muted";
const primaryClassName =
  "inline-flex h-11 items-center justify-center rounded-xl bg-brand px-4 text-sm font-semibold text-white transition hover:bg-brand-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";
const secondaryClassName =
  "inline-flex h-11 items-center justify-center rounded-xl border border-line bg-surface px-4 text-sm font-medium text-foreground transition hover:bg-surface-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

export type AdminPlan = {
  id: string;
  code: string;
  name: string;
  description: string | null;
  amount_cents: number;
  currency: string;
  is_active: boolean;
  max_businesses: number;
  max_products: number;
  max_categories: number;
  max_themes: number;
  analytics_retention_days: number;
  custom_domains: boolean;
  allowed_themes: MenuTheme[];
} & Record<(typeof planCountFields)[number]["column"], number | null>
  & Record<(typeof planFlagFields)[number]["column"], boolean>;

type PlanFilters = {
  q: string;
  status: "all" | "active" | "draft";
  currency: string;
  page: number;
};

type PlanSummary = {
  activePlans: number | null;
  subscribers: number | null;
  revenue: Array<{ currency: string; amountCents: number }> | null;
  currencies: string[];
};

type PlansManagerProps = {
  locale: Locale;
  copy: AdminCopy;
  plans: AdminPlan[];
  total: number;
  pageSize: number;
  counts: { all: number; active: number; draft: number };
  filters: PlanFilters;
  summary: PlanSummary;
};

export function PlansManager({ locale, copy, plans, total, pageSize, counts, filters, summary }: PlansManagerProps) {
  const page = copy.plansPage;
  const [editing, setEditing] = useState<AdminPlan | null>(null);
  const [reset, setReset] = useState(0);
  const [change, setChange] = useState<{ plan: AdminPlan; active: boolean } | null>(null);
  const [removing, setRemoving] = useState<AdminPlan | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const deleteRef = useRef<HTMLDialogElement>(null);
  const pathname = `/${locale}/admin/plans`;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }
    if (change && !dialog.open) {
      dialog.showModal();
    }
    if (!change && dialog.open) {
      dialog.close();
    }
  }, [change]);

  useEffect(() => {
    const dialog = deleteRef.current;
    if (!dialog) {
      return;
    }
    if (removing && !dialog.open) {
      dialog.showModal();
    }
    if (!removing && dialog.open) {
      dialog.close();
    }
  }, [removing]);

  function focusForm(plan: AdminPlan | null) {
    setEditing(plan);
    if (!plan) {
      setReset((value) => value + 1);
    }
    document.getElementById("plan-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground">{copy.navPlans}</h1>
          <p className="mt-1 max-w-2xl text-sm text-muted">{page.description}</p>
        </div>
        <button type="button" onClick={() => focusForm(null)} className={primaryClassName}>
          <Plus className="me-2 size-4" aria-hidden="true" />
          {copy.create}
        </button>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <SummaryCard icon={<Database className="size-5" />} tone="bg-orange-100 text-brand dark:bg-orange-950/50" label={page.activePlans} value={summary.activePlans === null ? page.unavailable : String(summary.activePlans)} hint={page.activePlansHint} />
        <SummaryCard icon={<Users className="size-5" />} tone="bg-sky-100 text-sky-600 dark:bg-sky-950/40 dark:text-sky-300" label={page.subscribers} value={summary.subscribers === null ? page.unavailable : String(summary.subscribers)} hint={page.subscribersHint} />
        <SummaryCard icon={<BarChart3 className="size-5" />} tone="bg-emerald-100 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-300" label={page.mrr} value={<RevenueValue locale={locale} revenue={summary.revenue} empty={page.unavailable} />} hint={summary.revenue === null ? page.mrrUnavailable : summary.revenue.length === 0 ? page.mrrNone : page.mrrHint} />
      </div>

      <section className="rounded-2xl border border-line bg-surface shadow-[var(--shadow-card)]">
        <div className="flex flex-col gap-3 border-b border-line p-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label={page.columnStatus}>
            <FilterTab href={adminHref(pathname, { q: filters.q, currency: filters.currency })} selected={filters.status === "all"} label={`${page.allPlans} (${counts.all})`} />
            <FilterTab href={adminHref(pathname, { q: filters.q, status: "active", currency: filters.currency })} selected={filters.status === "active"} label={`${page.active} (${counts.active})`} />
            <FilterTab href={adminHref(pathname, { q: filters.q, status: "draft", currency: filters.currency })} selected={filters.status === "draft"} label={`${page.draft} (${counts.draft})`} />
          </div>
          <form key={`${filters.q}:${filters.status}:${filters.currency}`} action={pathname} className="flex flex-col gap-2 sm:flex-row">
            {filters.status !== "all" ? <input type="hidden" name="status" value={filters.status} /> : null}
            <label className="relative block min-w-0 sm:w-64">
              <span className="sr-only">{copy.search}</span>
              <Search className="pointer-events-none absolute start-3 top-3 size-4 text-muted" aria-hidden="true" />
              <input name="q" defaultValue={filters.q} placeholder={page.searchPlaceholder} className={`${fieldClassName} ps-9`} />
            </label>
            <label className="block sm:w-44">
              <span className="sr-only">{page.currency}</span>
              <Select
                name="currency"
                ariaLabel={page.currency}
                defaultValue={filters.currency}
                submitOnChange
                options={[{ value: "", label: page.allCurrencies }, ...summary.currencies.map((currency) => ({ value: currency, label: currency }))]}
                className={fieldClassName}
              />
            </label>
          </form>
        </div>
        {plans.length === 0 ? (
          <p className="px-4 py-10 text-center text-sm text-muted">{page.empty}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[64rem] border-collapse text-sm">
              <thead>
                <tr className="border-b border-line text-start text-xs font-medium text-muted">
                  <th className="px-4 py-3 text-start font-medium">{page.columnPlan}</th>
                  <th className="px-3 py-3 text-start font-medium">{page.columnPrice}</th>
                  <th className="px-3 py-3 text-start font-medium">{page.columnBusinesses}</th>
                  <th className="px-3 py-3 text-start font-medium">{page.columnProducts}</th>
                  <th className="px-3 py-3 text-start font-medium">{page.columnCategories}</th>
                  <th className="px-3 py-3 text-start font-medium">{page.columnLayouts}</th>
                  <th className="px-3 py-3 text-start font-medium">{page.columnAnalytics}</th>
                  <th className="px-3 py-3 text-start font-medium">{page.columnDomains}</th>
                  <th className="px-3 py-3 text-start font-medium">{page.columnStatus}</th>
                  <th className="px-4 py-3 text-end font-medium">{page.columnActions}</th>
                </tr>
              </thead>
              <tbody>
                {plans.map((plan) => (
                  <tr key={plan.id} className="border-b border-line last:border-b-0">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <PlanMark code={plan.code} />
                        <span className="min-w-0">
                          <span className="block font-semibold text-foreground">{plan.name}</span>
                          {plan.description ? <span className="mt-0.5 block max-w-xs truncate text-xs text-muted">{plan.description}</span> : null}
                        </span>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 font-medium text-foreground">
                      {formatMoney(plan.amount_cents, plan.currency, locale) || `${plan.amount_cents} ${plan.currency}`}
                      <span className="ms-1 font-normal text-muted">{page.perMonth}</span>
                    </td>
                    <td className="px-3 py-3 tabular-nums">{plan.max_businesses}</td>
                    <td className="px-3 py-3 tabular-nums">{plan.max_products}</td>
                    <td className="px-3 py-3 tabular-nums">{plan.max_categories}</td>
                    <td className="px-3 py-3 tabular-nums">{plan.max_themes}</td>
                    <td className="whitespace-nowrap px-3 py-3">{page.days.replace("{count}", String(plan.analytics_retention_days))}</td>
                    <td className="px-3 py-3">{plan.custom_domains ? page.included : page.notIncluded}</td>
                    <td className="px-3 py-3">
                      <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${plan.is_active ? "text-emerald-600 dark:text-emerald-300" : "text-muted"}`}>
                        <span className={`size-1.5 rounded-full ${plan.is_active ? "bg-emerald-500" : "bg-zinc-400"}`} aria-hidden="true" />
                        {plan.is_active ? page.active : page.draft}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <button type="button" onClick={() => focusForm(plan)} className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-line px-3 text-sm font-medium hover:bg-surface-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
                          <Pencil className="size-3.5" aria-hidden="true" />
                          {page.edit}
                        </button>
                        <details className="relative">
                          <summary aria-label={page.more} className="inline-flex size-10 cursor-pointer list-none items-center justify-center rounded-lg border border-line hover:bg-surface-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand [&::-webkit-details-marker]:hidden">
                            <MoreHorizontal className="size-4" aria-hidden="true" />
                          </summary>
                          <div className="absolute end-0 z-20 mt-1 w-44 rounded-xl border border-line bg-surface p-1 text-sm shadow-[var(--shadow-card)]">
                            <button
                              type="button"
                              onClick={(event) => {
                                setChange({ plan, active: !plan.is_active });
                                event.currentTarget.closest("details")?.removeAttribute("open");
                              }}
                              className="block w-full rounded-lg px-3 py-2 text-start hover:bg-surface-muted"
                            >
                              {plan.is_active ? page.deactivate : page.activate}
                            </button>
                            {plan.code !== "free" ? (
                              <button
                                type="button"
                                onClick={(event) => {
                                  setRemoving(plan);
                                  event.currentTarget.closest("details")?.removeAttribute("open");
                                }}
                                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-start text-rose-600 hover:bg-rose-500/10 dark:text-rose-300"
                              >
                                <Trash2 className="size-3.5" aria-hidden="true" />
                                {page.delete}
                              </button>
                            ) : null}
                          </div>
                        </details>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="border-t border-line px-4 py-3">
          <AdminPager locale={locale} path="plans" copy={copy} page={filters.page} total={total} pageSize={pageSize} q={filters.q} status={filters.status} currency={filters.currency} />
        </div>
      </section>

      <PlanEditor key={`${editing?.id ?? "new"}:${reset}`} locale={locale} copy={page} createLabel={copy.create} plan={editing} filters={filters} onCancel={() => focusForm(null)} />

      <dialog
        ref={dialogRef}
        className="w-[min(28rem,calc(100%-2rem))] rounded-2xl border border-line bg-surface p-5 text-foreground shadow-[var(--shadow-card)] backdrop:bg-slate-950/40"
        onClose={() => setChange(null)}
      >
        {change ? (
          <form action={savePlanFormAction} className="flex flex-col gap-4">
            <HiddenPlan plan={change.plan} active={change.active} locale={locale} filters={filters} />
            <div>
              <h2 className="text-lg font-semibold">{page.confirmTitle}</h2>
              <p className="mt-1 text-sm text-muted">{page.confirmBody}</p>
            </div>
            <label className="flex flex-col gap-1.5 text-sm">
              <span className="font-medium">{page.reason} <span className="text-brand">*</span></span>
              <textarea name="reason" required minLength={8} maxLength={500} rows={3} autoFocus placeholder={page.reasonPlaceholder} className="w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand" />
              <span className="text-xs text-muted">{page.reasonHint}</span>
            </label>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setChange(null)} className={secondaryClassName}>{page.cancel}</button>
              <button type="submit" className={primaryClassName}>{page.confirm}</button>
            </div>
          </form>
        ) : null}
      </dialog>

      <dialog
        ref={deleteRef}
        className="w-[min(28rem,calc(100%-2rem))] rounded-2xl border border-line bg-surface p-5 text-foreground shadow-[var(--shadow-card)] backdrop:bg-slate-950/40"
        onClose={() => setRemoving(null)}
      >
        {removing ? (
          <form action={deletePlanFormAction} className="flex flex-col gap-4">
            <input type="hidden" name="locale" value={locale} />
            <input type="hidden" name="planId" value={removing.id} />
            <input type="hidden" name="confirm" value="yes" />
            <FilterFields filters={filters} />
            <div>
              <h2 className="text-lg font-semibold">{page.deleteTitle}</h2>
              <p className="mt-1 text-sm text-muted">{page.deleteBody.replace("{plan}", removing.name)}</p>
            </div>
            <label className="flex flex-col gap-1.5 text-sm">
              <span className="font-medium">{page.reason} <span className="text-brand">*</span></span>
              <textarea name="reason" required minLength={8} maxLength={500} rows={3} autoFocus placeholder={page.reasonPlaceholder} className="w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand" />
              <span className="text-xs text-muted">{page.reasonHint}</span>
            </label>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setRemoving(null)} className={secondaryClassName}>{page.cancel}</button>
              <button type="submit" className="inline-flex h-11 items-center justify-center rounded-xl bg-rose-600 px-4 text-sm font-semibold text-white transition hover:bg-rose-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600">
                {page.deleteConfirm}
              </button>
            </div>
          </form>
        ) : null}
      </dialog>
    </div>
  );
}

function PlanEditor({
  locale,
  copy,
  createLabel,
  plan,
  filters,
  onCancel,
}: {
  locale: Locale;
  copy: AdminCopy["plansPage"];
  createLabel: string;
  plan: AdminPlan | null;
  filters: PlanFilters;
  onCancel: () => void;
}) {
  const [amount, setAmount] = useState(String(plan?.amount_cents ?? 0));
  const [currency, setCurrency] = useState(plan?.currency ?? "USD");
  const [descriptionCount, setDescriptionCount] = useState(plan?.description?.length ?? 0);
  const [reasonCount, setReasonCount] = useState(0);
  const [openHelp, setOpenHelp] = useState<string | null>(null);
  const preview = formatMoney(Number(amount), currency, locale);
  function toggleHelp(id: string) {
    setOpenHelp((current) => current === id ? null : id);
  }
  const editing = Boolean(plan);
  const { dirty, markDirty, formProps } = useFormDirty(plan?.id ?? "new");

  return (
    <form id="plan-form" action={savePlanFormAction} className="scroll-mt-24 rounded-2xl border border-line bg-surface p-4 shadow-[var(--shadow-card)] sm:p-5" {...formProps}>
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="planId" value={plan?.id ?? ""} />
      <FilterFields filters={filters} />
      <div className="mb-5 flex items-start gap-3">
        <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-2xl bg-brand/10 text-brand">
          <Plus className="size-5" aria-hidden="true" />
        </span>
        <span>
          <h2 className="text-lg font-semibold text-foreground">{plan ? copy.editTitle : copy.createTitle}</h2>
          <p className="mt-0.5 text-sm text-muted">{plan ? copy.editHint : copy.createHint}</p>
        </span>
      </div>
      <div className="grid items-start gap-4">
      <div className="grid items-start gap-4 xl:grid-cols-2">
        <fieldset className="rounded-2xl border border-line p-4">
          <legend className="px-1 text-sm font-semibold text-foreground">{copy.basic}</legend>
          <div className="mt-3 flex flex-col gap-3">
            <Field label={copy.code} htmlFor="plan-code" required>
              {plan ? (
                <>
                  <input id="plan-code" value={plan.code} disabled className={fieldClassName} />
                  <input type="hidden" name="code" value={plan.code} />
                </>
              ) : (
                <input id="plan-code" name="code" required pattern="[a-z0-9_]+" maxLength={40} placeholder={copy.codePlaceholder} className={fieldClassName} />
              )}
            </Field>
            <Field label={copy.name} htmlFor="plan-name" required>
              <input id="plan-name" name="name" required maxLength={120} defaultValue={plan?.name ?? ""} placeholder={copy.namePlaceholder} className={fieldClassName} />
            </Field>
            <Field label={copy.planDescription} htmlFor="plan-description">
              <textarea
                id="plan-description"
                name="description"
                rows={4}
                maxLength={descriptionLimit}
                defaultValue={plan?.description ?? ""}
                placeholder={copy.planDescriptionPlaceholder}
                onChange={(event) => setDescriptionCount(event.target.value.length)}
                className="w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              />
              <span className="text-end text-xs text-muted">{descriptionCount}/{descriptionLimit}</span>
            </Field>
          </div>
        </fieldset>
        <fieldset className="rounded-2xl border border-line p-4">
          <legend className="px-1 text-sm font-semibold text-foreground">{copy.pricing}</legend>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <Field
              label={copy.price}
              htmlFor="plan-price"
              required
              help={copy.limitHelp.price}
              explain={copy.explain.replace("{name}", copy.price)}
              open={openHelp === "price"}
              onHelp={() => toggleHelp("price")}
            >
              <input
                id="plan-price"
                name="amountCents"
                required
                type="number"
                min={0}
                max={2000000000}
                step={1}
                value={amount}
                onChange={(event) => {
                  markDirty();
                  setAmount(event.target.value);
                }}
                className={fieldClassName}
              />
              {preview ? <span className="text-xs text-muted">{preview} {copy.perMonth}</span> : null}
            </Field>
            <Field label={copy.currency} htmlFor="plan-currency" required>
              <Select
                id="plan-currency"
                name="currency"
                required
                value={currency}
                onValueChange={(value) => {
                  markDirty();
                  setCurrency(value);
                }}
                options={currencies.map((item) => ({ value: item.code, label: item.code }))}
                className={fieldClassName}
              />
            </Field>
            <Field label={copy.interval} htmlFor="plan-interval">
              <Select id="plan-interval" disabled defaultValue="month" options={[{ value: "month", label: copy.monthly }]} className={fieldClassName} />
              <span className="text-xs text-muted">{copy.intervalNote}</span>
            </Field>
          </div>
        </fieldset>
        </div>
        <fieldset className="rounded-2xl border border-line p-4">
          <legend className="px-1 text-sm font-semibold text-foreground">{copy.capacity}</legend>
          <p className="mt-3 text-xs text-muted">{copy.capacityHint}</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            <Field label={copy.businessLimit} htmlFor="plan-businesses" required help={copy.limitHelp.businesses} explain={copy.explain.replace("{name}", copy.businessLimit)} open={openHelp === "businesses"} onHelp={() => toggleHelp("businesses")}>
              <input id="plan-businesses" name="maxBusinesses" required type="number" min={1} max={100000} step={1} defaultValue={plan?.max_businesses ?? 1} className={fieldClassName} />
            </Field>
            <Field label={copy.productLimit} htmlFor="plan-products" required help={copy.limitHelp.products} explain={copy.explain.replace("{name}", copy.productLimit)} open={openHelp === "products"} onHelp={() => toggleHelp("products")}>
              <input id="plan-products" name="maxProducts" required type="number" min={1} max={100000} step={1} defaultValue={plan?.max_products ?? 25} className={fieldClassName} />
            </Field>
            <Field label={copy.categoryLimit} htmlFor="plan-categories" required help={copy.limitHelp.categories} explain={copy.explain.replace("{name}", copy.categoryLimit)} open={openHelp === "categories"} onHelp={() => toggleHelp("categories")}>
              <input id="plan-categories" name="maxCategories" required type="number" min={1} max={100000} step={1} defaultValue={plan?.max_categories ?? 10} className={fieldClassName} />
            </Field>
            <div className="sm:col-span-2 xl:col-span-3">
              <StyleChecks
                label={copy.layoutLimit}
                help={copy.limitHelp.layouts}
                explain={copy.explain.replace("{name}", copy.layoutLimit)}
                names={copy.styles}
                initial={plan ? plan.allowed_themes : [...menuThemes]}
                open={openHelp === "layouts"}
                onHelp={() => toggleHelp("layouts")}
              />
            </div>
            <Field label={copy.retention} htmlFor="plan-retention" required help={copy.limitHelp.retention} explain={copy.explain.replace("{name}", copy.retention)} open={openHelp === "retention"} onHelp={() => toggleHelp("retention")}>
              <input id="plan-retention" name="analyticsRetentionDays" required type="number" min={1} max={3650} step={1} defaultValue={plan?.analytics_retention_days ?? 7} className={fieldClassName} />
            </Field>
          </div>
        </fieldset>
        <fieldset className="rounded-2xl border border-line p-4">
          <legend className="px-1 text-sm font-semibold text-foreground">{copy.usage}</legend>
          <p className="mt-3 text-xs text-muted">{copy.usageHint}</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {planCountFields.map((field) => (
              <UsageCount
                key={field.form}
                id={`plan-${field.form}`}
                name={field.form}
                label={copy.counts[field.label]}
                help={copy.countHelp[field.label]}
                explain={copy.explain.replace("{name}", copy.counts[field.label])}
                unlimitedLabel={copy.unlimited}
                min={field.min}
                max={field.max}
                fallback={field.free}
                initial={plan ? plan[field.column] : field.free}
                open={openHelp === field.form}
                onHelp={() => toggleHelp(field.form)}
              />
            ))}
          </div>
        </fieldset>
        <fieldset className="rounded-2xl border border-line p-4">
          <legend className="px-1 text-sm font-semibold text-foreground">{copy.features}</legend>
          <p className="mt-3 text-xs text-muted">{copy.featuresHint}</p>
          <div className="mt-3 flex flex-col gap-4">
            <Checkbox name="isActive" defaultChecked={plan?.is_active ?? true} label={copy.catalog} description={copy.catalogHint} />
            <Checkbox name="customDomains" defaultChecked={plan?.custom_domains ?? false} label={copy.domains} description={copy.domainsHint} />
            <div className="grid gap-3 sm:grid-cols-2">
              {planFlagFields.map((field) => (
                <FeatureSwitch
                  key={field.form}
                  name={field.form}
                  label={copy.switches[field.label]}
                  help={copy.switchHelp[field.label]}
                  explain={copy.explain.replace("{name}", copy.switches[field.label])}
                  defaultChecked={plan?.[field.column] ?? field.free}
                  open={openHelp === field.form}
                  onHelp={() => toggleHelp(field.form)}
                />
              ))}
            </div>
            <Field label={copy.reason} htmlFor="plan-reason" required>
              <textarea
                id="plan-reason"
                name="reason"
                required
                minLength={8}
                maxLength={500}
                rows={4}
                placeholder={copy.reasonPlaceholder}
                onChange={(event) => setReasonCount(event.target.value.length)}
                className="w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              />
              <span className="flex justify-between gap-3 text-xs text-muted">
                <span>{copy.reasonHint}</span>
                <span>{reasonCount}/500</span>
              </span>
            </Field>
          </div>
        </fieldset>
      </div>
      <div className="mt-4 flex justify-end gap-2">
        <button type="button" onClick={onCancel} className={secondaryClassName}>{copy.cancel}</button>
        <button
          type="submit"
          disabled={editing && !dirty}
          className={`${primaryClassName} disabled:cursor-not-allowed disabled:opacity-50`}
        >
          {plan ? copy.save : createLabel}
        </button>
      </div>
    </form>
  );
}

function HiddenPlan({
  plan,
  active,
  locale,
  filters,
}: {
  plan: AdminPlan;
  active: boolean;
  locale: Locale;
  filters: PlanFilters;
}) {
  return (
    <>
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="planId" value={plan.id} />
      <input type="hidden" name="code" value={plan.code} />
      <input type="hidden" name="name" value={plan.name} />
      <input type="hidden" name="description" value={plan.description ?? ""} />
      <input type="hidden" name="amountCents" value={plan.amount_cents} />
      <input type="hidden" name="currency" value={plan.currency} />
      <input type="hidden" name="maxBusinesses" value={plan.max_businesses} />
      <input type="hidden" name="maxProducts" value={plan.max_products} />
      <input type="hidden" name="maxCategories" value={plan.max_categories} />
      <input type="hidden" name="maxThemes" value={plan.allowed_themes.length} />
      {plan.allowed_themes.map((theme) => (
        <input key={theme} type="hidden" name="allowedTheme" value={theme} />
      ))}
      <input type="hidden" name="analyticsRetentionDays" value={plan.analytics_retention_days} />
      {planCountFields.map((field) => (
        <input key={field.form} type="hidden" name={field.form} value={plan[field.column] ?? ""} />
      ))}
      {active ? <input type="hidden" name="isActive" value="on" /> : null}
      {plan.custom_domains ? <input type="hidden" name="customDomains" value="on" /> : null}
      {planFlagFields.map((field) => plan[field.column] ? <input key={field.form} type="hidden" name={field.form} value="on" /> : null)}
      <FilterFields filters={filters} />
    </>
  );
}

function FilterFields({ filters }: { filters: PlanFilters }) {
  return (
    <>
      <input type="hidden" name="q" value={filters.q} />
      <input type="hidden" name="status" value={filters.status} />
      <input type="hidden" name="currencyFilter" value={filters.currency} />
      <input type="hidden" name="page" value={filters.page} />
    </>
  );
}

function Field({
  label,
  htmlFor,
  required = false,
  help,
  explain,
  open = false,
  onHelp,
  children,
}: {
  label: string;
  htmlFor: string;
  required?: boolean;
  help?: string;
  explain?: string;
  open?: boolean;
  onHelp?: () => void;
  children: ReactNode;
}) {
  const helpId = `${htmlFor}-help`;
  return (
    <div className="flex flex-col gap-1.5 text-sm">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={htmlFor} className="font-medium text-foreground">
          {label}
          {required ? <span className="text-brand"> *</span> : null}
        </label>
        {help && explain && onHelp ? <HelpButton open={open} controls={helpId} label={explain} onClick={onHelp} /> : null}
      </div>
      {open && help ? <p id={helpId} className="text-xs leading-5 text-muted">{help}</p> : null}
      {children}
    </div>
  );
}

function StyleChecks({
  label,
  help,
  explain,
  names,
  initial,
  open,
  onHelp,
}: {
  label: string;
  help: string;
  explain: string;
  names: Record<MenuTheme, string>;
  initial: MenuTheme[];
  open: boolean;
  onHelp: () => void;
}) {
  const [selected, setSelected] = useState<MenuTheme[]>(normalizeAllowedThemes(initial, initial.length || 1));
  const [listOpen, setListOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const helpId = "plan-styles-help";
  const listId = "plan-styles-list";
  useEffect(() => {
    if (!listOpen) {
      return;
    }
    function onPointer(event: PointerEvent) {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) {
        setListOpen(false);
      }
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setListOpen(false);
      }
    }
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [listOpen]);
  function toggle(theme: MenuTheme, checked: boolean) {
    setSelected((current) => {
      const next = checked
        ? menuThemes.filter((item) => item === theme || current.includes(item))
        : current.filter((item) => item !== theme);
      return next.length > 0 ? [...next] : current;
    });
  }
  return (
    <div ref={rootRef} className="relative flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <span id="plan-styles-label" className="text-sm font-medium text-foreground">{label}<span className="text-brand"> *</span></span>
        <HelpButton open={open} controls={helpId} label={explain} onClick={onHelp} />
      </div>
      {open ? <p id={helpId} className="text-xs leading-5 text-muted">{help}</p> : null}
      <div className="flex min-h-11 items-center gap-2 rounded-xl border border-line bg-surface px-2 py-1.5">
        <div className="flex min-w-0 flex-1 flex-wrap items-center justify-center gap-1.5">
          {selected.map((theme) => (
            <span key={theme} className="rounded-lg bg-brand/10 px-2 py-1 text-xs font-medium text-brand">{names[theme]}</span>
          ))}
        </div>
        <button
          type="button"
          aria-label={label}
          aria-labelledby="plan-styles-label"
          aria-expanded={listOpen}
          aria-controls={listId}
          onClick={() => setListOpen((current) => !current)}
          className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-line text-foreground transition hover:bg-surface-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          <Plus className="size-4" aria-hidden="true" />
        </button>
      </div>
      {listOpen ? (
        <div id={listId} className="absolute inset-x-0 top-full z-20 mt-1 rounded-xl border border-line bg-surface p-2 shadow-[var(--shadow-card)]">
          <ul className="flex flex-col gap-1">
            {menuThemes.map((theme) => {
              const checked = selected.includes(theme);
              return (
                <li key={theme}>
                  <button
                    type="button"
                    aria-pressed={checked}
                    onClick={() => toggle(theme, !checked)}
                    className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-start text-sm font-medium text-foreground hover:bg-surface-muted"
                  >
                    <span className={`inline-flex size-5 items-center justify-center rounded-md border ${checked ? "border-brand bg-brand text-white" : "border-line bg-surface"}`} aria-hidden="true">
                      {checked ? <Check className="size-3.5" /> : null}
                    </span>
                    {names[theme]}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
      {selected.map((theme) => (
        <input key={theme} type="hidden" name="allowedTheme" value={theme} />
      ))}
      <input type="hidden" name="maxThemes" value={selected.length} />
    </div>
  );
}

function UsageCount({
  id,
  name,
  label,
  help,
  explain,
  unlimitedLabel,
  min,
  max,
  fallback,
  initial,
  open,
  onHelp,
}: {
  id: string;
  name: string;
  label: string;
  help: string;
  explain: string;
  unlimitedLabel: string;
  min: number;
  max: number;
  fallback: number;
  initial: number | null;
  open: boolean;
  onHelp: () => void;
}) {
  const [unlimited, setUnlimited] = useState(initial === null);
  const [amount, setAmount] = useState(initial === null ? String(fallback) : String(initial));
  const helpId = `${id}-help`;
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-line p-3">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium text-foreground">{label}</label>
        <HelpButton open={open} controls={helpId} label={explain} onClick={onHelp} />
      </div>
      {open ? <p id={helpId} className="text-xs leading-5 text-muted">{help}</p> : null}
      <input
        id={id}
        name={unlimited ? undefined : name}
        type="number"
        inputMode="numeric"
        required={!unlimited}
        disabled={unlimited}
        min={min}
        max={max}
        step={1}
        value={unlimited ? "" : amount}
        placeholder={unlimited ? unlimitedLabel : undefined}
        onChange={(event) => setAmount(event.target.value)}
        className={fieldClassName}
      />
      {unlimited ? <input type="hidden" name={name} value="" /> : null}
      <Checkbox checked={unlimited} onCheckedChange={setUnlimited} label={unlimitedLabel} />
    </div>
  );
}

function FeatureSwitch({
  name,
  label,
  help,
  explain,
  defaultChecked,
  open,
  onHelp,
}: {
  name: string;
  label: string;
  help: string;
  explain: string;
  defaultChecked: boolean;
  open: boolean;
  onHelp: () => void;
}) {
  const helpId = `${name}-help`;
  return (
    <div className="rounded-xl border border-line p-3">
      <div className="flex items-start justify-between gap-2">
        <Checkbox name={name} defaultChecked={defaultChecked} label={label} className="min-w-0 flex-1" />
        <HelpButton open={open} controls={helpId} label={explain} onClick={onHelp} />
      </div>
      {open ? <p id={helpId} className="mt-2 text-xs leading-5 text-muted">{help}</p> : null}
    </div>
  );
}

function HelpButton({ open, controls, label, onClick }: { open: boolean; controls: string; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-expanded={open}
      aria-controls={controls}
      aria-label={label}
      onClick={onClick}
      className={`inline-flex size-7 shrink-0 items-center justify-center rounded-full border transition hover:bg-surface-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${open ? "border-brand bg-brand/10 text-brand" : "border-line text-muted"}`}
    >
      <CircleHelp className="size-4" aria-hidden="true" />
    </button>
  );
}

function SummaryCard({ icon, tone, label, value, hint }: { icon: ReactNode; tone: string; label: string; value: ReactNode; hint: string }) {
  return (
    <article className="rounded-2xl border border-line bg-surface p-4 shadow-[var(--shadow-card)]">
      <div className="flex items-center gap-3">
        <span className={`inline-flex size-11 items-center justify-center rounded-2xl ${tone}`}>{icon}</span>
        <span>
          <span className="block text-sm text-muted">{label}</span>
          <span className="mt-0.5 block text-2xl font-semibold tabular-nums text-foreground">{value}</span>
        </span>
      </div>
      <p className="mt-3 text-xs text-muted">{hint}</p>
    </article>
  );
}

function RevenueValue({ locale, revenue, empty }: { locale: Locale; revenue: PlanSummary["revenue"]; empty: string }) {
  if (revenue === null) {
    return empty;
  }
  if (revenue.length === 0) {
    return "0";
  }
  return (
    <span className="flex flex-col">
      {revenue.map((entry) => (
        <span key={entry.currency}>{formatMoney(entry.amountCents, entry.currency, locale) || `${entry.amountCents} ${entry.currency}`}</span>
      ))}
    </span>
  );
}

function FilterTab({ href, selected, label }: { href: string; selected: boolean; label: string }) {
  return (
    <Link
      href={href}
      role="tab"
      aria-selected={selected}
      className={`inline-flex h-10 items-center rounded-xl border px-3 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${selected ? "border-brand bg-brand/10 text-brand" : "border-line bg-surface text-muted hover:bg-surface-muted"}`}
    >
      {label}
    </Link>
  );
}

function PlanMark({ code }: { code: string }) {
  const marks: Record<string, { icon: LucideIcon; tone: string }> = {
    free: { icon: Plane, tone: "bg-sky-100 text-sky-600 dark:bg-sky-950/40 dark:text-sky-300" },
    starter: { icon: Leaf, tone: "bg-emerald-100 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-300" },
    pro: { icon: Crown, tone: "bg-orange-100 text-brand dark:bg-orange-950/40" },
  };
  const mark = marks[code] ?? { icon: Layers, tone: "bg-surface-muted text-muted" };
  const Icon = mark.icon;
  return (
    <span className={`inline-flex size-10 shrink-0 items-center justify-center rounded-xl ${mark.tone}`}>
      <Icon className="size-4" aria-hidden="true" />
    </span>
  );
}
