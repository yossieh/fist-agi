import type { ReactNode } from "react";
import { agentTemplates } from "@/lib/agents";

export function generateStaticParams() {
  return agentTemplates.map(({ slug }) => ({ slug }));
}

export default function AgentDetailLayout({ children }: { children: ReactNode }) {
  return children;
}
