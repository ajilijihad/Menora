import Link from "next/link";

type Props = {
  action: string;
  initialQuery: string;
  searchLabel: string;
  placeholder: string;
  clearLabel: string;
  clearHref: string;
};

export function OrdersSearchForm({
  action,
  initialQuery,
  searchLabel,
  placeholder,
  clearLabel,
  clearHref,
}: Props) {
  return (
    <form action={action} method="get" className="flex flex-wrap items-center gap-2">
      <label className="min-w-0 flex-1">
        <span className="sr-only">{searchLabel}</span>
        <input
          type="search"
          name="q"
          defaultValue={initialQuery}
          placeholder={placeholder}
          autoComplete="off"
          spellCheck={false}
          className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm font-medium uppercase tracking-wide text-foreground outline-none ring-brand/20 transition placeholder:normal-case placeholder:tracking-normal focus:border-brand focus:ring-2"
        />
      </label>
      <button
        type="submit"
        className="inline-flex h-11 items-center justify-center rounded-xl bg-brand px-4 text-sm font-semibold text-white hover:bg-brand-hover"
      >
        {searchLabel}
      </button>
      {initialQuery ? (
        <Link
          href={clearHref}
          className="inline-flex h-11 items-center justify-center rounded-xl border border-line px-3 text-sm font-semibold text-muted hover:bg-surface-muted hover:text-foreground"
        >
          {clearLabel}
        </Link>
      ) : null}
    </form>
  );
}
