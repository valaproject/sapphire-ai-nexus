import { createFileRoute } from "@tanstack/react-router";
import { LockStatusPanel } from "@/components/vala-ai/panels/LockStatusPanel";

const title = "Lock Status — VALA AI";
const description =
  "Inspect and change the VALA AI write lock that gates destructive operations on Software Vala projects.";

export const Route = createFileRoute("/_shell/lock")({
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
  component: LockStatusPanel,
});
