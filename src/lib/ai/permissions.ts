/**
 * Role-based access control for the VALA AI module.
 * Client-safe: contains no secrets and no server-only imports.
 */

export const AI_ROLES = ["admin", "operator", "viewer"] as const;
export type AiRole = (typeof AI_ROLES)[number];

export const AI_PERMISSIONS = [
  "ai.view",
  "ai.execute",
  "ai.logs.view",
  "ai.lock.view",
  "ai.lock.manage",
  "ai.rollback.view",
  "ai.rollback.execute",
  "ai.credits.view",
  "ai.settings.view",
  "ai.settings.manage",
] as const;
export type AiPermission = (typeof AI_PERMISSIONS)[number];

const ROLE_PERMISSIONS: Record<AiRole, readonly AiPermission[]> = {
  admin: AI_PERMISSIONS,
  operator: [
    "ai.view",
    "ai.execute",
    "ai.logs.view",
    "ai.lock.view",
    "ai.rollback.view",
    "ai.credits.view",
    "ai.settings.view",
  ],
  viewer: ["ai.view"],
};

export const ROLE_LABEL: Record<AiRole, string> = {
  admin: "Administrator",
  operator: "Operator",
  viewer: "Viewer",
};

/** Higher number = more privilege. Used to prevent privilege escalation. */
export const ROLE_RANK: Record<AiRole, number> = { viewer: 0, operator: 1, admin: 2 };

export function isAiRole(value: unknown): value is AiRole {
  return typeof value === "string" && (AI_ROLES as readonly string[]).includes(value);
}

export function can(role: AiRole, permission: AiPermission): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}

export function permissionsFor(role: AiRole): readonly AiPermission[] {
  return ROLE_PERMISSIONS[role];
}

/** Route path -> permission required to open the page. */
export const ROUTE_PERMISSIONS: Record<string, AiPermission> = {
  "/": "ai.view",
  "/projects": "ai.view",
  "/prompts": "ai.view",
  "/logs": "ai.logs.view",
  "/errors": "ai.logs.view",
  "/rollback": "ai.rollback.view",
  "/lock": "ai.lock.view",
  "/models": "ai.view",
  "/credits": "ai.credits.view",
  "/settings": "ai.settings.view",
};

export function canAccessPath(role: AiRole, path: string): boolean {
  const permission = ROUTE_PERMISSIONS[path];
  return permission ? can(role, permission) : true;
}
