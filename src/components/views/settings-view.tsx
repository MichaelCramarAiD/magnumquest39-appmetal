import { Button } from "@/components/ui/button";
import { useAppStore } from "@/lib/store";

export function SettingsView() {
  const { settings, setSettings, clearMessages } = useAppStore();

  return (
    <div className="mx-auto max-w-xl px-4 py-6">
      <h1 className="text-2xl font-medium tracking-tight">Конфиг</h1>
      <p className="mt-1 text-sm text-muted">
        Соответствует settings.json контура artAid. Хранится только на этом устройстве.
      </p>
      <div className="mt-5 space-y-4 rounded-2xl bg-surface p-4 shadow-[var(--shadow-border)]">
        <label className="flex items-center justify-between gap-3 text-sm">
          <span>Язык</span>
          <select
            className="h-11 rounded-lg border border-border bg-surface-2 px-3 text-sm"
            value={settings.language}
            onChange={(e) => setSettings({ language: e.target.value as "russian" | "english" })}
          >
            <option value="russian">русский</option>
            <option value="english">english</option>
          </select>
        </label>
        <label className="flex items-center justify-between gap-3 text-sm">
          <span>Приоритет</span>
          <select
            className="h-11 rounded-lg border border-border bg-surface-2 px-3 text-sm"
            value={settings.priority}
            onChange={(e) => setSettings({ priority: e.target.value as "max" | "balanced" | "eco" })}
          >
            <option value="max">max</option>
            <option value="balanced">balanced</option>
            <option value="eco">eco</option>
          </select>
        </label>
        <Toggle
          label="Автономный режим"
          on={settings.autonomousMode}
          onChange={(v) => setSettings({ autonomousMode: v })}
        />
        <Toggle label="Цензура" on={settings.censorship} onChange={(v) => setSettings({ censorship: v })} />
        <label className="block text-sm">
          CPU ≤ {Math.round(settings.maxCpu * 100)}%
          <input
            type="range"
            min={0.2}
            max={0.95}
            step={0.05}
            value={settings.maxCpu}
            onChange={(e) => setSettings({ maxCpu: Number(e.target.value) })}
            className="mt-2 w-full accent-primary"
          />
        </label>
        <label className="block text-sm">
          RAM ≤ {Math.round(settings.maxRam * 100)}%
          <input
            type="range"
            min={0.2}
            max={0.95}
            step={0.05}
            value={settings.maxRam}
            onChange={(e) => setSettings({ maxRam: Number(e.target.value) })}
            className="mt-2 w-full accent-primary"
          />
        </label>
      </div>
      <div className="mt-4 rounded-2xl bg-surface p-4 text-xs text-muted shadow-[var(--shadow-border)]">
        <p>paths.models = ./core/models</p>
        <p className="mt-1">paths.database = ./data/db/chat.db (SQLCipher)</p>
      </div>
      <Button className="mt-4" variant="secondary" onClick={clearMessages}>
        Очистить историю чата
      </Button>
    </div>
  );
}

function Toggle({ label, on, onChange }: { label: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" onClick={() => onChange(!on)} className="flex w-full items-center justify-between text-sm">
      <span>{label}</span>
      <span className={`h-6 w-10 rounded-full p-0.5 ${on ? "bg-primary" : "bg-surface-2"}`}>
        <span
          className={`block size-5 rounded-full bg-bg transition-transform duration-150 ${on ? "translate-x-4" : "translate-x-0"}`}
        />
      </span>
    </button>
  );
}
