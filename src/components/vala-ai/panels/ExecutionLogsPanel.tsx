import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, CheckCircle2, FileText, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { logsQuery } from "../queries";
import { EmptyState, PanelHeader, PanelSkeleton, relativeTime, StatCard } from "../shared";

type Filter = "all" | "success" | "warning" | "error";

export function ExecutionLogsPanel() {
  const { data, isPending } = useQuery(logsQuery);
  const [filter, setFilter] = useState<Filter>("all");

  const logs = data?.data ?? [];
  const filtered = useMemo(
    () => (filter === "all" ? logs : logs.filter((l) => l.status === filter)),
    [logs, filter],
  );

  if (isPending || !data) return <PanelSkeleton />;

  const avg = logs.length
    ? Math.round(logs.reduce((sum, l) => sum + l.durationMs, 0) / logs.length)
    : 0;

  return (
    <div className="space-y-6">
      <PanelHeader
        title="Execution Logs"
        description="Every command executed against the platform, with latency and outcome."
        icon={FileText}
        source={data.source}
      />
      <div className="grid gap-4 sm:grid-cols-4">
        <StatCard label="Total" value={String(logs.length)} />
        <StatCard
          label="Successful"
          value={String(logs.filter((l) => l.status === "success").length)}
          tone="success"
        />
        <StatCard
          label="Failed"
          value={String(logs.filter((l) => l.status === "error").length)}
          tone="danger"
        />
        <StatCard label="Avg. latency" value={`${avg}ms`} tone="info" />
      </div>

      <div className="flex flex-wrap gap-2">
        {(["all", "success", "warning", "error"] as Filter[]).map((value) => (
          <Button
            key={value}
            size="sm"
            variant={filter === value ? "default" : "outline"}
            onClick={() => setFilter(value)}
            className="capitalize"
          >
            {value}
          </Button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState message="No log entries for this filter." />
      ) : (
        <ScrollArea className="h-[55vh] rounded-xl border border-border/60 bg-surface/60">
          <ul className="divide-y divide-border/60">
            {filtered.map((log) => (
              <li key={log.id} className="flex items-center gap-3 p-3 text-sm">
                {log.status === "success" ? (
                  <CheckCircle2 className="size-4 shrink-0 text-success" />
                ) : log.status === "error" ? (
                  <XCircle className="size-4 shrink-0 text-destructive" />
                ) : (
                  <AlertTriangle className="size-4 shrink-0 text-warning" />
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate font-mono">{log.command}</p>
                  <p className="text-xs text-muted-foreground">
                    {log.projectTitle ?? "No project"} • {relativeTime(log.createdAt)}
                  </p>
                </div>
                <span
                  className={cn(
                    "shrink-0 text-xs",
                    log.durationMs > 2000 ? "text-warning" : "text-muted-foreground",
                  )}
                >
                  {log.durationMs}ms
                </span>
              </li>
            ))}
          </ul>
        </ScrollArea>
      )}
    </div>
  );
}