import { getRequestHeader } from "@tanstack/react-start/server";

import { can, isAiRole, ROLE_RANK, type AiPermission, type AiRole } from "./permissions";

export const VIEW_AS_COOKIE = "vala_view_as";

function readCookie(name: string): string | null {
  const header = getRequestHeader("cookie");
  if (!header) return null;
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return decodeURIComponent(rest.join("="));
  }
  return null;
}

/**
 * The caller's granted role. In this deployment it comes from the platform
 * identity layer (env-provisioned service role). It is never taken from
 * client-controlled input.
 */
export function baseRole(): AiRole {
  const configured = process.env["VALA_AI_DEFAULT_ROLE"];
  return isAiRole(configured) ? configured : "admin";
}

/**
 * Effective role for the request. A `view as` cookie may only DOWNGRADE the
 * granted role — it can never grant a permission the caller does not have.
 */
export function getSessionRole(): AiRole {
  const granted = baseRole();
  const requested = readCookie(VIEW_AS_COOKIE);
  if (isAiRole(requested) && ROLE_RANK[requested] < ROLE_RANK[granted]) return requested;
  return granted;
}

export class ForbiddenError extends Error {
  status = 403;
  constructor(permission: AiPermission) {
    super(`Forbidden: missing permission ${permission}`);
    this.name = "ForbiddenError";
  }
}

/** Server-side authorization gate. Every AI server function must call this. */
export function requirePermission(permission: AiPermission): AiRole {
  const role = getSessionRole();
  if (!can(role, permission)) throw new ForbiddenError(permission);
  return role;
}
