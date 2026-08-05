import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { History, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { promptsQuery } from "../queries";
import { EmptyState, PanelHeader, PanelSkeleton, relativeTime } from "../shared";

export function PromptHistoryPanel() {
  const { data, isPending } = useQuery(promptsQuery);
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const prompts = data?.data ?? [];
    const q = query.trim().toLowerCase();
    if (!q) return prompts;
    return prompts.filter(
      (p) =>
        p.content.toLowerCase().includes(q) ||
        (p.projectTitle ?? "").toLowerCase().includes(q) ||
        p.language.toLowerCase().includes(q),
    );
  }, [data, query]);

  if (isPending || !data) return <PanelSkeleton />;

  return (
    <div className="space-y-6">
      <PanelHeader
        title="Prompt History"
        description="Read-only ledger of every prompt processed by the engine."
        icon={History}
        source={data.source}
        actions={<Badge variant="outline">Read-only</Badge>}
      />
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search prompts, projects or languages"
          aria-label="Search prompt history"
          className="pl-9"
        />
      </div>
      {filtered.length === 0 ? (
        <EmptyState message="No prompts match this search." />
      ) : (
        <ScrollArea className="h-[60vh] rounded-xl border border-border/60 bg-surface/60">
          <ul className="divide-y divide-border/60">
            {filtered.map((prompt) => (
              <li key={prompt.id} className="p-4">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <Badge
                    variant="outline"
                    className={
                      prompt.role === "user"
                        ? "border-primary/50 text-primary"
                        : "border-success/40 text-success"
                    }
                  >
                    {prompt.role}
                  </Badge>
                  <span className="text-muted-foreground">{prompt.projectTitle ?? "No project"}</span>
                  <span className="text-muted-foreground">• {prompt.language}</span>
                  <span className="text-muted-foreground">• {prompt.tokens} tokens</span>
                  <span className="ml-auto text-muted-foreground">{relativeTime(prompt.createdAt)}</span>
                </div>
                <p className="mt-2 whitespace-pre-wrap break-words font-mono text-sm">
                  {prompt.content}
                </p>
                <p className="mt-2 text-[11px] text-muted-foreground">{prompt.model}</p>
              </li>
            ))}
          </ul>
        </ScrollArea>
      )}
    </div>
  );
}