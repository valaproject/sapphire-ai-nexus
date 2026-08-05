import { useQuery } from "@tanstack/react-query";
import { ArrowDownRight, ArrowUpRight, Wallet } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { creditsQuery } from "../queries";
import { formatMoney, PanelHeader, PanelSkeleton, relativeTime, StatCard } from "../shared";

export function CreditsPanel() {
  const { data, isPending } = useQuery(creditsQuery);
  if (isPending || !data) return <PanelSkeleton />;

  const credits = data.data;
  const low = credits.balance <= credits.lowBalanceThreshold;

  return (
    <div className="space-y-6">
      <PanelHeader
        title="Credits"
        description="AI spend, runway and transaction ledger."
        icon={Wallet}
        source={data.source}
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Balance"
          value={formatMoney(credits.balance)}
          tone={low ? "danger" : "success"}
        />
        <StatCard label="Today" value={formatMoney(credits.todayUsage)} tone="info" />
        <StatCard label="This month" value={formatMoney(credits.monthUsage)} />
        <StatCard
          label="Runway"
          value={`${credits.runwayDays} days`}
          tone={credits.runwayDays < 14 ? "warning" : "success"}
        />
      </div>

      <section className="rounded-xl border border-border/60 bg-surface/70 p-4 shadow-[var(--shadow-panel)]">
        <h2 className="text-sm font-semibold">Usage breakdown</h2>
        <div className="mt-4 space-y-4">
          {credits.usage.map((row) => (
            <div key={row.service}>
              <div className="mb-1 flex justify-between text-xs">
                <span className="text-muted-foreground">{row.service}</span>
                <span>
                  {formatMoney(row.amount)} • {row.percent}%
                </span>
              </div>
              <Progress value={row.percent} />
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-border/60 bg-surface/70 shadow-[var(--shadow-panel)]">
        <h2 className="border-b border-border/60 p-4 text-sm font-semibold">Transactions</h2>
        <ScrollArea className="h-72">
          <ul className="divide-y divide-border/60">
            {credits.transactions.map((tx) => (
              <li key={tx.id} className="flex items-center gap-3 p-3 text-sm">
                {tx.amount >= 0 ? (
                  <ArrowUpRight className="size-4 shrink-0 text-success" />
                ) : (
                  <ArrowDownRight className="size-4 shrink-0 text-destructive" />
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate">{tx.description}</p>
                  <p className="text-xs text-muted-foreground">
                    {tx.reference} • {relativeTime(tx.createdAt)}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className={cn("font-medium", tx.amount >= 0 ? "text-success" : "text-destructive")}>
                    {formatMoney(tx.amount)}
                  </p>
                  <p className="text-xs text-muted-foreground">{formatMoney(tx.balance)}</p>
                </div>
              </li>
            ))}
          </ul>
        </ScrollArea>
      </section>
    </div>
  );
}