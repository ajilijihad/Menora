import { redirect } from "next/navigation";

type PageProps = {
  params: Promise<{ locale: string; businessId: string; roleId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function EditTeamRolePage({ params, searchParams }: PageProps) {
  const { locale, businessId, roleId } = await params;
  const query = await searchParams;
  const notice = typeof query.notice === "string" ? `&notice=${encodeURIComponent(query.notice)}` : "";
  redirect(`/${locale}/dashboard/businesses/${businessId}/team?role=${encodeURIComponent(roleId)}${notice}`);
}
