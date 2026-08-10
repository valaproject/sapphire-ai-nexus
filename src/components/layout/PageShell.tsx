import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

/**
 * Shared spacing + typography scale for every premium page.
 * container max-width 1600px, padding 16/24/32, vertical rhythm 24/32/40.
 */
export function PageShell({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
      {children}
    </div>
  );
}

export function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4 sm:flex sm:flex-wrap sm:justify-between">
      <div className="min-w-0">
        <h1 className="truncate text-2xl font-semibold tracking-tight sm:text-3xl lg:text-[34px]">
          {title}
        </h1>
        {subtitle ? (
          <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground sm:text-[15px]">{subtitle}</p>
        ) : null}
      </div>
      {action}
    </div>
  );
}

/** Premium gradient banner used at the top of every module screen. */
export function PageBanner({
  title,
  subtitle,
  icon: Icon,
  badge,
  actions,
}: {
  title: string;
  subtitle: string;
  icon: LucideIcon;
  badge?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <section className="hero-surface relative overflow-hidden p-5 sm:p-7 lg:p-9">
      <div className="pointer-events-none absolute -top-24 -end-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -start-10 h-64 w-64 rounded-full bg-accent-pink/40 blur-3xl" />

      <div className="relative grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_auto]">
        <div className="min-w-0">
          <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-white/25 bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur">
            <Icon className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{title}</span>
          </div>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl lg:text-[34px]">
            {title}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-white/80 sm:text-[15px]">{subtitle}</p>
          {badge ? <div className="mt-5 flex flex-wrap items-center gap-3">{badge}</div> : null}
        </div>
        {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
      </div>
    </section>
  );
}