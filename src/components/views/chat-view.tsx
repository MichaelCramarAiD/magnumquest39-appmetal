import { FormEvent, useEffect, useRef, useState } from "react";
import { ArrowUp, LoaderCircle, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/lib/store";
import { askAssistant } from "@/lib/assistant";
import { parseActions, routeLocal } from "@/lib/local-router";
import { applyActions } from "@/lib/apply-actions";
import { sma, FAST_SMA, SLOW_SMA, positionQty, equity } from "@/lib/trade-engine";
import { cn } from "@/lib/cn";

const SUGGEST = [
  { label: "Курсор вправо", text: "Перемести курсор на 120 пикселей вправо" },
  { label: "Объекты", text: "Найди объекты на мониторе" },
  { label: "MP5", text: "Оружие mp5 в Rust" },
  { label: "SMA", text: "Статус SMA" },
];

export function ChatView() {
  const { messages, addMessage, clearMessages, aiAvailable, candles, fills, tradeRunning, cursor } =
    useAppStore();
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  }, [messages.length, busy]);

  async function send(text: string) {
    const q = text.trim();
    if (!q || busy) return;
    setDraft("");
    addMessage({ role: "user", content: q });
    setBusy(true);
    try {
      const local = routeLocal(q);
      if (local.handled) {
        let extra = "";
        if (local.actions.some((a) => a.type === "trade" && a.cmd === "status")) {
          const closes = candles.map((c) => c.c);
          extra = `\n\nfast ${sma(closes, FAST_SMA)?.toFixed(1) ?? "—"} · slow ${sma(closes, SLOW_SMA)?.toFixed(1) ?? "—"} · pos ${positionQty(fills)} · equity ${equity(candles, fills).toFixed(0)} · ${tradeRunning ? "run" : "idle"}`;
        }
        const notes = applyActions(local.actions);
        const showNotes = notes.length && !local.actions.some((a) => a.type === "rust");
        addMessage({
          role: "assistant",
          content: local.reply + extra + (showNotes ? `\n\n${notes.join("\n")}` : ""),
          actions: local.actions,
        });
        return;
      }

      const history = [
        ...messages.slice(-6).map((m) => ({
          role: m.role === "assistant" ? ("assistant" as const) : ("user" as const),
          content: m.content,
        })),
        { role: "user" as const, content: q },
      ];
      const res = await askAssistant({ data: { messages: history } });
      if (!res.ok) {
        addMessage({
          role: "assistant",
          content:
            res.error === "offline"
              ? "Языковая модель недоступна. Локальные модули работают: курсор, детект, код, SMA, справочник Rust."
              : `Модель не ответила (${res.error}). Локальные модули доступны.`,
        });
        return;
      }
      const parsed = parseActions(res.text);
      if (parsed.actions.length) applyActions(parsed.actions);
      addMessage({ role: "assistant", content: parsed.clean || res.text, actions: parsed.actions });
    } finally {
      setBusy(false);
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    void send(draft);
  }

  return (
    <div className="mx-auto flex h-full max-w-3xl flex-col px-4 pt-6">
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-medium tracking-tight">Чат</h1>
          <p className="mt-1 text-sm text-muted">
            Команды идут в локальные модули. Свободный текст — в модель, если она на связи.
          </p>
        </div>
        {messages.length > 0 ? (
          <Button variant="ghost" size="sm" onClick={clearMessages} aria-label="Очистить">
            <Trash2 />
          </Button>
        ) : null}
      </div>

      <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto pr-1">
        {messages.length === 0 ? (
          <div className="grid gap-2 sm:grid-cols-2">
            {SUGGEST.map((s) => (
              <button
                key={s.label}
                type="button"
                onClick={() => void send(s.text)}
                className="rounded-2xl bg-surface p-4 text-left shadow-[var(--shadow-border)] transition-[box-shadow] duration-150 hover:shadow-[var(--shadow-border-hover)]"
              >
                <div className="text-sm font-medium">{s.label}</div>
                <div className="mt-1 text-xs text-muted">{s.text}</div>
              </button>
            ))}
          </div>
        ) : (
          <ul className="flex flex-col gap-3 pb-4">
            {messages.map((m) => (
              <li
                key={m.id}
                className={cn(
                  "max-w-[92%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed",
                  m.role === "user"
                    ? "ml-auto rounded-br-md bg-primary text-primary-fg"
                    : "mr-auto rounded-bl-md bg-surface text-fg shadow-[var(--shadow-border)]",
                )}
              >
                <p className="whitespace-pre-wrap">{m.content}</p>
                {m.actions && m.actions.length > 0 ? (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {m.actions.map((a, i) => (
                      <span
                        key={i}
                        className={cn(
                          "rounded-full px-2 py-0.5 font-mono text-[10px]",
                          m.role === "user" ? "bg-primary-fg/10" : "bg-surface-2 text-muted",
                        )}
                      >
                        {a.type}
                      </span>
                    ))}
                  </div>
                ) : null}
              </li>
            ))}
            {busy ? (
              <li className="mr-auto flex items-center gap-2 rounded-2xl bg-surface px-3.5 py-2.5 text-sm text-muted shadow-[var(--shadow-border)]">
                <LoaderCircle className="size-3.5 animate-spin" />
                думаю
              </li>
            ) : null}
          </ul>
        )}
      </div>

      <form onSubmit={onSubmit} className="sticky bottom-0 mt-3 flex items-end gap-2 bg-bg py-3">
        <label className="sr-only" htmlFor="chat-input">
          Сообщение
        </label>
        <textarea
          id="chat-input"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              void send(draft);
            }
          }}
          rows={1}
          placeholder={aiAvailable === false ? "Локальные команды…" : "Сообщение или команда…"}
          className="min-h-11 max-h-32 flex-1 resize-none rounded-lg border border-border bg-surface px-3 py-2.5 text-sm placeholder:text-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
        />
        <Button type="submit" size="icon" disabled={busy || !draft.trim()} aria-label="Отправить">
          <ArrowUp />
        </Button>
      </form>
      <p className="mb-2 hidden text-[11px] text-subtle md:block">
        Курсор {Math.round(cursor.x)},{Math.round(cursor.y)} · Enter отправляет
      </p>
    </div>
  );
}
