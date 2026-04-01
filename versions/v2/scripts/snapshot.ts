import { promises as fs } from "fs";
import path from "path";

const root = process.cwd();
const versionsRoot = path.join(root, "versions");
const requested = process.argv[2];

async function main() {
  await fs.mkdir(versionsRoot, { recursive: true });
  const version = requested || (await nextVersionName());
  const target = path.join(versionsRoot, version);

  await fs.rm(target, { recursive: true, force: true });
  await fs.mkdir(target, { recursive: true });

  await copyIfExists(path.join(root, "src"), path.join(target, "src"));
  await copyIfExists(path.join(root, "scripts"), path.join(target, "scripts"));
  await copyIfExists(path.join(root, "storage", "contest_main.md"), path.join(target, "contest_main.md"));
  await copyFile("package.json", target);
  await copyFile("pnpm-lock.yaml", target);
  await copyFile("tsconfig.json", target);
  await copyFile("tailwind.config.ts", target);
  await copyFile("next.config.mjs", target);
  await copyFile("vitest.config.ts", target);

  await fs.writeFile(
    path.join(target, "manifest.json"),
    JSON.stringify(
      {
        version,
        createdAt: new Date().toISOString(),
        source: root
      },
      null,
      2
    ),
    "utf8"
  );

  console.log(JSON.stringify({ version, target }, null, 2));
}

async function nextVersionName() {
  const entries = await fs.readdir(versionsRoot, { withFileTypes: true });
  const numbers = entries
    .filter((entry) => entry.isDirectory() && /^v\d+$/.test(entry.name))
    .map((entry) => Number(entry.name.slice(1)))
    .sort((a, b) => a - b);

  return `v${(numbers.at(-1) ?? 0) + 1}`;
}

async function copyIfExists(source: string, target: string) {
  try {
    await fs.access(source);
    await fs.cp(source, target, { recursive: true });
  } catch {
    return;
  }
}

async function copyFile(name: string, targetDir: string) {
  const source = path.join(root, name);
  try {
    await fs.access(source);
    await fs.copyFile(source, path.join(targetDir, name));
  } catch {
    return;
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
