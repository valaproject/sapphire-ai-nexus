import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { KeyRound, Lock, Settings as SettingsIcon } from "lucide-react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { updateAiSetting } from "@/lib/ai/ai.functions";
import { useCan } from "@/lib/ai/useAiSession";
import { settingsQuery } from "../queries";
import { EmptyState, PanelHeader, PanelSkeleton } from "../shared";

export function SettingsPanel() {
  const queryClient = useQueryClient();
  const { data, isPending } = useQuery(settingsQuery);
  const canManage = useCan("ai.settings.manage");

  const mutation = useMutation({
    mutationFn: (input: { key: string; enabled: boolean }) => updateAiSetting({ data: input }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: settingsQuery.queryKey });
      toast.success("Setting updated");
    },
    onError: () => toast.error("Could not update setting"),
  });

  if (isPending || !data) return <PanelSkeleton />;
  const settings = data.data;

  return (
    <div className="space-y-6">
      <PanelHeader
        title="Settings"
        description="Engine behaviour flags. Locked entries are governed by platform policy."
        icon={SettingsIcon}
        source={data.source}
      />
      <section className="bento-card space-y-4 p-4 sm:p-5" aria-labelledby="demo-access-title">
        <div>
          <h2 id="demo-access-title" className="flex items-center gap-2 text-sm font-semibold">
            <KeyRound className="size-4 text-primary" />
            Super Admin Demo Login
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Demo reference only. These details do not change sign-in, permissions, or settings.
          </p>
        </div>
        <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
          <div className="min-w-0 border-t border-border/60 pt-3">
            <dt className="text-xs text-muted-foreground">Username</dt>
            <dd className="mt-1 break-all font-mono text-sm text-foreground">Softwarevala@admim.com</dd>
          </div>
          <div className="min-w-0 border-t border-border/60 pt-3">
            <dt className="text-xs text-muted-foreground">Password</dt>
            <dd className="mt-1 break-all font-mono text-sm text-foreground">softwarevala#123456</dd>
          </div>
          <div className="min-w-0 border-t border-border/60 pt-3">
            <dt className="text-xs text-muted-foreground">12-Digit License Key</dt>
            <dd className="mt-1 break-all font-mono text-sm text-foreground">2345-3456-4567</dd>
          </div>
          <div className="min-w-0 border-t border-border/60 pt-3">
            <dt className="text-xs text-muted-foreground">Backup Key</dt>
            <dd className="mt-1 break-all font-mono text-sm text-foreground">5678-2345-3456</dd>
          </div>
        </dl>
      </section>
      {settings.length === 0 ? (
        <EmptyState message="No settings available." />
      ) : (
        <ul className="space-y-3">
          {settings.map((setting) => (
            <li
              key={setting.id}
              className="flex items-start justify-between gap-4 rounded-xl border border-border/60 bg-surface/70 p-4 shadow-[var(--shadow-panel)]"
            >
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-sm font-semibold">{setting.label}</h2>
                  {setting.locked ? <Lock className="size-3 text-warning" /> : null}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{setting.description}</p>
              </div>
              <Switch
                checked={setting.enabled}
                disabled={setting.locked || mutation.isPending || !canManage}
                aria-label={setting.label}
                onCheckedChange={(enabled) => mutation.mutate({ key: setting.key, enabled })}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}