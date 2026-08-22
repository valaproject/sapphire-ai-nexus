import { createFileRoute, redirect } from "@tanstack/react-router";

import { ValaAIModuleContainer } from "@/components/vala-ai/ValaAIModuleContainer";
import { canAccessPath } from "@/lib/ai/permissions";
import { getAiSession } from "@/lib/ai/session.functions";

export const Route = createFileRoute("/_shell")({
  beforeLoad: async ({ location }) => {
    const session = await getAiSession();
    const path = location.pathname.replace(/\/+$/, "") || "/";
    if (path !== "/unauthorized" && !canAccessPath(session.role, path)) {
      throw redirect({ to: "/unauthorized", search: { from: path } });
    }
    return { session };
  },
  component: ValaAIModuleContainer,
});
