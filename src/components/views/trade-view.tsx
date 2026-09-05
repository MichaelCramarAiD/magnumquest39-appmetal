import { useMemo } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip as RTooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { Play, Pause } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAppStore } from "@/lib/store";
import { sma, FAST_SMA, SLOW_SMA, positionQty, equity, TRADE_QTY } from "@/lib/trade-engine";

export function TradeView() {
  const { candles, fills, tradeRunning, setTradeRunning, manualTrade, tickTrade } = useAppStore();
  const closes = candles.map((c) => c.c);
  const fast = sma(closes, FAST_SMA);
  const slow = sma(closes, SLOW_SMA);
  const pos = positionQty(fills);
  const eq = equity(candles, fills);
  const last = candles.at(-1);

  const chart = useMemo(() => {
    return candles.slice(-60).map((c, i, arr) => {
      const window = arr.slice(0, i + 1).map((x) => x.c);
      const full = [...closes.slice(0, closes.length - arr.length), ...window];
      return {
        i,
        c: Number(c.c.toFixed(1)),
        fast: sma(full, FAST_SMA),
        slow: sma(full, SLOW_SMA),
      };
    });
  }, [candles, closes]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-medium tracking-tight">Торговый агент</h1>
          <p className="mt-1 max-w-xl text-sm text-muted">
            Бумажный SMA-кроссовер BTCUSDT (fast {FAST_SMA} / slow {SLOW_SMA}). Ключи Bybit не подключаются —
            это аудит стратегии, не боевой счёт.
          </p>
        </div>
        <Badge tone="warn">paper only</Badge>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-4">
        {[
          { k: "цена", v: last ? last.c.toFixed(1) : "—" },
          { k: "fast", v: fast?.toFixed(1) ?? "сбор…" },
          { k: "slow", v: slow?.toFixed(1) ?? "сбор…" },
          { k: "equity", v: eq.toFixed(2) },
        ].map((s) => (
          <div key={s.k} className="rounded-2xl bg-surface px-4 py-3 shadow-[var(--shadow-border)]">
            <div className="text-[11px] uppercase tracking-wide text-muted">{s.k}</div>
            <div className="mt-1 font-mono text-lg tabular-nums">{s.v}</div>
          </div>
        ))}
      </div>

      <div className="mt-3 h-56 rounded-2xl bg-surface p-3 shadow-[var(--shadow-border)]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chart} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid stroke="#2a333c" vertical={false} />
            <XAxis dataKey="i" hide />
            <YAxis domain={["auto", "auto"]} tick={{ fill: "#8b97a3", fontSize: 10 }} width={48} />
            <RTooltip
              contentStyle={{ background: "#151a1f", border: "1px solid #2a333c", borderRadius: 8, fontSize: 12 }}
              labelStyle={{ display: "none" }}
            />
            <Line type="monotone" dataKey="c" stroke="#d6dde4" dot={false} strokeWidth={1.6} />
            <Line type="monotone" dataKey="fast" stroke="#9eb0c0" dot={false} strokeWidth={1} />
            <Line type="monotone" dataKey="slow" stroke="#66717c" dot={false} strokeWidth={1} strokeDasharray="4 4" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <Button onClick={() => setTradeRunning(!tradeRunning)}>
          {tradeRunning ? <Pause /> : <Play />}
          {tradeRunning ? "Пауза" : "Старт агента"}
        </Button>
        <Button variant="secondary" onClick={() => tickTrade()}>
          Шаг
        </Button>
        <Button variant="secondary" onClick={() => manualTrade("Buy")} disabled={pos > 0}>
          Buy {TRADE_QTY}
        </Button>
        <Button variant="secondary" onClick={() => manualTrade("Sell")} disabled={pos <= 0}>
          Sell
        </Button>
        <span className="self-center text-xs text-muted">позиция {pos} BTC</span>
      </div>

      <div className="mt-4 rounded-2xl bg-surface p-4 shadow-[var(--shadow-border)]">
        <h2 className="text-sm font-medium">Лента сделок</h2>
        <ul className="mt-2 max-h-48 space-y-1 overflow-auto font-mono text-xs">
          {fills.length === 0 ? <li className="text-muted">Пока пусто.</li> : null}
          {[...fills].reverse().map((f) => (
            <li key={f.id} className="flex justify-between gap-3">
              <span className={f.side === "Buy" ? "text-ok" : "text-danger"}>{f.side}</span>
              <span className="tabular-nums text-muted">{f.qty}</span>
              <span className="tabular-nums">{f.price.toFixed(1)}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
