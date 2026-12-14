// Display metadata for the research list in content/research.yml, shared between
// the landing page's preview section and the full /research page.
import type { BadgeProps } from "@nuxt/ui";

export type ResearchStatus = "done" | "ongoing" | "planned";

export const RESEARCH_STATUS_META: Record<
  ResearchStatus,
  { label: string; color: BadgeProps["color"] }
> = {
  done: { label: "done", color: "success" },
  ongoing: { label: "ongoing", color: "info" },
  planned: { label: "planned", color: "neutral" },
};
