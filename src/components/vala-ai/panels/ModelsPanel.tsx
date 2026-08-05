import { useQuery } from "@tanstack/react-query";
import { Cpu } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { modelsQuery } from "../queries";
import { EmptyState, PanelHeader, PanelSkeleton, StatCard } from "../shared";

export function ModelsPanel() {
  const { data, isPending } = useQuery(modelsQuery);
  if (isPending || !data) return <PanelSkeleton />;

  const models = data.data;
  const totalRequests = models.reduce((s, m) => s + m.requests, 0);
  const avgLatency = models.length
    ? Math.round(models.reduce((s, m) => s + m.latencyMs, 0) / models.length)
    : 0;

  return (
    <div className="space-y-6">
      <PanelHeader
        title="AI Models"
        description="Routing pool used by the VALA AI command engine."
        icon={Cpu}
        source={data.source}
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Models" value={String(models.length)} />
        <StatCard label="Requests (30d)" value={totalRequests.toLocaleString()} tone="info" />
        <StatCard label="Avg. latency" value={`${avgLatency}ms`} tone="success" />
      </div>
      {models.length === 0 ? (
        <EmptyState message="No models registered." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {models.map((model) => (
            <article
              key={model.id}
              className="rounded-xl border border-border/60 bg-surface/70 p-4 shadow-[var(--shadow-panel)]"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-semibold">{model.name}</h2>
                  <p className="text-xs text-muted-foreground">{model.provider}</p>
                </div>
                <Badge
                  variant="outline"
                  className={
                    model.status === "active"
                      ? "border-success/40 text-success"
                      : "border-border text-muted-foreground"
                  }
                >
                  {model.status}
                </Badge>
              </div>
              <dl className="mt-4 grid grid-cols-2 gap-3 text-xs">
                <div>
                  <dt className="text-muted-foreground">Requests</dt>
                  <dd className="font-semibold">{model.requests.toLocaleString()}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Latency</dt>
                  <dd className="font-semibold">{model.latencyMs}ms</dd>
                </div>
              </dl>
              <div className="mt-4">
                <div className="mb-1 flex justify-between text-[11px] text-muted-foreground">
                  <span>Load</span>
                  <span>{model.load}%</span>
                </div>
                <Progress value={model.load} />
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}