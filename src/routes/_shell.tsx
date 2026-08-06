import { createFileRoute } from "@tanstack/react-router";
import { ValaAIModuleContainer } from "@/components/vala-ai/ValaAIModuleContainer";

export const Route = createFileRoute("/_shell")({
  component: ValaAIModuleContainer,
});
