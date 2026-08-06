import { createFileRoute } from "@tanstack/react-router";
import { ValaAICommandCenter } from "@/components/vala-ai/ValaAICommandCenter";

const title = "VALA AI Command Center — Software Vala";
const description =
  "Run text-only AI commands against Software Vala projects with live execution feedback, streaming responses and system health.";

export const Route = createFileRoute("/_shell/")({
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
  component: ValaAICommandCenter,
});
