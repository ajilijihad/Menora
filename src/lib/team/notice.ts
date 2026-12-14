import type { TeamCopy } from "@/lib/i18n/team-copy";
import type { TeamMessageCode } from "@/lib/team/schema";

export function teamNotice(
  copy: TeamCopy,
  code: string | null,
): { tone: "success" | "error"; text: string } | null {
  if (!code) return null;
  const text = copy.messages[code as TeamMessageCode];
  if (!text) return null;
  const success =
    code === "created" || code === "updated" || code === "deleted" || code === "assigned";
  return { tone: success ? "success" : "error", text };
}
