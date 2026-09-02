import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, RotateCcw, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { rollbackAiSnapshot } from "@/lib/ai/ai.functions";
import { useCan } from "@/lib/ai/useAiSession";
import { snapshotsQuery } from "../queries";
import { EmptyState, PanelHeader, PanelSkeleton, relativeTime } from "../shared";
import type { AiSnapshot } from "@/lib/ai/types";

export function RollbackPanel() {
  const queryClient = useQueryClient();
  const { data, isPending } = useQuery(snapshotsQuery);
  const [target, setTarget] = useState<AiSnapshot | null>(null);
  const canRollback = useCan("ai.rollback.execute");

  const mutation = useMutation({
    mutationFn: (snapshotId: string) => rollbackAiSnapshot({ data: { snapshotId } }),
    onSuccess: () => {
      toast.success(`Rolled back to “${target?.label ?? "snapshot"}”`);
      setTarget(null);
      void queryClient.invalidateQueries({ queryKey: ["ai"] });
    },
    onError: () => toast.error("Rollback failed — snapshot unavailable"),
  });

  if (isPending || !data) return <PanelSkeleton />;
  const snapshots = data.data;

  return (
    <div className="space-y-6">
      <PanelHeader
        title="Rollback Trigger"
        description="Restore the platform to any verified snapshot."
        icon={RotateCcw}
        source={data.source}
      />
      {snapshots.length === 0 ? (
        <EmptyState message="No snapshots captured yet." />
      ) : (
        <ul className="space-y-3">
          {snapshots.map((snapshot) => (
            <li
              key={snapshot.id}
              className="flex flex-col gap-3 rounded-xl border border-border/60 bg-surface/70 p-4 shadow-[var(--shadow-panel)] sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-sm font-semibold">{snapshot.label}</h2>
                  {snapshot.stable ? (
                    <Badge variant="outline" className="gap-1 border-success/40 text-success">
                      <ShieldCheck className="size-3" /> stable
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="border-warning/40 text-warning">
                      unverified
                    </Badge>
                  )}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {snapshot.projectTitle ?? "Platform-wide"} • {relativeTime(snapshot.createdAt)} •{" "}
                  {snapshot.sizeKb.toLocaleString()} KB
                </p>
              </div>
              <Button variant="outline" size="sm" disabled={!canRollback} onClick={() => setTarget(snapshot)}>
                <RotateCcw className="mr-2 size-4" />
                Rollback
              </Button>
            </li>
          ))}
        </ul>
      )}

      <AlertDialog open={target !== null} onOpenChange={(open) => !open && setTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm rollback</AlertDialogTitle>
            <AlertDialogDescription>
              This restores the platform to “{target?.label}”. All changes made after this snapshot
              will be reverted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(event) => {
                event.preventDefault();
                if (target) mutation.mutate(target.id);
              }}
              disabled={mutation.isPending || !canRollback}
            >
              {mutation.isPending ? <Loader2 className="mr-2 size-4 animate-spin" /> : null}
              Confirm rollback
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}