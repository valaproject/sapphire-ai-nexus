import { createFileRoute } from "@tanstack/react-router";
import { SettingsPanel } from "@/components/vala-ai/panels/SettingsPanel";

const title = "Module Settings — VALA AI";
const description =
  "Governed VALA AI settings: auto-fix, auto-testing, security scanning, domain lock and license enforcement.";

export const Route = createFileRoute("/_shell/settings")({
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
  component: SettingsPanel,
});
