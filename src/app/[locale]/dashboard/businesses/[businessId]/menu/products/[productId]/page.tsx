import { redirect } from "next/navigation";

type PageProps = {
  params: Promise<{ locale: string; businessId: string; productId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function EditProductPage({ params, searchParams }: PageProps) {
  const { locale, businessId, productId } = await params;
  const query = await searchParams;
  const notice = typeof query.notice === "string" ? `&notice=${encodeURIComponent(query.notice)}` : "";
  redirect(
    `/${locale}/dashboard/businesses/${businessId}/menu?tab=products&editProduct=${encodeURIComponent(productId)}${notice}`,
  );
}
