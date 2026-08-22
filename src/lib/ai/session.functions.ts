import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";
import { z } from "zod";

import { AI_ROLES, permissionsFor, ROLE_RANK, type AiPermission, type AiRole } from "./permissions";

export type AiSession = {
  role: AiRole;
  grantedRole: AiRole;
  permissions: readonly AiPermission[];
};

export const getAiSession = createServerFn({ method: "GET" }).handler(async (): Promise<AiSession> => {
  const { getSessionRole, baseRole } = await import("./session.server");
  const role = getSessionRole();
  return { role, grantedRole: baseRole(), permissions: permissionsFor(role) };
});

/**
 * Switch the effective role. Downgrade-only: requesting a role above the
 * granted role is rejected server-side.
 */
export const setAiViewAsRole = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => z.object({ role: z.enum(AI_ROLES) }).parse(input))
  .handler(async ({ data }): Promise<AiSession> => {
    const { baseRole, VIEW_AS_COOKIE } = await import("./session.server");
    const granted = baseRole();
    if (ROLE_RANK[data.role] > ROLE_RANK[granted]) {
      throw new Error("Forbidden: cannot elevate above the granted role");
    }
    const value = data.role === granted ? "" : data.role;
    setResponseHeader(
      "set-cookie",
      `${VIEW_AS_COOKIE}=${value}; Path=/; SameSite=Lax; HttpOnly; Max-Age=${value ? 60 * 60 * 8 : 0}`,
    );
    return { role: data.role, grantedRole: granted, permissions: permissionsFor(data.role) };
  });
