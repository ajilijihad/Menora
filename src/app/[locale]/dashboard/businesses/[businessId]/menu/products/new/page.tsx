import { redirect } from "next/navigation";

type PageProps = { params: Promise<{ locale: string; businessId: string }> };

export default async function NewProductPage({ params }: PageProps) {
  const { locale, businessId } = await params;
  redirect(`/${locale}/dashboard/businesses/${businessId}/menu?tab=products&add=product`);
}
