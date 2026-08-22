import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Lock, ShieldCheck, Unlock } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { updateAiLockState } from "@/lib/ai/ai.functions";
import { useCan } from "@/lib/ai/useAiSession";
import { lockQuery } from "../queries";
import { PanelHeader, PanelSkeleton, relativeTime } from "../shared";

export function LockStatusPanel() {
  const queryClient = useQueryClient();
  const { data, isPending } = useQuery(lockQuery);
  const canManage = useCan("ai.lock.manage");

  const mutation = useMutation({
    mutationFn: (locked: boolean) => updateAiLockState({ data: { locked } }),
    onSuccess: (result) => {
      queryClient.setQueryData(lockQuery.queryKey, result);
      toast.success(result.data.locked ? "Lock re-armed" : "Lock disabled");
    },
    onError: () => toast.error("Could not update lock state"),
  });

  if (isPending || !data) return <PanelSkeleton />;
  const lock = data.data;

  return (
    <div className="space-y-6">
      <PanelHeader
        title="Lock Status"
        description="Global write protection for AI-driven platform changes."
        icon={Lock}
        source={data.source}
      />
      <div className="rounded-xl border border-border/60 bg-surface/70 p-6 text-center shadow-[var(--shadow-panel)]">
        <div
          className={`mx-auto flex size-16 items-center justify-center rounded-2xl ${
            lock.locked ? "bg-success/15 text-success" : "bg-destructive/15 text-destructive"
          }`}
        >
          {lock.locked ? <Lock className="size-8" /> : <Unlock className="size-8" />}
        </div>
        <h2 className="mt-4 text-xl font-bold">
          {lock.locked ? "LOCK ACTIVE" : "LOCK DISABLED"}
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {lock.reason ?? "All destructive actions require explicit operator confirmation."}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Last changed {relativeTime(lock.updatedAt)} by {lock.changedBy ?? "system"}
        </p>
        <Button
          className="mt-5"
          variant={lock.locked ? "destructive" : "default"}
          disabled={mutation.isPending || !canManage}
          title={canManage ? undefined : "Administrator role required"}
          onClick={() => mutation.mutate(!lock.locked)}
        >
          {lock.locked ? "Disable lock" : "Re-arm lock"}
        </Button>
      </div>
      <div className="flex items-start gap-3 rounded-lg border border-warning/30 bg-warning/10 p-4 text-sm">
        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-warning" />
        <p className="text-muted-foreground">
          With the lock disabled, VALA AI can apply structural changes without a second
          confirmation. Re-arm as soon as maintenance completes.
        </p>
      </div>
    </div>
  );
}