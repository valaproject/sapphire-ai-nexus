import { createFileRoute } from "@tanstack/react-router";
import { ModelsPanel } from "@/components/vala-ai/panels/ModelsPanel";

const title = "AI Models — VALA AI";
const description =
  "Model routing overview: providers, request volume, latency and load for every model wired into VALA AI.";

export const Route = createFileRoute("/_shell/models")({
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
  component: ModelsPanel,
});
