import { createFileRoute } from "@tanstack/react-router";
import { ErrorDetectionPanel } from "@/components/vala-ai/panels/ErrorDetectionPanel";

const title = "Error Detection — VALA AI";
const description =
  "Detected broken buttons, dead routes, missing APIs, permission gaps and failed executions across projects.";

export const Route = createFileRoute("/_shell/errors")({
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
  component: ErrorDetectionPanel,
});
