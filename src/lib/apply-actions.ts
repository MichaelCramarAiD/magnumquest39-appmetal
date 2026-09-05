import type { AssistantAction } from "@/lib/types";
import { useAppStore } from "@/lib/store";
import { groundTruthBoxes } from "@/lib/desktop-world";
import { sma, FAST_SMA, SLOW_SMA, positionQty, equity } from "@/lib/trade-engine";

export function runJs(source: string): string {
  const logs: string[] = [];
  const fakeConsole = {
    log: (...args: unknown[]) => logs.push(args.map(String).join(" ")),
    warn: (...args: unknown[]) => logs.push("warn: " + args.map(String).join(" ")),
    error: (...args: unknown[]) => logs.push("error: " + args.map(String).join(" ")),
  };
  try {
    const fn = new Function("console", `"use strict";\n${source}`);
    const result = fn(fakeConsole);
    const out = [...logs];
    if (result !== undefined) out.push(String(result));
    return out.join("\n") || "(нет вывода)";
  } catch (err) {
    return `ошибка: ${err instanceof Error ? err.message : String(err)}`;
  }
}

export function applyActions(actions: AssistantAction[]): string[] {
  const notes: string[] = [];
  const store = useAppStore.getState();
  for (const a of actions) {
    if (a.type === "mouse") {
      if (a.cmd === "move") {
        store.moveCursor(a.x, a.y);
        notes.push(`курсор (${Math.round(a.x)}, ${Math.round(a.y)})`);
      } else if (a.cmd === "click") {
        store.clickCursor();
        notes.push("клик");
      } else if (a.cmd === "type") {
        store.typeText(a.text);
        notes.push(`ввод «${a.text}»`);
      }
    } else if (a.type === "detect") {
      store.setDetections(groundTruthBoxes());
      store.setDetectLive(true);
      notes.push("детект YOLO на мониторе");
    } else if (a.type === "trade") {
      if (a.cmd === "start") store.setTradeRunning(true);
      if (a.cmd === "stop") store.setTradeRunning(false);
      if (a.cmd === "buy") store.manualTrade("Buy");
      if (a.cmd === "sell") store.manualTrade("Sell");
      const s = useAppStore.getState();
      const closes = s.candles.map((c) => c.c);
      const fast = sma(closes, FAST_SMA);
      const slow = sma(closes, SLOW_SMA);
      notes.push(
        `SMA ${fast?.toFixed(1) ?? "—"} / ${slow?.toFixed(1) ?? "—"} · позиция ${positionQty(s.fills)} · equity ${equity(s.candles, s.fills).toFixed(2)} · ${s.tradeRunning ? "run" : "pause"}`,
      );
    } else if (a.type === "code") {
      notes.push(runJs(a.source));
    }
  }
  return notes;
}
