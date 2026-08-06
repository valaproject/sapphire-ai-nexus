import { createFileRoute } from "@tanstack/react-router";
import { PromptHistoryPanel } from "@/components/vala-ai/panels/PromptHistoryPanel";

const title = "Prompt History — VALA AI";
const description =
  "Read-only archive of every prompt sent to VALA AI, with language, model and token accounting.";

export const Route = createFileRoute("/_shell/prompts")({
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
  component: PromptHistoryPanel,
});
