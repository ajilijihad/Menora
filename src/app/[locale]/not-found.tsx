import { Suspense } from "react";

import { NotFoundScreen } from "@/components/states/not-found-screen";
import { LoadingState } from "@/components/states/loading-state";
import { resolveRequestLocale } from "@/lib/i18n/request-locale";
import { requestPathname } from "@/middleware-path";

export default function NotFound() {
  return (
    <Suspense fallback={<LoadingState fill />}>
      <LocalizedNotFound />
    </Suspense>
  );
}

async function LocalizedNotFound() {
  const locale = await resolveRequestLocale();
  const pathname = await requestPathname();

  return <NotFoundScreen locale={locale} pathname={pathname} />;
}
