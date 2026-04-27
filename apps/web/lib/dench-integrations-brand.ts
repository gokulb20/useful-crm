export const denchIntegrationsBrand = {
  displayName: "Integrations",
  singularDisplayName: "Integration",
  searchLabel: "Searching Integrations",
  callLabel: "Calling Integration",
  genericToolLabel: "Using Integrations",
  attentionLabel: "Integrations needs attention",
} as const;

export function formatDenchIntegrationsStatusError(
  action: "load" | "update",
  status?: number,
): string {
  const base = `Failed to ${action} ${denchIntegrationsBrand.displayName} status`;
  return typeof status === "number" ? `${base} (${status})` : `${base}.`;
}
