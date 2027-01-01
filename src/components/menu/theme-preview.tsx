import type { MenuTheme } from "@/lib/menus/appearance";

export function ThemePreview({ theme }: { theme: MenuTheme }) {
  if (theme === "clean-light") {
    return (
      <div className="relative flex h-28 flex-col gap-2 overflow-hidden rounded-xl bg-[#f3e6d8] p-2">
        <div className="absolute -end-3 -top-4 size-16 rounded-full bg-[#ff7a1a]/35 blur-md" />
        <div className="absolute -start-4 bottom-0 size-14 rounded-full bg-[#c4a484]/40 blur-md" />
        <div className="relative h-8 rounded-lg border border-white/70 bg-white/45 backdrop-blur-sm" />
        <div className="relative h-4 w-10 rounded-full bg-[#ff7a1a]" />
        <div className="relative grid flex-1 grid-cols-2 gap-1">
          <div className="rounded-xl border border-white/70 bg-white/40 shadow-sm backdrop-blur-sm" />
          <div className="rounded-xl border border-white/70 bg-white/40 shadow-sm backdrop-blur-sm" />
        </div>
      </div>
    );
  }

  if (theme === "premium-gold") {
    return (
      <div className="flex h-28 flex-col gap-2 rounded-xl bg-[#070707] p-2">
        <div className="h-8 rounded-md border border-[#d4af37]/50 bg-[#1a1408]" />
        <div className="h-3 w-12 rounded-full bg-[#d4af37]" />
        <div className="h-px bg-[#d4af37]/70" />
        <div className="grid flex-1 grid-cols-3 gap-1">
          <div className="rounded-sm border border-[#d4af37]/40 bg-[#141414]" />
          <div className="rounded-sm border border-[#d4af37]/40 bg-[#141414]" />
          <div className="rounded-sm border border-[#d4af37]/40 bg-[#141414]" />
        </div>
      </div>
    );
  }

  if (theme === "fresh-green") {
    return (
      <div className="flex h-28 items-stretch gap-1 rounded-xl bg-[#e7efe4] p-2">
        <div className="w-2 rounded-sm bg-[#3f6b4a]" />
        <div className="flex flex-1 flex-col gap-1 rounded-sm bg-[#f6f3ea] p-1.5 shadow-sm">
          <div className="h-6 rounded-sm bg-[#3f6b4a]" />
          <div className="h-2 w-10 rounded-full bg-[#7d9a72]" />
          <div className="mt-auto h-8 rounded-sm bg-white" />
        </div>
        <div className="w-3 rounded-e-sm bg-[#f3efe4] shadow-sm" />
      </div>
    );
  }

  if (theme === "traditional-beige") {
    return (
      <div className="h-28 rounded-xl bg-[#e6d0ae] p-1.5">
        <div className="flex h-full flex-col gap-1 border-4 border-[#6b3e26] bg-[#f4e7d2] p-1.5">
          <div className="h-6 rounded-sm bg-[#d7b48a]" />
          <div className="h-2 w-8 rounded-full bg-[#3b2415]" />
          <div className="h-px bg-[#6b3e26]/40" />
          <div className="h-2 rounded-sm bg-[#ead7b8]" />
          <div className="h-2 rounded-sm bg-[#ead7b8]" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-28 flex-col gap-2 rounded-xl bg-white p-2 ring-1 ring-black/5">
      <div className="h-8 rounded-lg bg-[#f3f3f3]" />
      <div className="h-1 w-10 rounded-full bg-[#111111]" />
      <div className="grid flex-1 grid-cols-[1.2fr_0.8fr] gap-1">
        <div className="space-y-1">
          <div className="h-2 w-4/5 rounded-sm bg-black/15" />
          <div className="h-2 w-1/2 rounded-sm bg-[#f05a1a]" />
        </div>
        <div className="rounded-md bg-[#ececec]" />
      </div>
    </div>
  );
}
