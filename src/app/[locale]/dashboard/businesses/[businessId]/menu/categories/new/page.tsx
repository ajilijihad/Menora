import { redirect } from "next/navigation";

type PageProps = { params: Promise<{ locale: string; businessId: string }> };

export default async function NewCategoryPage({ params }: PageProps) {
  const { locale, businessId } = await params;
  redirect(`/${locale}/dashboard/businesses/${businessId}/menu?add=category`);
}
