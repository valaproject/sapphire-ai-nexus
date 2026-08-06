import { createFileRoute } from "@tanstack/react-router";
import { RollbackPanel } from "@/components/vala-ai/panels/RollbackPanel";

const title = "Rollback Trigger — VALA AI";
const description =
  "Restore any Software Vala project to a previous stable build snapshot with confirmation-gated rollback.";

export const Route = createFileRoute("/_shell/rollback")({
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
  component: RollbackPanel,
});
