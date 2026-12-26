import { redirect } from "next/navigation";

type PageProps = { params: Promise<{ locale: string; businessId: string; categoryId: string }> };

export default async function EditCategoryPage({ params }: PageProps) {
  const { locale, businessId, categoryId } = await params;
  redirect(`/${locale}/dashboard/businesses/${businessId}/menu?editCategory=${encodeURIComponent(categoryId)}`);
}
