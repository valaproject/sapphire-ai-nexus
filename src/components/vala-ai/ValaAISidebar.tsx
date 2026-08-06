import { Link, useRouterState } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  Bug,
  Cpu,
  FileText,
  FolderOpen,
  History,
  Lock,
  RotateCcw,
  Settings as SettingsIcon,
  Sparkles,
  Terminal,
  Wallet,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type ValaAISection =
  | "command-center"
  | "active-project"
  | "prompt-history"
  | "execution-logs"
  | "error-detection"
  | "rollback"
  | "lock-status"
  | "models"
  | "credits"
  | "settings";

export const VALA_AI_SECTIONS = [
  {
    id: "command-center",
    path: "/",
    label: "Command Center",
    icon: Terminal,
    badge: "CORE",
  },
  { id: "active-project", path: "/projects", label: "Active Project", icon: FolderOpen },
  {
    id: "prompt-history",
    path: "/prompts",
    label: "Prompt History",
    icon: History,
    badge: "Read-Only",
  },
  { id: "execution-logs", path: "/logs", label: "Execution Logs", icon: FileText },
  { id: "error-detection", path: "/errors", label: "Error Detection", icon: Bug },
  { id: "rollback", path: "/rollback", label: "Rollback Trigger", icon: RotateCcw },
  { id: "lock-status", path: "/lock", label: "Lock Status", icon: Lock },
  { id: "models", path: "/models", label: "AI Models", icon: Cpu },
  { id: "credits", path: "/credits", label: "Credits", icon: Wallet },
  { id: "settings", path: "/settings", label: "Settings", icon: SettingsIcon, badge: "Limited" },
] as const satisfies readonly {
  id: ValaAISection;
  path: string;
  label: string;
  icon: React.ElementType;
  badge?: string;
}[];

export function useActiveValaSection(): (typeof VALA_AI_SECTIONS)[number] {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
    VALA_AI_SECTIONS.find((s) => s.path !== "/" && pathname.startsWith(s.path)) ??
    VALA_AI_SECTIONS[0]
  );
}

export function ValaAISidebar({ onNavigate }: { onNavigate?: () => void }) {
  const active = useActiveValaSection();

  return (
    <div
      className="flex h-full w-full flex-col border-r border-sidebar-border"
      style={{ background: "var(--gradient-sidebar)" }}
    >
      <div className="flex items-center gap-3 border-b border-sidebar-border px-4 py-4">
        <div
          className="flex size-10 items-center justify-center rounded-xl"
          style={{ background: "var(--gradient-accent)" }}
        >
          <Sparkles className="size-5 text-primary-foreground" />
        </div>
        <div className="leading-tight">
          <p className="text-sm font-semibold text-sidebar-foreground">VALA AI</p>
          <p className="text-xs text-muted-foreground">Software Vala Module</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-2">
        {VALA_AI_SECTIONS.map((item) => {
          const isActive = active.id === item.id;
          const Icon = item.icon;
          return (
            <motion.div key={item.id} whileHover={{ x: 2 }} whileTap={{ scale: 0.98 }}>
              <Link
                to={item.path}
                onClick={onNavigate}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring",
                  isActive
                    ? "bg-sidebar-primary text-sidebar-primary-foreground"
                    : "text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground",
                )}
              >
                <Icon className={cn("size-4", isActive ? "" : "text-info")} />
                <span className="flex-1 text-left">{item.label}</span>
                {"badge" in item && item.badge ? (
                  <span className="rounded bg-primary/30 px-1.5 py-0.5 text-xs text-sidebar-foreground/80">
                    {item.badge}
                  </span>
                ) : null}
              </Link>
            </motion.div>
          );
        })}
      </nav>

      <div className="border-t border-sidebar-border p-3 text-xs text-muted-foreground">
        Text-only command engine • v1.0
      </div>
    </div>
  );
}
