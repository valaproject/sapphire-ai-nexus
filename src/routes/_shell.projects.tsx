import { createFileRoute } from "@tanstack/react-router";
import { ActiveProjectPanel } from "@/components/vala-ai/panels/ActiveProjectPanel";

const title = "Active Projects — VALA AI";
const description =
  "Track every Software Vala project managed by VALA AI: stack, deployment status and last deploy time.";

export const Route = createFileRoute("/_shell/projects")({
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
  component: ActiveProjectPanel,
});
