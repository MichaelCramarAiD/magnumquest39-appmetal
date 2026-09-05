import type { Candle, TradeFill } from "@/lib/types";

export const FAST_SMA = 10;
export const SLOW_SMA = 30;
export const TRADE_QTY = 0.001;
export const START_PRICE = 64250;

export function sma(data: number[], period: number): number | null {
  if (data.length < period) return null;
  const slice = data.slice(-period);
  return slice.reduce((a, b) => a + b, 0) / period;
}

export function nextCandle(prev: Candle, step: number): Candle {
  const drift = Math.sin(step / 18) * 18;
  const shock = Math.sin(step * 1.7) * 11 + Math.cos(step * 0.37) * 7;
  const noise = ((step * 17) % 19) - 9;
  const delta = drift * 0.15 + shock * 0.08 + noise * 0.4;
  const o = prev.c;
  const c = Math.max(12000, o + delta);
  const h = Math.max(o, c) + Math.abs(noise) * 0.35;
  const l = Math.min(o, c) - Math.abs(shock) * 0.12;
  return { t: prev.t + 60_000, o, h, l, c };
}

export function seedCandles(n = 80): Candle[] {
  const out: Candle[] = [];
  let cur: Candle = {
    t: Date.now() - n * 60_000,
    o: START_PRICE,
    h: START_PRICE,
    l: START_PRICE,
    c: START_PRICE,
  };
  for (let i = 0; i < n; i++) {
    cur = nextCandle(cur, i);
    out.push(cur);
  }
  return out;
}

export function equity(candles: Candle[], fills: TradeFill[]): number {
  let cash = 10_000;
  let pos = 0;
  for (const f of fills) {
    if (f.side === "Buy") {
      cash -= f.qty * f.price;
      pos += f.qty;
    } else {
      cash += f.qty * f.price;
      pos -= f.qty;
    }
  }
  const last = candles.at(-1)?.c ?? START_PRICE;
  return cash + pos * last;
}

export function positionQty(fills: TradeFill[]): number {
  return fills.reduce((q, f) => q + (f.side === "Buy" ? f.qty : -f.qty), 0);
}

export function signal(closes: number[], inPos: boolean): "Buy" | "Sell" | null {
  const fast = sma(closes, FAST_SMA);
  const slow = sma(closes, SLOW_SMA);
  if (fast == null || slow == null) return null;
  if (fast > slow && !inPos) return "Buy";
  if (fast < slow && inPos) return "Sell";
  return null;
}
