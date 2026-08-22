import { createFileRoute, Link } from "@tanstack/react-router";
import { ShieldAlert } from "lucide-react";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { ROLE_LABEL, ROUTE_PERMISSIONS } from "@/lib/ai/permissions";

const title = "Access Restricted — VALA AI";
const description =
  "This VALA AI area requires a higher role. Contact a workspace administrator to request access.";

export const Route = createFileRoute("/_shell/unauthorized")({
  validateSearch: (search) => z.object({ from: z.string().optional() }).parse(search),
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: UnauthorizedPage,
});

function UnauthorizedPage() {
  const { from } = Route.useSearch();
  const { session } = Route.useRouteContext();
  const required = from ? ROUTE_PERMISSIONS[from] : undefined;

  return (
    <div className="mx-auto flex max-w-xl flex-col items-center gap-4 py-16 text-center sm:py-24">
      <span className="grid h-14 w-14 place-items-center rounded-2xl border border-border bg-surface text-destructive">
        <ShieldAlert className="h-7 w-7" aria-hidden="true" />
      </span>
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Access restricted</h1>
      <p className="text-sm text-muted-foreground sm:text-base">
        Your current role is <strong className="text-foreground">{ROLE_LABEL[session.role]}</strong>.
        {from ? (
          <>
            {" "}
            The page <code className="rounded bg-surface px-1.5 py-0.5 text-xs">{from}</code> requires{" "}
            <code className="rounded bg-surface px-1.5 py-0.5 text-xs">{required ?? "a higher role"}</code>.
          </>
        ) : null}
      </p>
      <Button asChild>
        <Link to="/">Back to Command Center</Link>
      </Button>
    </div>
  );
}
