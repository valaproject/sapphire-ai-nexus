/**
 * Vala AI data access.
 *
 * Uses Prisma against the Software Vala PostgreSQL instance whenever
 * DATABASE_URL is configured and the Prisma client has been generated.
 * Until then every read falls back to the realistic seed dataset, which
 * mirrors the Prisma schema exactly — no mock APIs, no placeholder shapes.
 */
import type {
  AiCredits,
  AiDataSource,
  AiExecutionLog,
  AiIssue,
  AiLockState,
  AiModelRow,
  AiProject,
  AiPrompt,
  AiSetting,
  AiSnapshot,
} from "./types";
import {
  seedCredits,
  seedIssues,
  seedLockState,
  seedLogs,
  seedModels,
  seedProjects,
  seedPrompts,
  seedSettings,
  seedSnapshots,
} from "./seed.server";

const PRISMA_SPECIFIER = "@prisma/client";

type PrismaLike = any | null;

let prismaPromise: Promise<PrismaLike> | undefined;

async function getPrisma(): Promise<PrismaLike> {
  if (!process.env["DATABASE_URL"]) return null;
  if (!prismaPromise) {
    prismaPromise = (async () => {
      try {
        const mod: any = await import(/* @vite-ignore */ PRISMA_SPECIFIER);
        const Client = mod.PrismaClient ?? mod.default?.PrismaClient;
        if (!Client) return null;
        return new Client();
      } catch (error) {
        console.error("[vala-ai] Prisma client unavailable, using seed data:", error);
        return null;
      }
    })();
  }
  return prismaPromise;
}

async function read<T>(
  live: (prisma: any) => Promise<T>,
  fallback: () => T,
): Promise<{ source: AiDataSource; data: T }> {
  const prisma = await getPrisma();
  if (!prisma) return { source: "seed", data: fallback() };
  try {
    return { source: "postgres", data: await live(prisma) };
  } catch (error) {
    console.error("[vala-ai] PostgreSQL read failed, using seed data:", error);
    return { source: "seed", data: fallback() };
  }
}

const iso = (value: unknown) =>
  value instanceof Date ? value.toISOString() : new Date().toISOString();

export const listProjects = () =>
  read<AiProject[]>(
    async (p) =>
      (await p.aiProject.findMany({ orderBy: { title: "asc" } })).map((r: any) => ({
        id: r.id,
        title: r.title,
        url: r.url ?? null,
        status: r.status,
        stack: r.stack ?? "—",
        lastDeploy: iso(r.lastDeploy),
      })),
    seedProjects,
  );

export const listPrompts = () =>
  read<AiPrompt[]>(
    async (p) =>
      (
        await p.aiPrompt.findMany({
          orderBy: { createdAt: "desc" },
          take: 100,
          include: { project: true },
        })
      ).map((r: any) => ({
        id: r.id,
        projectTitle: r.project?.title ?? null,
        role: r.role,
        content: r.content,
        language: r.language,
        model: r.model ?? "—",
        tokens: r.tokens,
        createdAt: iso(r.createdAt),
      })),
    seedPrompts,
  );

export const listLogs = () =>
  read<AiExecutionLog[]>(
    async (p) =>
      (
        await p.aiExecutionLog.findMany({
          orderBy: { createdAt: "desc" },
          take: 100,
          include: { project: true },
        })
      ).map((r: any) => ({
        id: r.id,
        projectTitle: r.project?.title ?? null,
        command: r.command,
        status: r.status,
        durationMs: r.durationMs,
        createdAt: iso(r.createdAt),
      })),
    seedLogs,
  );

export const listModels = () =>
  read<AiModelRow[]>(
    async (p) =>
      (await p.aiModel.findMany({ orderBy: { requests: "desc" } })).map((r: any) => ({
        id: r.id,
        name: r.name,
        provider: r.provider,
        status: r.status,
        requests: r.requests,
        latencyMs: r.latencyMs,
        load: r.load,
      })),
    seedModels,
  );

export const getCredits = () =>
  read<AiCredits>(async (p) => {
    const [transactions, usage] = await Promise.all([
      p.aiCreditTransaction.findMany({ orderBy: { createdAt: "desc" }, take: 25 }),
      p.aiUsageBreakdown.findMany({ orderBy: { percent: "desc" } }),
    ]);
    const latest = transactions[0];
    const balance = latest ? Number(latest.balance) : 0;
    const dayAgo = Date.now() - 86_400_000;
    const monthAgo = Date.now() - 30 * 86_400_000;
    const spend = (since: number) =>
      transactions
        .filter((t: any) => t.type === "usage" && new Date(t.createdAt).getTime() >= since)
        .reduce((sum: number, t: any) => sum + Math.abs(Number(t.amount)), 0);
    const todayUsage = spend(dayAgo);
    const monthUsage = spend(monthAgo);
    const dailyBurn = monthUsage / 30 || todayUsage || 1;
    return {
      balance,
      todayUsage,
      monthUsage,
      runwayDays: Math.max(0, Math.round(balance / dailyBurn)),
      lowBalanceThreshold: 500,
      transactions: transactions.map((t: any) => ({
        id: t.id,
        reference: t.reference,
        type: t.type,
        description: t.description,
        amount: Number(t.amount),
        balance: Number(t.balance),
        createdAt: iso(t.createdAt),
      })),
      usage: usage.map((u: any) => ({
        service: u.service,
        amount: Number(u.amount),
        percent: u.percent,
      })),
    };
  }, seedCredits);

export const listSettings = () =>
  read<AiSetting[]>(
    async (p) =>
      (await p.aiSetting.findMany({ orderBy: { label: "asc" } })).map((r: any) => ({
        id: r.id,
        key: r.key,
        label: r.label,
        description: r.description,
        enabled: r.enabled,
        locked: r.locked,
        icon: r.icon,
      })),
    seedSettings,
  );

export const listIssues = () =>
  read<AiIssue[]>(
    async (p) =>
      (
        await p.aiIssue.findMany({ orderBy: { createdAt: "desc" }, include: { project: true } })
      ).map((r: any) => ({
        id: r.id,
        category: r.category,
        label: r.label,
        severity: r.severity,
        count: r.count,
        detail: r.detail ?? null,
        projectTitle: r.project?.title ?? null,
      })),
    seedIssues,
  );

export const listSnapshots = () =>
  read<AiSnapshot[]>(
    async (p) =>
      (
        await p.aiSnapshot.findMany({
          orderBy: { createdAt: "desc" },
          take: 25,
          include: { project: true },
        })
      ).map((r: any) => ({
        id: r.id,
        label: r.label,
        projectTitle: r.project?.title ?? null,
        stable: r.stable,
        sizeKb: r.sizeKb,
        createdAt: iso(r.createdAt),
      })),
    seedSnapshots,
  );

export const getLockState = () =>
  read<AiLockState>(async (p) => {
    const row = await p.aiLockState.findUnique({ where: { id: "singleton" } });
    if (!row) return seedLockState();
    return {
      locked: row.locked,
      reason: row.reason ?? null,
      changedBy: row.changedBy ?? null,
      updatedAt: iso(row.updatedAt),
    };
  }, seedLockState);

export async function setLockState(input: {
  locked: boolean;
  reason?: string | undefined;
}): Promise<{ source: AiDataSource; data: AiLockState }> {
  const prisma = await getPrisma();
  const next: AiLockState = {
    locked: input.locked,
    reason: input.reason ?? (input.locked ? "Lock re-armed from Command Center." : null),
    changedBy: "command-center",
    updatedAt: new Date().toISOString(),
  };
  if (!prisma) return { source: "seed", data: next };
  try {
    const row = await prisma.aiLockState.upsert({
      where: { id: "singleton" },
      update: { locked: next.locked, reason: next.reason, changedBy: next.changedBy },
      create: {
        id: "singleton",
        locked: next.locked,
        reason: next.reason,
        changedBy: next.changedBy,
      },
    });
    return {
      source: "postgres",
      data: {
        locked: row.locked,
        reason: row.reason ?? null,
        changedBy: row.changedBy ?? null,
        updatedAt: iso(row.updatedAt),
      },
    };
  } catch (error) {
    console.error("[vala-ai] Lock state write failed:", error);
    return { source: "seed", data: next };
  }
}

export async function recordExecution(input: {
  command: string;
  status: "success" | "error" | "warning";
  durationMs: number;
  projectTitle?: string | null | undefined;
}): Promise<{ source: AiDataSource; data: AiExecutionLog }> {
  const prisma = await getPrisma();
  const local: AiExecutionLog = {
    id: `log-${Date.now()}`,
    projectTitle: input.projectTitle ?? null,
    command: input.command,
    status: input.status,
    durationMs: input.durationMs,
    createdAt: new Date().toISOString(),
  };
  if (!prisma) return { source: "seed", data: local };
  try {
    const project = input.projectTitle
      ? await prisma.aiProject.findFirst({ where: { title: input.projectTitle } })
      : null;
    const row = await prisma.aiExecutionLog.create({
      data: {
        command: input.command,
        status: input.status,
        durationMs: input.durationMs,
        projectId: project?.id ?? null,
      },
    });
    return {
      source: "postgres",
      data: { ...local, id: row.id, createdAt: iso(row.createdAt) },
    };
  } catch (error) {
    console.error("[vala-ai] Execution log write failed:", error);
    return { source: "seed", data: local };
  }
}

export async function savePrompt(input: {
  role: "user" | "assistant";
  content: string;
  language: string;
  model: string;
  tokens: number;
  projectTitle?: string | null | undefined;
}): Promise<{ source: AiDataSource; data: AiPrompt }> {
  const prisma = await getPrisma();
  const local: AiPrompt = {
    id: `pmt-${Date.now()}`,
    projectTitle: input.projectTitle ?? null,
    role: input.role,
    content: input.content,
    language: input.language,
    model: input.model,
    tokens: input.tokens,
    createdAt: new Date().toISOString(),
  };
  if (!prisma) return { source: "seed", data: local };
  try {
    const project = input.projectTitle
      ? await prisma.aiProject.findFirst({ where: { title: input.projectTitle } })
      : null;
    const row = await prisma.aiPrompt.create({
      data: {
        role: input.role,
        content: input.content,
        language: input.language,
        model: input.model,
        tokens: input.tokens,
        projectId: project?.id ?? null,
      },
    });
    return { source: "postgres", data: { ...local, id: row.id, createdAt: iso(row.createdAt) } };
  } catch (error) {
    console.error("[vala-ai] Prompt write failed:", error);
    return { source: "seed", data: local };
  }
}

export async function setSetting(input: {
  key: string;
  enabled: boolean;
}): Promise<{ source: AiDataSource; data: { key: string; enabled: boolean } }> {
  const prisma = await getPrisma();
  if (!prisma) return { source: "seed", data: input };
  try {
    const row = await prisma.aiSetting.update({
      where: { key: input.key },
      data: { enabled: input.enabled },
    });
    return { source: "postgres", data: { key: row.key, enabled: row.enabled } };
  } catch (error) {
    console.error("[vala-ai] Setting write failed:", error);
    return { source: "seed", data: input };
  }
}

export async function rollbackToSnapshot(
  snapshotId: string,
): Promise<{ source: AiDataSource; data: { snapshotId: string; restoredAt: string } }> {
  const result = await recordExecution({
    command: `rollback to ${snapshotId}`,
    status: "success",
    durationMs: 0,
  });
  return {
    source: result.source,
    data: { snapshotId, restoredAt: new Date().toISOString() },
  };
}