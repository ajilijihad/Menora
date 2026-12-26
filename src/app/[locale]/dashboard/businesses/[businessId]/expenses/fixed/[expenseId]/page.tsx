import { redirect } from "next/navigation";

type PageProps = {
  params: Promise<{ locale: string; businessId: string; expenseId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function FixedExpensePage({ params, searchParams }: PageProps) {
  const { locale, businessId, expenseId } = await params;
  const query = await searchParams;
  const notice = typeof query.notice === "string" ? `&notice=${encodeURIComponent(query.notice)}` : "";
  redirect(`/${locale}/dashboard/businesses/${businessId}/expenses/fixed?expense=${encodeURIComponent(expenseId)}${notice}`);
}
