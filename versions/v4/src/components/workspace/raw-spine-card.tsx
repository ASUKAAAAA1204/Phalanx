"use client";

import { boxClass } from "./ui";

interface RawSpineCardProps {
  rawMarkdown: string;
}

export function RawSpineCard({ rawMarkdown }: RawSpineCardProps) {
  return (
    <div className={boxClass}>
      <p className="panel-title text-xs text-phalanx-copper/80">Raw contest_main.md</p>
      <details className="mt-3 rounded-2xl border border-phalanx-copper/12 bg-black/20 p-3">
        <summary className="cursor-pointer text-sm text-phalanx-cyan">Inspect current spine file</summary>
        <pre className="scrollbar-thin mt-3 max-h-[280px] overflow-auto rounded-2xl border border-phalanx-copper/12 bg-black/35 p-3 text-xs leading-6 text-slate-300">
          {rawMarkdown}
        </pre>
      </details>
    </div>
  );
}
