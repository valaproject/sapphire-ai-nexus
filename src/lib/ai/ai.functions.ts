import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const getAiProjects = createServerFn({ method: "GET" }).handler(async () => {
  const { listProjects } = await import("./repository.server");
  return listProjects();
});

export const getAiPrompts = createServerFn({ method: "GET" }).handler(async () => {
  const { listPrompts } = await import("./repository.server");
  return listPrompts();
});

export const getAiLogs = createServerFn({ method: "GET" }).handler(async () => {
  const { listLogs } = await import("./repository.server");
  return listLogs();
});

export const getAiModels = createServerFn({ method: "GET" }).handler(async () => {
  const { listModels } = await import("./repository.server");
  return listModels();
});

export const getAiCredits = createServerFn({ method: "GET" }).handler(async () => {
  const { getCredits } = await import("./repository.server");
  return getCredits();
});

export const getAiSettings = createServerFn({ method: "GET" }).handler(async () => {
  const { listSettings } = await import("./repository.server");
  return listSettings();
});

export const getAiIssues = createServerFn({ method: "GET" }).handler(async () => {
  const { listIssues } = await import("./repository.server");
  return listIssues();
});

export const getAiSnapshots = createServerFn({ method: "GET" }).handler(async () => {
  const { listSnapshots } = await import("./repository.server");
  return listSnapshots();
});

export const getAiLockState = createServerFn({ method: "GET" }).handler(async () => {
  const { getLockState } = await import("./repository.server");
  return getLockState();
});

export const updateAiLockState = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) =>
    z.object({ locked: z.boolean(), reason: z.string().optional() }).parse(input),
  )
  .handler(async ({ data }) => {
    const { setLockState } = await import("./repository.server");
    return setLockState(data);
  });

export const logAiExecution = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) =>
    z
      .object({
        command: z.string().min(1),
        status: z.enum(["success", "error", "warning"]),
        durationMs: z.number().int().nonnegative(),
        projectTitle: z.string().nullable().optional(),
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    const { recordExecution } = await import("./repository.server");
    return recordExecution(data);
  });

export const saveAiPrompt = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) =>
    z
      .object({
        role: z.enum(["user", "assistant"]),
        content: z.string().min(1),
        language: z.string(),
        model: z.string(),
        tokens: z.number().int().nonnegative(),
        projectTitle: z.string().nullable().optional(),
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    const { savePrompt } = await import("./repository.server");
    return savePrompt(data);
  });

export const updateAiSetting = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) =>
    z.object({ key: z.string().min(1), enabled: z.boolean() }).parse(input),
  )
  .handler(async ({ data }) => {
    const { setSetting } = await import("./repository.server");
    return setSetting(data);
  });

export const rollbackAiSnapshot = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => z.object({ snapshotId: z.string().min(1) }).parse(input))
  .handler(async ({ data }) => {
    const { rollbackToSnapshot } = await import("./repository.server");
    return rollbackToSnapshot(data.snapshotId);
  });