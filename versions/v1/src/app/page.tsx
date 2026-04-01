import { getAppState } from "@/lib/app-state";
import { WorkspaceShell } from "@/components/workspace/workspace-shell";

export default async function HomePage() {
  const initialState = await getAppState();

  return <WorkspaceShell initialState={initialState} />;
}
