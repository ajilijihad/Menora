import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { CategoryForm } from "@/components/menu/category-form";
import { LoadingState } from "@/components/states/loading-state";
import { canEditMenu } from "@/lib/businesses/access";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale, type Locale } from "@/lib/i18n/locales";
import { canAddCategory } from "@/modules/billing/queries";
import { getMyBusiness } from "@/modules/businesses/queries";

type PageProps = { params: Promise<{ locale: string; businessId: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: getDictionary(locale).menu.categoryTitle, robots: { index: false, follow: false } };
}

export default async function NewCategoryPage({ params }: PageProps) {
  const { locale, businessId } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  return (
    <Suspense fallback={<main className="flex flex-1 justify-center"><LoadingState label={dict.states.loading} /></main>}>
      <NewCategoryContent locale={locale} businessId={businessId} />
    </Suspense>
  );
}

async function NewCategoryContent({ locale, businessId }: { locale: Locale; businessId: string }) {
  const business = await getMyBusiness(businessId);
  if (!business || !canEditMenu(business.role)) notFound();
  const copy = getDictionary(locale).menu;
  const menuHref = `/${locale}/dashboard/businesses/${business.id}/menu`;
  try {
    if (!(await canAddCategory(business.id))) {
      redirect(`${menuHref}?notice=category_plan_limit`);
    }
  } catch {
    redirect(`${menuHref}?notice=save_failed`);
  }
  return (
    <main className="flex-1 flex-col">
      <Link href={menuHref} className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-brand transition hover:text-brand-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
        <ArrowLeft className="size-4 rtl:rotate-180" aria-hidden="true" />
        {copy.back}
      </Link>
      <h1 className="mt-4 text-2xl font-semibold tracking-tight text-foreground">{copy.categoryTitle}</h1>
      <p className="mt-1 max-w-2xl text-sm text-muted">{copy.categoryIntro}</p>
      <div className="mt-6">
        <CategoryForm
          locale={locale}
          copy={copy}
          businessId={business.id}
          initial={{ name: "", nameAr: "", description: "", descriptionAr: "", isActive: true, isPublished: false, icon: null, imageUrl: null }}
        />
      </div>
    </main>
  );
}
