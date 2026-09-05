import { useEffect, useState } from "react";
import {
  MessageSquare,
  Terminal,
  Monitor,
  LineChart,
  Shield,
  Server,
  Settings2,
  Menu,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { Badge } from "@/components/ui/badge";
import { useAppStore } from "@/lib/store";
import { getAiStatus } from "@/lib/assistant";
import type { ConsoleView } from "@/lib/types";
import { ChatView } from "@/components/views/chat-view";
import { CodeView } from "@/components/views/code-view";
import { DeskView } from "@/components/views/desk-view";
import { TradeView } from "@/components/views/trade-view";
import { RustView } from "@/components/views/rust-view";
import { NodesView } from "@/components/views/nodes-view";
import { SettingsView } from "@/components/views/settings-view";

const NAV: { id: ConsoleView; icon: typeof MessageSquare; label: string }[] = [
  { id: "chat", icon: MessageSquare, label: "Чат" },
  { id: "code", icon: Terminal, label: "Код" },
  { id: "desk", icon: Monitor, label: "Стол" },
  { id: "trade", icon: LineChart, label: "Торг" },
  { id: "rust", icon: Shield, label: "Rust" },
  { id: "nodes", icon: Server, label: "Узлы" },
  { id: "settings", icon: Settings2, label: "Конфиг" },
];

function CurrentView({ view }: { view: ConsoleView }) {
  switch (view) {
    case "chat":
      return <ChatView />;
    case "code":
      return <CodeView />;
    case "desk":
      return <DeskView />;
    case "trade":
      return <TradeView />;
    case "rust":
      return <RustView />;
    case "nodes":
      return <NodesView />;
    case "settings":
      return <SettingsView />;
  }
}

export function Workspace() {
  const {
    view,
    setView,
    devices,
    cpu,
    ram,
    settings,
    aiAvailable,
    setAiAvailable,
    pulseResources,
    tickTrade,
    tradeRunning,
  } = useAppStore();
  const [more, setMore] = useState(false);

  useEffect(() => {
    void useAppStore.persist.rehydrate();
  }, []);

  useEffect(() => {
    let cancelled = false;
    getAiStatus().then((r) => {
      if (!cancelled) setAiAvailable(r.available);
    });
    return () => {
      cancelled = true;
    };
  }, [setAiAvailable]);

  useEffect(() => {
    const id = window.setInterval(() => {
      pulseResources();
      if (useAppStore.getState().tradeRunning) tickTrade();
    }, 900);
    return () => window.clearInterval(id);
  }, [pulseResources, tickTrade]);

  const win = devices.find((d) => d.id === "win11");
  const poco = devices.find((d) => d.id === "poco");
  const primary = NAV.slice(0, 4);
  const extra = NAV.slice(4);

  return (
    <div className="flex min-h-dvh bg-bg text-fg">
      <aside className="hidden w-[4.75rem] shrink-0 flex-col items-center gap-1 border-r border-border py-4 md:flex">
        <button
          type="button"
          onClick={() => setView("chat")}
          className="mb-4 flex size-10 items-center justify-center rounded-lg bg-surface-2"
          aria-label="artAid"
        >
          <span className="font-mono text-xs tracking-tight">aA</span>
        </button>
        {NAV.map((item) => {
          const Icon = item.icon;
          const active = view === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setView(item.id)}
              className={cn(
                "flex w-[3.5rem] flex-col items-center gap-1 rounded-lg py-2 text-[10px] tracking-wide transition-colors duration-150",
                active ? "bg-surface-2 text-fg" : "text-muted hover:text-fg",
              )}
            >
              <Icon className="size-4" strokeWidth={1.75} />
              {item.label}
            </button>
          );
        })}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-border px-4">
          <div className="flex min-w-0 items-center gap-3">
            <span className="font-medium tracking-tight">artAid</span>
            <span className="hidden truncate text-xs text-muted sm:inline">локальный контур</span>
          </div>
          <div className="flex items-center gap-2">
            <Badge tone={win?.online ? "ok" : "danger"}>Win11</Badge>
            <Badge tone={poco?.online ? "ok" : "danger"}>POCO</Badge>
            <Badge tone={aiAvailable ? "ok" : "neutral"} className="hidden sm:inline-flex">
              {aiAvailable ? "Grok" : "офлайн"}
            </Badge>
          </div>
        </header>

        <main className="min-h-0 flex-1 overflow-auto pb-20 md:pb-0">
          <CurrentView view={view} />
        </main>

        <footer className="hidden h-9 shrink-0 items-center gap-4 border-t border-border px-4 font-mono text-[11px] tabular-nums text-muted md:flex">
          <span>CPU {cpu.toFixed(0)}%</span>
          <span>RAM {ram.toFixed(0)}%</span>
          <span>
            лимит {Math.round(settings.maxCpu * 100)}/{Math.round(settings.maxRam * 100)}
          </span>
          <span className="ml-auto">{settings.autonomousMode ? "автономный" : "ручной"}</span>
          <span>{tradeRunning ? "SMA run" : "SMA idle"}</span>
        </footer>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-bg/95 pb-[env(safe-area-inset-bottom)] md:hidden">
        <div className="flex items-stretch">
          {primary.map((item) => {
            const Icon = item.icon;
            const active = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setView(item.id);
                  setMore(false);
                }}
                className={cn(
                  "flex h-14 flex-1 flex-col items-center justify-center gap-0.5 text-[10px]",
                  active ? "text-fg" : "text-muted",
                )}
              >
                <Icon className="size-4" strokeWidth={1.75} />
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setMore((v) => !v)}
            className={cn(
              "flex h-14 flex-1 flex-col items-center justify-center gap-0.5 text-[10px]",
              more ? "text-fg" : "text-muted",
            )}
          >
            <Menu className="size-4" />
            Ещё
          </button>
        </div>
        {more ? (
          <div className="grid grid-cols-3 gap-1 border-t border-border p-2">
            {extra.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setView(item.id);
                    setMore(false);
                  }}
                  className="flex h-11 items-center justify-center gap-2 rounded-lg bg-surface-2 text-xs"
                >
                  <Icon className="size-3.5" />
                  {item.label}
                </button>
              );
            })}
          </div>
        ) : null}
      </nav>
    </div>
  );
}
