import { useQuery } from "@tanstack/react-query";
import { FolderOpen, Globe, Layers, Rocket } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { projectsQuery } from "../queries";
import { EmptyState, PanelHeader, PanelSkeleton, relativeTime, StatCard } from "../shared";

export function ActiveProjectPanel() {
  const { data, isPending } = useQuery(projectsQuery);
  if (isPending || !data) return <PanelSkeleton />;

  const projects = data.data;
  const active = projects.filter((p) => p.status === "active").length;
  const building = projects.filter((p) => p.status === "building").length;

  return (
    <div className="space-y-6">
      <PanelHeader
        title="Active Projects"
        description="Projects currently governed by the VALA AI engine."
        icon={FolderOpen}
        source={data.source}
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total projects" value={String(projects.length)} icon={Layers} />
        <StatCard label="Active" value={String(active)} tone="success" icon={Rocket} />
        <StatCard label="Building" value={String(building)} tone="warning" icon={Globe} />
      </div>
      {projects.length === 0 ? (
        <EmptyState message="No projects connected yet." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {projects.map((project) => (
            <article
              key={project.id}
              className="rounded-xl border border-border/60 bg-surface/70 p-4 shadow-[var(--shadow-panel)] transition-colors hover:border-primary/50"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-semibold">{project.title}</h2>
                  <p className="mt-1 text-xs text-muted-foreground">{project.stack}</p>
                </div>
                <Badge
                  variant="outline"
                  className={
                    project.status === "active"
                      ? "border-success/40 text-success"
                      : project.status === "building"
                        ? "border-warning/40 text-warning"
                        : "border-border text-muted-foreground"
                  }
                >
                  {project.status}
                </Badge>
              </div>
              <dl className="mt-4 space-y-1 text-xs text-muted-foreground">
                <div className="flex justify-between gap-3">
                  <dt>Endpoint</dt>
                  <dd className="truncate text-foreground">{project.url ?? "—"}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt>Last deploy</dt>
                  <dd className="text-foreground">{relativeTime(project.lastDeploy)}</dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}