import { useQuery } from "@tanstack/react-query";
import { Bug, ShieldAlert, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { issuesQuery } from "../queries";
import { EmptyState, PanelHeader, PanelSkeleton, StatCard } from "../shared";

export function ErrorDetectionPanel() {
  const { data, isPending } = useQuery(issuesQuery);
  if (isPending || !data) return <PanelSkeleton />;

  const issues = data.data;
  const critical = issues.filter((i) => i.severity === "critical" && i.count > 0);
  const total = issues.reduce((sum, i) => sum + i.count, 0);

  return (
    <div className="space-y-6">
      <PanelHeader
        title="Error Detection"
        description="Continuous scan for broken routes, buttons, APIs and permission gaps."
        icon={Bug}
        source={data.source}
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Open issues" value={String(total)} tone={total ? "warning" : "success"} />
        <StatCard
          label="Critical"
          value={String(critical.reduce((s, i) => s + i.count, 0))}
          tone="danger"
          icon={ShieldAlert}
        />
        <StatCard
          label="Clean checks"
          value={String(issues.filter((i) => i.count === 0).length)}
          tone="success"
          icon={ShieldCheck}
        />
      </div>
      {issues.length === 0 ? (
        <EmptyState message="No diagnostics recorded." />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {issues.map((issue) => (
            <article
              key={issue.id}
              className="rounded-xl border border-border/60 bg-surface/70 p-4 shadow-[var(--shadow-panel)]"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-sm font-semibold">{issue.label}</h2>
                  <p className="text-xs text-muted-foreground">{issue.category}</p>
                </div>
                <Badge
                  variant="outline"
                  className={
                    issue.count === 0
                      ? "border-success/40 text-success"
                      : issue.severity === "critical"
                        ? "border-destructive/50 text-destructive"
                        : "border-warning/40 text-warning"
                  }
                >
                  {issue.count} {issue.severity}
                </Badge>
              </div>
              <p className="mt-3 text-xs text-muted-foreground">
                {issue.detail ?? "No anomalies detected in the latest scan."}
              </p>
              {issue.projectTitle ? (
                <p className="mt-2 text-[11px] text-muted-foreground">
                  Project: {issue.projectTitle}
                </p>
              ) : null}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}