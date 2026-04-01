import { createHash, randomBytes, randomUUID, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { PublicUser, SessionUser } from "@/lib/spine/types";
import { SESSIONS_PATH, USERS_PATH, readJsonFile, writeJsonFile } from "@/lib/spine/store";

const SESSION_COOKIE = "phalanx_session";
const ADMIN_USERNAME = "commander";
const ADMIN_DISPLAY_NAME = "Phalanx Administrator";
const ADMIN_ACCESS_KEY = "PHALANX-LOCAL-ADMIN";

interface StoredUser extends PublicUser {
  accessKeyHash: string;
  activeGroupId?: string;
}

interface StoredSession {
  token: string;
  username: string;
  expiresAt: string;
}

export async function ensureUsersSeeded(): Promise<void> {
  const users = await readJsonFile<StoredUser[]>(USERS_PATH, []);
  if (users.length > 0) {
    return;
  }

  const seedUser: StoredUser = {
    id: randomUUID(),
    username: ADMIN_USERNAME,
    displayName: ADMIN_DISPLAY_NAME,
    role: "admin",
    accessKeyHash: hashAccessKey(ADMIN_ACCESS_KEY)
  };

  await writeJsonFile(USERS_PATH, [seedUser]);
}

export async function listUsers(): Promise<PublicUser[]> {
  await ensureUsersSeeded();
  const users = await readJsonFile<StoredUser[]>(USERS_PATH, []);
  return users.map(stripAccessKey);
}

export async function loginWithAccessKey(username: string, accessKey: string): Promise<SessionUser | null> {
  await ensureUsersSeeded();
  const users = await readJsonFile<StoredUser[]>(USERS_PATH, []);
  const matched = users.find((user) => user.username === username);
  if (!matched) {
    return null;
  }

  const providedHash = hashAccessKey(accessKey);
  const isValid = safeCompare(providedHash, matched.accessKeyHash);
  if (!isValid) {
    return null;
  }

  const token = randomBytes(24).toString("hex");
  const sessions = await readJsonFile<StoredSession[]>(SESSIONS_PATH, []);
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString();

  sessions.push({
    token,
    username: matched.username,
    expiresAt
  });

  await writeJsonFile(SESSIONS_PATH, sessions);

  const cookieStore = cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(expiresAt)
  });

  return stripAccessKey(matched);
}

export async function logoutCurrentSession(): Promise<void> {
  const cookieStore = cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) {
    return;
  }

  const sessions = await readJsonFile<StoredSession[]>(SESSIONS_PATH, []);
  const filtered = sessions.filter((session) => session.token !== token);
  await writeJsonFile(SESSIONS_PATH, filtered);
  cookieStore.delete(SESSION_COOKIE);
}

export async function getCurrentSessionUser(): Promise<SessionUser | null> {
  await ensureUsersSeeded();
  const cookieStore = cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) {
    return null;
  }

  const sessions = await readJsonFile<StoredSession[]>(SESSIONS_PATH, []);
  const currentSession = sessions.find((session) => session.token === token);
  if (!currentSession) {
    return null;
  }

  if (new Date(currentSession.expiresAt).getTime() < Date.now()) {
    const filtered = sessions.filter((session) => session.token !== token);
    await writeJsonFile(SESSIONS_PATH, filtered);
    cookieStore.delete(SESSION_COOKIE);
    return null;
  }

  const users = await readJsonFile<StoredUser[]>(USERS_PATH, []);
  const user = users.find((entry) => entry.username === currentSession.username);
  if (!user) {
    cookieStore.delete(SESSION_COOKIE);
    return null;
  }

  return stripAccessKey(user);
}

export async function issueAccessKeyForUser(input: {
  username: string;
  displayName?: string;
  role?: "admin" | "member";
}): Promise<{ user: PublicUser; accessKey: string }> {
  await ensureUsersSeeded();
  const users = await readJsonFile<StoredUser[]>(USERS_PATH, []);
  const accessKey = `PHX-${randomBytes(6).toString("hex").toUpperCase()}`;
  const existing = users.find((user) => user.username === input.username);

  if (existing) {
    existing.displayName = input.displayName ?? existing.displayName;
    existing.role = input.role ?? existing.role;
    existing.accessKeyHash = hashAccessKey(accessKey);
    await writeJsonFile(USERS_PATH, users);
    return {
      user: stripAccessKey(existing),
      accessKey
    };
  }

  const nextUser: StoredUser = {
    id: randomUUID(),
    username: input.username,
    displayName: input.displayName ?? input.username,
    role: input.role ?? "member",
    accessKeyHash: hashAccessKey(accessKey)
  };

  users.push(nextUser);
  await writeJsonFile(USERS_PATH, users);

  return {
    user: stripAccessKey(nextUser),
    accessKey
  };
}

export function getSeedAdminCredentials(): { username: string; accessKey: string } {
  return {
    username: ADMIN_USERNAME,
    accessKey: ADMIN_ACCESS_KEY
  };
}

function stripAccessKey(user: StoredUser): SessionUser {
  return {
    id: user.id,
    username: user.username,
    displayName: user.displayName,
    role: user.role,
    activeGroupId: user.activeGroupId
  };
}

function hashAccessKey(accessKey: string): string {
  return createHash("sha256").update(accessKey).digest("hex");
}

function safeCompare(left: string, right: string): boolean {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  if (leftBuffer.length !== rightBuffer.length) {
    return false;
  }

  return timingSafeEqual(leftBuffer, rightBuffer);
}
