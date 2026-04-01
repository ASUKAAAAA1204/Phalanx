import { ensureDefaultGroup, listGroups } from "@/lib/groups/store";
import { getCurrentSessionUser, getSeedAdminCredentials, listUsers } from "@/lib/auth/store";
import { readRawSpineMarkdown, readSpine, writeSpine } from "@/lib/spine/store";
import { AppState } from "@/lib/spine/types";

export async function getAppState(): Promise<AppState & {
  seedAdmin: { username: string; accessKey: string };
  rawMarkdown: string;
}> {
  const sessionUser = await getCurrentSessionUser();
  const users = await listUsers();
  const groups = await listGroups();
  const spine = await readSpine();

  if (users.length > 0 && groups.length === 0) {
    const defaultGroup = await ensureDefaultGroup(users[0].username);
    if (!spine.groupId) {
      spine.groupId = defaultGroup.id;
      await writeSpine(spine);
    }
  }

  return {
    spine,
    sessionUser,
    users,
    groups: await listGroups(),
    seedAdmin: getSeedAdminCredentials(),
    rawMarkdown: await readRawSpineMarkdown()
  };
}
