import type { HrMessageCode } from "@/lib/hr/schema";
import { hrSuccessNotices, type HrCopy } from "@/lib/i18n/hr-copy";

export function hrNotice(copy: HrCopy, notice: string | null) {
  if (!notice || !(notice in copy.messages)) return null;
  const code = notice as HrMessageCode;
  return {
    text: copy.messages[code],
    tone: hrSuccessNotices.has(code) ? ("success" as const) : ("error" as const),
  };
}
