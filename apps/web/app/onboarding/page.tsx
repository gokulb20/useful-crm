import { readOnboardingState, isOnboardingComplete, completeOnboarding } from "@/lib/denchclaw-state";
import { discoverWorkspaces, getActiveWorkspaceName } from "@/lib/workspace";
import { redirect } from "next/navigation";
import { OnboardingWizard } from "../components/onboarding/onboarding-wizard";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default function OnboardingPage() {
  // If onboarding is already complete (or user has a workspace), skip to app
  const hasWorkspaces = discoverWorkspaces().length > 0;
  if (isOnboardingComplete() || hasWorkspaces) {
    // Auto-complete onboarding state if they have a workspace but state is stale
    if (!isOnboardingComplete() && hasWorkspaces) {
      completeOnboarding();
    }
    redirect("/");
  }

  const initialState = readOnboardingState();
  const workspaces = discoverWorkspaces();
  const activeWorkspace = getActiveWorkspaceName();
  return (
    <OnboardingWizard
      initialState={initialState}
      workspaceCount={workspaces.length}
      activeWorkspace={activeWorkspace}
    />
  );
}
