import { redirect } from "next/navigation";

type PageProps = {
  params: Promise<{ locale: string; businessId: string }>;
};

export default async function HrEmployeesPage({ params }: PageProps) {
  const { locale, businessId } = await params;
  redirect(`/${locale}/dashboard/businesses/${businessId}/hr`);
}
