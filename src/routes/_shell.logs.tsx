import { createFileRoute } from "@tanstack/react-router";
import { ExecutionLogsPanel } from "@/components/vala-ai/panels/ExecutionLogsPanel";

const title = "Execution Logs — VALA AI";
const description =
  "Audit VALA AI command executions by status and duration across all Software Vala projects.";

export const Route = createFileRoute("/_shell/logs")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ExecutionLogsPanel,
});
