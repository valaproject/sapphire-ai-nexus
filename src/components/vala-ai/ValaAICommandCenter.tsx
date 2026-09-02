import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Activity,
  AlertTriangle,
  Bug,
  CheckCircle2,
  Clock,
  History,
  Loader2,
  Lock,
  RotateCcw,
  Shield,
  Terminal,
  Unlock,
  XCircle,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useCan } from "@/lib/ai/useAiSession";
import { issuesQuery, lockQuery, logsQuery, projectsQuery } from "./queries";
import { logAiExecution, saveAiPrompt, updateAiLockState } from "@/lib/ai/ai.functions";
import { relativeTime, SourceBadge } from "./shared";
import type { AiExecutionLog } from "@/lib/ai/types";

type Message = {
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: string;
  status?: "pending" | "executing" | "success" | "error";
};

const detectLanguage = (text: string) => {
  if (/[\u0900-\u097F]/.test(text)) return "Hindi";
  if (/[\u0600-\u06FF]/.test(text)) return "Arabic";
  if (/[\u4e00-\u9fff]/.test(text)) return "Chinese";
  return "English";
};

const estimateTokens = (text: string) => Math.max(1, Math.round(text.length / 4));

export function ValaAICommandCenter() {
  const queryClient = useQueryClient();
  const projects = useQuery(projectsQuery);
  const lock = useQuery(lockQuery);
  const issues = useQuery(issuesQuery);
  const logs = useQuery(logsQuery);

  const [activeProject, setActiveProject] = useState<string>("none");
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [sessionLogs, setSessionLogs] = useState<AiExecutionLog[]>([]);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "system",
      content:
        "VALA AI COMMAND CENTER INITIALIZED\n\nTEXT-ONLY COMMAND SYSTEM ACTIVE\n• Type structured prompts for execution\n• No media inputs allowed\n• All changes require confirmation\n\nReady for commands.",
      timestamp: new Date().toISOString(),
      status: "success",
    },
  ]);

  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const isLocked = lock.data?.data.locked ?? true;

  const lockMutation = useMutation({
    mutationFn: (locked: boolean) => updateAiLockState({ data: { locked } }),
    onSuccess: (result) => {
      queryClient.setQueryData(lockQuery.queryKey, result);
      toast.success(result.data.locked ? "Lock re-armed" : "Lock disabled — changes are live");
    },
    onError: () => toast.error("Could not update lock state"),
  });

  const combinedLogs = [...sessionLogs, ...(logs.data?.data ?? [])].slice(0, 50);

  const runCommand = async (command: string) => {
    const startedAt = Date.now();
    const language = detectLanguage(command);
    const projectTitle = activeProject === "none" ? null : activeProject;
    const context = `VALA AI CORE ENGINE | Project: ${projectTitle ?? "None"} | Mode: TEXT-ONLY COMMAND | Lock: ${
      isLocked ? "ACTIVE" : "UNLOCKED"
    }`;

    const history = messages
      .filter((m) => m.role !== "system")
      .map((m) => ({ role: m.role as "user" | "assistant", content: m.content }));

    let assistantContent = "";
    let status: "success" | "error" = "success";

    try {
      const response = await fetch("/api/vala-ai-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...history, { role: "user", content: command }],
          userRole: "system_admin",
          context,
        }),
      });

      if (!response.ok || !response.body) {
        const detail = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(detail?.error ?? "Command execution failed");
      }

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "", timestamp: new Date().toISOString(), status: "executing" },
      ]);

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        let idx: number;
        while ((idx = buffer.indexOf("\n")) !== -1) {
          let line = buffer.slice(0, idx);
          buffer = buffer.slice(idx + 1);
          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (!line.startsWith("data: ")) continue;
          const payload = line.slice(6).trim();
          if (payload === "[DONE]") continue;
          try {
            const parsed = JSON.parse(payload);
            const delta = parsed.choices?.[0]?.delta?.content;
            if (typeof delta === "string" && delta.length > 0) {
              assistantContent += delta;
              setMessages((prev) => {
                const next = [...prev];
                next[next.length - 1] = {
                  role: "assistant",
                  content: assistantContent,
                  timestamp: new Date().toISOString(),
                  status: "executing",
                };
                return next;
              });
            }
          } catch {
            /* partial SSE frame */
          }
        }
      }

      setMessages((prev) => {
        const next = [...prev];
        const last = next[next.length - 1];
        if (last) next[next.length - 1] = { ...last, status: "success" };
        return next;
      });
    } catch (error) {
      status = "error";
      const message = error instanceof Error ? error.message : "Command execution failed";
      toast.error(message);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `ERROR: ${message}`,
          timestamp: new Date().toISOString(),
          status: "error",
        },
      ]);
    }

    const durationMs = Date.now() - startedAt;

    try {
      const [logResult] = await Promise.all([
        logAiExecution({
          data: {
            command: command.slice(0, 120),
            status,
            durationMs,
            projectTitle,
          },
        }),
        saveAiPrompt({
          data: {
            role: "user",
            content: command,
            language,
            model: "openai/gpt-5.6-sol",
            tokens: estimateTokens(command),
            projectTitle,
          },
        }),
        assistantContent
          ? saveAiPrompt({
              data: {
                role: "assistant",
                content: assistantContent,
                language,
                model: "openai/gpt-5.6-sol",
                tokens: estimateTokens(assistantContent),
                projectTitle,
              },
            })
          : Promise.resolve(null),
      ]);
      setSessionLogs((prev) => [logResult.data, ...prev].slice(0, 50));
      void queryClient.invalidateQueries({ queryKey: ["ai", "prompts"] });
    } catch {
      toast.error("Execution recorded locally — persistence unavailable");
    }
  };

  const handleExecute = async () => {
    const command = input.trim();
    if (!command || isStreaming) return;
    setInput("");
    setMessages((prev) => [
      ...prev,
      { role: "user", content: command, timestamp: new Date().toISOString(), status: "pending" },
    ]);
    setIsStreaming(true);
    await runCommand(command);
    setIsStreaming(false);
    inputRef.current?.focus();
  };

  const handleRollback = () => {
    setMessages((prev) => [
      ...prev,
      {
        role: "system",
        content: "ROLLBACK REQUESTED\nOpen the Rollback Trigger panel to select a snapshot.",
        timestamp: new Date().toISOString(),
        status: "pending",
      },
    ]);
    toast.info("Select a snapshot in the Rollback Trigger panel");
  };

  const canExecute = useCan("ai.execute");
  const canManageLock = useCan("ai.lock.manage");
  const canRollback = useCan("ai.rollback.view");

  const detected = issues.data?.data ?? [];

  return (
    <div className="flex h-full min-h-0 flex-col xl:flex-row">
      <div className="flex min-h-0 flex-1 flex-col">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-surface px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Terminal className="size-5 text-primary" />
            <span className="text-base font-bold sm:text-lg">VALA AI COMMAND CENTER</span>
            <span className="rounded bg-primary px-2 py-0.5 text-[10px] font-semibold text-primary-foreground">
              TEXT-ONLY
            </span>
          </div>
          <div className="flex items-center gap-2">
            {lock.data ? <SourceBadge source={lock.data.source} /> : null}
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={lockMutation.isPending || !canManageLock}
              onClick={() => lockMutation.mutate(!isLocked)}
              className={cn(
                "gap-2 border-border/70",
                isLocked ? "text-success" : "text-destructive",
              )}
            >
              {isLocked ? <Lock className="size-4" /> : <Unlock className="size-4" />}
              {isLocked ? "LOCKED" : "UNLOCKED"}
            </Button>
            <Button size="sm" variant="ghost" className="text-warning" onClick={handleRollback} disabled={!canRollback}>
              <RotateCcw className="mr-1 size-4" />
              Rollback
            </Button>
          </div>
        </header>

        <div className="flex flex-wrap items-center gap-3 border-b border-border bg-primary/10 px-4 py-2 sm:px-6">
          <span className="text-xs font-medium text-muted-foreground">ACTIVE PROJECT</span>
          <Select value={activeProject} onValueChange={setActiveProject}>
            <SelectTrigger className="h-8 w-56 bg-transparent text-sm">
              <SelectValue placeholder="None selected" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">None selected</SelectItem>
              {(projects.data?.data ?? []).map((p) => (
                <SelectItem key={p.id} value={p.title}>
                  {p.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <ScrollArea className="min-h-0 flex-1 px-4 py-4 sm:px-6">
          <div className="space-y-3 font-mono text-sm">
            {messages.map((msg, i) => (
              <div
                key={`${msg.timestamp}-${i}`}
                className={cn(
                  "rounded-lg p-3",
                  msg.role === "system" && "border-l-4 border-primary bg-primary/10",
                  msg.role === "user" && "bg-foreground/5 sm:ml-8",
                  msg.role === "assistant" && "bg-success/10 sm:mr-8",
                )}
              >
                <div className="flex items-start gap-2">
                  {msg.role === "system" ? (
                    <Terminal className="mt-0.5 size-4 shrink-0 text-primary" />
                  ) : null}
                  {msg.role === "user" ? (
                    <span className="shrink-0 rounded bg-primary px-1.5 py-0.5 text-[10px] text-primary-foreground">
                      CMD
                    </span>
                  ) : null}
                  {msg.role === "assistant" ? (
                    <span className="shrink-0">
                      {msg.status === "executing" ? (
                        <Loader2 className="size-4 animate-spin text-warning" />
                      ) : msg.status === "error" ? (
                        <XCircle className="size-4 text-destructive" />
                      ) : (
                        <CheckCircle2 className="size-4 text-success" />
                      )}
                    </span>
                  ) : null}
                  <div className="flex-1 whitespace-pre-wrap break-words">
                    {msg.content ||
                      (msg.status === "executing" ? "Executing command…" : "")}
                  </div>
                </div>
                <div className="mt-1 text-[11px] opacity-50">
                  {new Date(msg.timestamp).toLocaleTimeString()}
                </div>
              </div>
            ))}
            <div ref={endRef} />
          </div>
        </ScrollArea>

        <div className="border-t border-border bg-surface p-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void handleExecute();
                }
              }}
              rows={2}
              disabled={!canExecute}
              placeholder={canExecute ? "Enter command… (TEXT ONLY — no media inputs)" : "Read-only role — command execution is not permitted"}
              aria-label="Command input"
              className="w-full flex-1 resize-none rounded-lg border border-border bg-foreground/5 px-4 py-3 font-mono text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            <Button
              onClick={() => void handleExecute()}
              disabled={isStreaming || !input.trim() || !canExecute}
              className="sm:h-auto sm:px-6"
            >
              {isStreaming ? (
                <Loader2 className="size-5 animate-spin" />
              ) : (
                <>
                  <Zap className="mr-2 size-5" />
                  EXECUTE
                </>
              )}
            </Button>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
            <span>Enter to execute</span>
            <span className="hidden sm:inline">|</span>
            <span>Shift + Enter for newline</span>
            <span className="hidden sm:inline">|</span>
            <span className="flex items-center gap-1">
              <Shield className="size-3" />
              {isLocked ? "Lock active — changes require approval" : "Caution: lock disabled"}
            </span>
          </div>
        </div>
      </div>

      <aside className="flex w-full shrink-0 flex-col border-t border-border bg-surface xl:w-80 xl:border-l xl:border-t-0">
        <section className="border-b border-border p-4">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold">
            <History className="size-4 text-primary" />
            Execution Logs
          </h2>
          <ScrollArea className="h-48">
            <div className="space-y-2 pr-2">
              {combinedLogs.length === 0 ? (
                <p className="text-xs text-muted-foreground">No executions yet</p>
              ) : (
                combinedLogs.map((log) => (
                  <div key={log.id} className="rounded bg-foreground/5 p-2 text-xs">
                    <div className="flex items-center gap-2">
                      {log.status === "success" ? (
                        <CheckCircle2 className="size-3 text-success" />
                      ) : log.status === "error" ? (
                        <XCircle className="size-3 text-destructive" />
                      ) : (
                        <AlertTriangle className="size-3 text-warning" />
                      )}
                      <span className="truncate">{log.command}</span>
                    </div>
                    <div className="mt-1 flex justify-between text-muted-foreground">
                      <span>{relativeTime(log.createdAt)}</span>
                      <span>{log.durationMs}ms</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </ScrollArea>
        </section>

        <section className="border-b border-border p-4">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold">
            <Bug className="size-4 text-destructive" />
            Error Detection
          </h2>
          <div className="space-y-2 text-xs">
            {detected.map((issue) => (
              <div
                key={issue.id}
                className={cn(
                  "flex items-center justify-between rounded p-2",
                  issue.count === 0 ? "bg-success/10" : "bg-warning/10",
                )}
              >
                <span className="text-muted-foreground">{issue.label}</span>
                <span className={issue.count === 0 ? "text-success" : "text-warning"}>
                  {issue.count}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="p-4">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold">
            <Activity className="size-4 text-success" />
            System Status
          </h2>
          <dl className="space-y-2 text-xs">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">AI Engine</dt>
              <dd className="flex items-center gap-1 text-success">
                <span className="size-2 animate-pulse rounded-full bg-success" />
                ONLINE
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Avg. Latency</dt>
              <dd className="flex items-center gap-1">
                <Clock className="size-3" />
                {combinedLogs.length
                  ? `${Math.round(
                      combinedLogs.reduce((s, l) => s + l.durationMs, 0) / combinedLogs.length,
                    )}ms`
                  : "—"}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Lock Status</dt>
              <dd className={isLocked ? "text-success" : "text-warning"}>
                {isLocked ? "ACTIVE" : "DISABLED"}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Mode</dt>
              <dd className="text-primary">TEXT-ONLY</dd>
            </div>
          </dl>
        </section>
      </aside>
    </div>
  );
}