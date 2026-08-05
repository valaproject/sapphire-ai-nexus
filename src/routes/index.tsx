import { createFileRoute } from "@tanstack/react-router";
import { ValaAIModuleContainer } from "@/components/vala-ai/ValaAIModuleContainer";

const title = "VALA AI — Software Vala Command Engine";
const description =
  "Text-only AI command center for Software Vala: execution logs, prompt history, error detection, rollback, model routing and credit governance.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  component: ValaAIModuleContainer,
});
