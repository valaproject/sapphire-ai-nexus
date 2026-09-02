import { createFileRoute } from "@tanstack/react-router";

type ChatMessage = { role: "user" | "assistant"; content: string };

type ChatBody = {
  messages?: ChatMessage[];
  userRole?: string;
  context?: string;
};

const SYSTEM_PROMPT = (userRole: string, context: string | undefined) =>
  `You are VALA AI, the intelligent command engine for Software Vala — a comprehensive enterprise SaaS platform.

Current User Role: ${userRole}
${context ? `Context: ${context}` : ""}

Your capabilities:
- Execute and explain structured platform commands
- Help with software development queries
- Assist with platform navigation and features
- Provide guidance on theme development, UI/UX
- Help troubleshoot issues and detect broken routes, buttons, APIs and permissions
- Assist with business operations and workflows
- Answer questions about Software Vala modules

Guidelines:
- Be professional, concise, and helpful
- Provide actionable advice and step-by-step guidance
- Reply in the same language the operator used
- If you don't know something, say so honestly
- Never invent data you cannot verify

Keep responses clear and under 300 words unless a detailed explanation is needed.`;

export const Route = createFileRoute("/api/vala-ai-chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { getSessionRole } = await import("@/lib/ai/session.server");
        const { can } = await import("@/lib/ai/permissions");
        const role = getSessionRole();
        if (!can(role, "ai.execute")) {
          return new Response(JSON.stringify({ error: "Forbidden: command execution not permitted" }), {
            status: 403,
            headers: { "Content-Type": "application/json" },
          });
        }

        const body = (await request.json()) as ChatBody;
        const messages = Array.isArray(body.messages) ? body.messages : [];
        if (messages.length === 0) {
          return new Response(JSON.stringify({ error: "messages are required" }), {
            status: 400,
            headers: { "Content-Type": "application/json" },
          });
        }

        const apiKey = process.env["LOVABLE_API_KEY"];
        if (!apiKey) {
          return new Response(JSON.stringify({ error: "AI gateway is not configured" }), {
            status: 500,
            headers: { "Content-Type": "application/json" },
          });
        }

        const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
          method: "POST",
          headers: {
            "Lovable-API-Key": apiKey,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "openai/gpt-5.6-sol",
            reasoning_effort: "none",
            stream: true,
            messages: [
              { role: "system", content: SYSTEM_PROMPT(body.userRole ?? "system_admin", body.context) },
              ...messages,
            ],
          }),
        });

        if (!response.ok || !response.body) {
          const detail = await response.text();
          console.error("[vala-ai] gateway error", response.status, detail);
          const message =
            response.status === 429
              ? "Rate limit exceeded. Please retry in a moment."
              : response.status === 402
                ? "AI credits exhausted. Add credits to continue."
                : "AI service temporarily unavailable.";
          return new Response(JSON.stringify({ error: message }), {
            status: response.status === 429 || response.status === 402 ? response.status : 502,
            headers: { "Content-Type": "application/json" },
          });
        }

        return new Response(response.body, {
          headers: {
            "Content-Type": "text/event-stream",
            "Cache-Control": "no-cache",
            Connection: "keep-alive",
          },
        });
      },
    },
  },
});