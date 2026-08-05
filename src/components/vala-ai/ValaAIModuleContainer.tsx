import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { ValaAISidebar, VALA_AI_SECTIONS, type ValaAISection } from "./ValaAISidebar";
import { ValaAICommandCenter } from "./ValaAICommandCenter";
import { ActiveProjectPanel } from "./panels/ActiveProjectPanel";
import { PromptHistoryPanel } from "./panels/PromptHistoryPanel";
import { ExecutionLogsPanel } from "./panels/ExecutionLogsPanel";
import { ErrorDetectionPanel } from "./panels/ErrorDetectionPanel";
import { RollbackPanel } from "./panels/RollbackPanel";
import { LockStatusPanel } from "./panels/LockStatusPanel";
import { ModelsPanel } from "./panels/ModelsPanel";
import { CreditsPanel } from "./panels/CreditsPanel";
import { SettingsPanel } from "./panels/SettingsPanel";

function renderSection(section: ValaAISection) {
  switch (section) {
    case "command-center":
      return <ValaAICommandCenter />;
    case "active-project":
      return <ActiveProjectPanel />;
    case "prompt-history":
      return <PromptHistoryPanel />;
    case "execution-logs":
      return <ExecutionLogsPanel />;
    case "error-detection":
      return <ErrorDetectionPanel />;
    case "rollback":
      return <RollbackPanel />;
    case "lock-status":
      return <LockStatusPanel />;
    case "models":
      return <ModelsPanel />;
    case "credits":
      return <CreditsPanel />;
    case "settings":
      return <SettingsPanel />;
  }
}

export function ValaAIModuleContainer() {
  const [section, setSection] = useState<ValaAISection>("command-center");
  const [mobileOpen, setMobileOpen] = useState(false);
  const current = VALA_AI_SECTIONS.find((s) => s.id === section);
  const isCommandCenter = section === "command-center";

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background text-foreground">
      <aside className="hidden w-64 shrink-0 lg:block">
        <ValaAISidebar activeSection={section} onSectionChange={setSection} />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center gap-3 border-b border-border bg-surface px-4 py-3 lg:hidden">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" aria-label="Open VALA AI navigation">
                <Menu className="size-4" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-64 p-0">
              <SheetTitle className="sr-only">VALA AI navigation</SheetTitle>
              <ValaAISidebar
                activeSection={section}
                onSectionChange={(next) => {
                  setSection(next);
                  setMobileOpen(false);
                }}
              />
            </SheetContent>
          </Sheet>
          <span className="text-sm font-semibold">{current?.label}</span>
        </div>

        <main className="min-h-0 flex-1 overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={section}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              className={
                isCommandCenter ? "h-full" : "h-full overflow-y-auto px-4 py-6 sm:px-6 lg:px-8"
              }
            >
              {renderSection(section)}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}