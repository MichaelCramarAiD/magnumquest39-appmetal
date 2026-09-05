import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAppStore } from "@/lib/store";

const STEPS = [
  "pip install -r requirements.txt",
  "mkdir core/models data/db",
  "проверка Ollama (Windows / Termux)",
  "git clone ultralytics/yolov5",
  "python scripts/init_db.py — SQLCipher chat.db",
  "python ui/app.py",
];

export function NodesView() {
  const { devices, toggleDevice, deployLog, deploying, appendDeploy, setDeploying, resetDeploy } = useAppStore();

  async function runDeploy() {
    if (deploying) return;
    resetDeploy();
    setDeploying(true);
    for (const step of STEPS) {
      appendDeploy(`> ${step}`);
      await new Promise((r) => setTimeout(r, 420));
      appendDeploy("ok");
    }
    appendDeploy("узлы готовы · локальный контур");
    setDeploying(false);
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <h1 className="text-2xl font-medium tracking-tight">Узлы</h1>
      <p className="mt-1 text-sm text-muted">
        Windows 11 и POCO F5 (Termux). Одна команда — deploy.bat / deploy.sh.
      </p>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {devices.map((d) => (
          <div key={d.id} className="rounded-2xl bg-surface p-4 shadow-[var(--shadow-border)]">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-medium">{d.name}</h2>
                <p className="mt-1 text-xs text-muted">
                  {d.id === "win11" ? "Ollama · PyAutoGUI · mss/YOLOv5" : "Termux · Ollama App · AccessibilityService"}
                </p>
              </div>
              <Badge tone={d.online ? "ok" : "danger"}>{d.online ? "online" : "offline"}</Badge>
            </div>
            <dl className="mt-3 grid grid-cols-2 gap-2 text-xs text-muted">
              <div>Ollama · {d.ollama ? "да" : "нет"}</div>
              <div>YOLOv5 · {d.yolo ? "да" : "нет"}</div>
            </dl>
            <Button className="mt-4" size="sm" variant="secondary" onClick={() => toggleDevice(d.id)}>
              {d.online ? "Отключить" : "Поднять"}
            </Button>
          </div>
        ))}
      </div>
      <div className="mt-4 rounded-2xl bg-surface p-4 shadow-[var(--shadow-border)]">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-medium">Авторазвёртывание</h2>
          <Button size="sm" onClick={() => void runDeploy()} disabled={deploying}>
            {deploying ? "Идёт…" : "Запустить сценарий"}
          </Button>
        </div>
        <pre className="mt-3 max-h-56 overflow-auto font-mono text-[12px] leading-relaxed text-muted">
          {deployLog.length ? deployLog.join("\n") : "ожидание"}
        </pre>
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <div className="rounded-2xl bg-surface p-4 shadow-[var(--shadow-border)]">
          <h3 className="text-xs font-medium uppercase tracking-wide text-muted">deploy.sh</h3>
          <pre className="mt-2 overflow-auto font-mono text-[11px] leading-relaxed">{`#!/bin/bash
set -euo pipefail
pip install -r requirements.txt --no-cache-dir
mkdir -p core/models data/db
command -v ollama >/dev/null || echo "install ollama"
if [ ! -d core/models/yolov5 ]; then
  git clone --depth 1 https://github.com/ultralytics/yolov5 core/models/yolov5
fi
python scripts/init_db.py
python ui/app.py`}</pre>
        </div>
        <div className="rounded-2xl bg-surface p-4 shadow-[var(--shadow-border)]">
          <h3 className="text-xs font-medium uppercase tracking-wide text-muted">deploy.bat</h3>
          <pre className="mt-2 overflow-auto font-mono text-[11px] leading-relaxed">{`@echo off
pip install -r requirements.txt --no-cache-dir
if not exist core\\models mkdir core\\models
if not exist core\\models\\yolov5 git clone --depth 1 https://github.com/ultralytics/yolov5 core\\models\\yolov5
python scripts\\init_db.py
python ui\\app.py`}</pre>
        </div>
      </div>
    </div>
  );
}
