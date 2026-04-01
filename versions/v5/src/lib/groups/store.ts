import { randomUUID } from "crypto";
import { GroupRecord } from "@/lib/spine/types";
import { GROUPS_PATH, readJsonFile, writeJsonFile } from "@/lib/spine/store";

export async function listGroups(): Promise<GroupRecord[]> {
  return readJsonFile<GroupRecord[]>(GROUPS_PATH, []);
}

export async function ensureDefaultGroup(ownerUsername: string): Promise<GroupRecord> {
  const groups = await listGroups();
  const existing = groups.find((group) => group.ownerUsername === ownerUsername);
  if (existing) {
    return existing;
  }

  const defaultGroup: GroupRecord = {
    id: randomUUID(),
    name: "Phalanx Command",
    ownerUsername,
    members: [ownerUsername]
  };

  groups.push(defaultGroup);
  await writeJsonFile(GROUPS_PATH, groups);
  return defaultGroup;
}

export async function createGroup(name: string, ownerUsername: string): Promise<GroupRecord> {
  const groups = await listGroups();
  const nextGroup: GroupRecord = {
    id: randomUUID(),
    name,
    ownerUsername,
    members: [ownerUsername]
  };

  groups.push(nextGroup);
  await writeJsonFile(GROUPS_PATH, groups);
  return nextGroup;
}

export async function joinGroup(groupId: string, username: string): Promise<GroupRecord | null> {
  const groups = await listGroups();
  const target = groups.find((group) => group.id === groupId);
  if (!target) {
    return null;
  }

  if (!target.members.includes(username)) {
    target.members.push(username);
    await writeJsonFile(GROUPS_PATH, groups);
  }

  return target;
}
