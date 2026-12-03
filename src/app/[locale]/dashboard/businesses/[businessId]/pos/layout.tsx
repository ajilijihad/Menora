import type { ReactNode } from "react";

/** Full-screen POS chrome over the dashboard shell. */
export default function PosLayout({ children }: { children: ReactNode }) {
  return (
    <div className="fixed inset-0 z-[80] overflow-hidden bg-background text-foreground">
      {children}
    </div>
  );
}
