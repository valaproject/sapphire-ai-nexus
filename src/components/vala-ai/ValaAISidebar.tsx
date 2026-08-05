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

export const VALA_AI_SECTIONS: {
  id: ValaAISection;
  label: string;
  icon: React.ElementType;
  badge?: string;
}[] = [
  { id: "command-center", label: "Command Center", icon: Terminal, badge: "CORE" },
  { id: "active-project", label: "Active Project", icon: FolderOpen },
  { id: "prompt-history", label: "Prompt History", icon: History, badge: "Read-Only" },
  { id: "execution-logs", label: "Execution Logs", icon: FileText },
  { id: "error-detection", label: "Error Detection", icon: Bug },
  { id: "rollback", label: "Rollback Trigger", icon: RotateCcw },
  { id: "lock-status", label: "Lock Status", icon: Lock },
  { id: "models", label: "AI Models", icon: Cpu },
  { id: "credits", label: "Credits", icon: Wallet },
  { id: "settings", label: "Settings", icon: SettingsIcon, badge: "Limited" },
];

export function ValaAISidebar({
  activeSection,
  onSectionChange,
}: {
  activeSection: ValaAISection;
  onSectionChange: (section: ValaAISection) => void;
}) {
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
          <p className="text-[11px] text-muted-foreground">Software Vala Module</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-2">
        {VALA_AI_SECTIONS.map((item) => {
          const isActive = activeSection === item.id;
          const Icon = item.icon;
          return (
            <motion.button
              key={item.id}
              type="button"
              onClick={() => onSectionChange(item.id)}
              whileHover={{ x: 2 }}
              whileTap={{ scale: 0.98 }}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                isActive
                  ? "bg-sidebar-primary text-sidebar-primary-foreground"
                  : "text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground",
              )}
            >
              <Icon className={cn("size-4", isActive ? "" : "text-info")} />
              <span className="flex-1 text-left">{item.label}</span>
              {item.badge ? (
                <span className="rounded bg-primary/30 px-1.5 py-0.5 text-[10px] text-sidebar-foreground/80">
                  {item.badge}
                </span>
              ) : null}
            </motion.button>
          );
        })}
      </nav>

      <div className="border-t border-sidebar-border p-3 text-[11px] text-muted-foreground">
        Text-only command engine • v1.0
      </div>
    </div>
  );
}