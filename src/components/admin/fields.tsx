import Link from "next/link";

export const inputClass =
  "w-full border border-line bg-background px-3 py-2 text-sm outline-none transition-colors focus:border-foreground focus:ring-1 focus:ring-foreground";

export const primaryButtonClass =
  "inline-flex items-center justify-center bg-foreground px-5 py-2.5 text-sm text-background transition-opacity hover:opacity-80 disabled:opacity-50";

export const secondaryButtonClass =
  "inline-flex items-center justify-center border border-line px-5 py-2.5 text-sm transition-colors hover:border-foreground";

export function Field({
  label,
  htmlFor,
  hint,
  children,
}: {
  label: string;
  htmlFor?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="block text-sm font-medium">
        {label}
      </label>
      {hint ? <p className="mt-1 text-xs leading-5 text-muted">{hint}</p> : null}
      <div className="mt-2">{children}</div>
    </div>
  );
}

export function PageHeader({
  title,
  description,
  actionHref,
  actionLabel,
}: {
  title: string;
  description?: string;
  actionHref?: string;
  actionLabel?: string;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
        {description ? <p className="mt-2 text-sm text-muted">{description}</p> : null}
      </div>
      {actionHref && actionLabel ? (
        <Link href={actionHref} className={primaryButtonClass}>
          {actionLabel}
        </Link>
      ) : null}
    </header>
  );
}

export function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p
      role="alert"
      className="border border-accent-ink px-4 py-3 text-sm text-accent-ink"
    >
      {message}
    </p>
  );
}
