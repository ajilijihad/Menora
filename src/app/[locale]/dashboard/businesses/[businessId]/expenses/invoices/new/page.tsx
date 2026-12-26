import { redirect } from "next/navigation";

type PageProps = {
  params: Promise<{ locale: string; businessId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function NewInvoicePage({ params, searchParams }: PageProps) {
  const { locale, businessId } = await params;
  const query = await searchParams;
  const notice = typeof query.notice === "string" ? `&notice=${encodeURIComponent(query.notice)}` : "";
  redirect(`/${locale}/dashboard/businesses/${businessId}/expenses/invoices?add=1${notice}`);
}
