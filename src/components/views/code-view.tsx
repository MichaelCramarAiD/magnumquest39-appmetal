import { useState } from "react";
import { Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { runJs } from "@/lib/apply-actions";

const SAMPLES = [
  {
    title: "Сумма",
    code: "const n = [1,2,3,4,5];\nconsole.log(n.reduce((a,b)=>a+b,0));",
  },
  {
    title: "Время",
    code: "console.log(new Date().toISOString());\n'ok'",
  },
  {
    title: "PyAutoGUI-черновик",
    code: `const cmd = "pyautogui.moveTo(100, 200)";\nconsole.log("queue:", cmd);`,
  },
];

export function CodeView() {
  const [source, setSource] = useState(SAMPLES[0].code);
  const [out, setOut] = useState("");

  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <h1 className="text-2xl font-medium tracking-tight">Код</h1>
      <p className="mt-1 max-w-2xl text-sm text-muted">
        Песочница JavaScript. Python и Bash на узлах — через Termux / subprocess. Здесь виден интерпретатор и
        очередь вызова.
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        {SAMPLES.map((s) => (
          <Button key={s.title} variant="secondary" size="sm" onClick={() => setSource(s.code)}>
            {s.title}
          </Button>
        ))}
      </div>
      <div className="mt-4 grid gap-3 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-2xl bg-surface p-3 shadow-[var(--shadow-border)]">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs text-muted">редактор</span>
            <Button size="sm" onClick={() => setOut(runJs(source))}>
              <Play />
              Запуск
            </Button>
          </div>
          <textarea
            value={source}
            onChange={(e) => setSource(e.target.value)}
            spellCheck={false}
            className="min-h-64 w-full resize-y rounded-lg bg-surface-2 px-3 py-2 font-mono text-[13px] leading-relaxed text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
          />
        </div>
        <div className="rounded-2xl bg-surface p-3 shadow-[var(--shadow-border)]">
          <span className="text-xs text-muted">вывод</span>
          <pre className="mt-2 min-h-64 whitespace-pre-wrap font-mono text-[13px] leading-relaxed">
            {out || "—"}
          </pre>
        </div>
      </div>
    </div>
  );
}
