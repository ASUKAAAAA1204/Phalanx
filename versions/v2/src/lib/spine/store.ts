import { promises as fs } from "fs";
import path from "path";
import { serializeSpineMarkdown, parseSpineMarkdown, createDefaultSpine } from "@/lib/spine/format";
import { SpineData } from "@/lib/spine/types";

export const PROJECT_ROOT = process.cwd();
export const STORAGE_ROOT = path.join(PROJECT_ROOT, "storage");
export const SPINE_PATH = path.join(STORAGE_ROOT, "contest_main.md");
export const USERS_PATH = path.join(STORAGE_ROOT, "users.json");
export const GROUPS_PATH = path.join(STORAGE_ROOT, "groups.json");
export const SESSIONS_PATH = path.join(STORAGE_ROOT, "sessions.json");

export async function ensureStorageFiles(): Promise<void> {
  await fs.mkdir(STORAGE_ROOT, { recursive: true });

  await ensureFile(SPINE_PATH, serializeSpineMarkdown(createDefaultSpine()));
  await ensureFile(USERS_PATH, "[]");
  await ensureFile(GROUPS_PATH, "[]");
  await ensureFile(SESSIONS_PATH, "[]");
}

export async function readSpine(): Promise<SpineData> {
  await ensureStorageFiles();
  const raw = await fs.readFile(SPINE_PATH, "utf8");
  return parseSpineMarkdown(raw);
}

export async function writeSpine(spine: SpineData): Promise<SpineData> {
  await ensureStorageFiles();
  const payload = serializeSpineMarkdown({
    ...spine,
    lastModified: new Date().toISOString()
  });
  await fs.writeFile(SPINE_PATH, payload, "utf8");
  return parseSpineMarkdown(payload);
}

export async function readRawSpineMarkdown(): Promise<string> {
  await ensureStorageFiles();
  return fs.readFile(SPINE_PATH, "utf8");
}

export async function readJsonFile<T>(targetPath: string, fallback: T): Promise<T> {
  await ensureStorageFiles();
  try {
    const raw = await fs.readFile(targetPath, "utf8");
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function writeJsonFile<T>(targetPath: string, data: T): Promise<void> {
  await ensureStorageFiles();
  await fs.writeFile(targetPath, JSON.stringify(data, null, 2), "utf8");
}

async function ensureFile(targetPath: string, initialContent: string): Promise<void> {
  try {
    await fs.access(targetPath);
  } catch {
    await fs.writeFile(targetPath, initialContent, "utf8");
  }
}
