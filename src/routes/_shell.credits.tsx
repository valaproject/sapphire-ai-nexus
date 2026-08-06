import { createFileRoute } from "@tanstack/react-router";
import { CreditsPanel } from "@/components/vala-ai/panels/CreditsPanel";

const title = "Credits & Usage — VALA AI";
const description =
  "Credit balance, runway, service-level usage breakdown and transaction ledger for the VALA AI module.";

export const Route = createFileRoute("/_shell/credits")({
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
  component: CreditsPanel,
});
