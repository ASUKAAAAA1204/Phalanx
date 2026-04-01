import { performance } from "perf_hooks";
import { promises as fs } from "fs";
import { createDefaultSpine } from "@/lib/spine/format";
import { runModule } from "@/lib/modules/runner";
import { readRawSpineMarkdown, readSpine, SPINE_PATH, writeSpine } from "@/lib/spine/store";

const targetMs = 50;
const targetHeapMb = 64;
const iterations = 20;

async function main() {
  const backup = await safeRead(SPINE_PATH);
  let peakHeapMb = 0;
  const samples: number[] = [];

  await writeSpine(createDefaultSpine());

  for (let index = 0; index < iterations; index += 1) {
    const start = performance.now();
    const spine = await readSpine();
    const updated = await runModule(spine, spine.currentStep);
    await writeSpine(updated);
    const end = performance.now();
    samples.push(end - start);
    peakHeapMb = Math.max(peakHeapMb, process.memoryUsage().heapUsed / 1024 / 1024);
  }

  if (backup) {
    await fs.writeFile(SPINE_PATH, backup, "utf8");
  } else {
    await writeSpine(createDefaultSpine());
  }

  const sorted = [...samples].sort((a, b) => a - b);
  const meanMs = samples.reduce((sum, value) => sum + value, 0) / samples.length;
  const p95Ms = sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95))];
  const memoryEfficiency = clamp(targetHeapMb / Math.max(peakHeapMb, 1), 0, 1);
  const performanceScore = clamp(10 * (1 - meanMs / targetMs) * memoryEfficiency, 0, 10);

  console.log(
    JSON.stringify(
      {
        iterations,
        meanMs,
        p95Ms,
        peakHeapMb,
        memoryEfficiency,
        targetMs,
        targetHeapMb,
        performanceScore,
        restored: Boolean(backup),
        rawMarkdownLength: (await readRawSpineMarkdown()).length
      },
      null,
      2
    )
  );
}

async function safeRead(target: string) {
  try {
    return await fs.readFile(target, "utf8");
  } catch {
    return null;
  }
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
