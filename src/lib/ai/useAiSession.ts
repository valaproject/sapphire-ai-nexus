import { useRouteContext } from "@tanstack/react-router";

import { can, type AiPermission } from "./permissions";
import type { AiSession } from "./session.functions";

export function useAiSession(): AiSession {
  return useRouteContext({ from: "/_shell", select: (c) => c.session });
}

export function useCan(permission: AiPermission): boolean {
  const session = useAiSession();
  return can(session.role, permission);
}
