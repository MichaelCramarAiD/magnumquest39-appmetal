import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type {
  ChatMessage,
  ConsoleView,
  DetectedBox,
  DeviceStatus,
  SettingsState,
  Candle,
  TradeFill,
} from "@/lib/types";
import { seedCandles, nextCandle, signal, positionQty, TRADE_QTY } from "@/lib/trade-engine";

function uid() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

type Cursor = { x: number; y: number };

type AppState = {
  view: ConsoleView;
  settings: SettingsState;
  messages: ChatMessage[];
  aiAvailable: boolean | null;
  devices: DeviceStatus[];
  deployLog: string[];
  deploying: boolean;
  cursor: Cursor;
  lastClick: Cursor | null;
  typedBuffer: string;
  detections: DetectedBox[];
  detectLive: boolean;
  candles: Candle[];
  fills: TradeFill[];
  tradeRunning: boolean;
  tradeTick: number;
  cpu: number;
  ram: number;
  setView: (v: ConsoleView) => void;
  setSettings: (p: Partial<SettingsState>) => void;
  addMessage: (m: Omit<ChatMessage, "id" | "ts"> & { id?: string; ts?: number }) => void;
  clearMessages: () => void;
  setAiAvailable: (v: boolean) => void;
  moveCursor: (x: number, y: number) => void;
  clickCursor: () => void;
  typeText: (text: string) => void;
  setDetections: (boxes: DetectedBox[]) => void;
  setDetectLive: (v: boolean) => void;
  toggleDevice: (id: DeviceStatus["id"]) => void;
  appendDeploy: (line: string) => void;
  setDeploying: (v: boolean) => void;
  resetDeploy: () => void;
  tickTrade: () => void;
  setTradeRunning: (v: boolean) => void;
  manualTrade: (side: "Buy" | "Sell") => void;
  pulseResources: () => void;
};

const initialDevices: DeviceStatus[] = [
  { id: "win11", name: "Windows 11", online: true, ollama: true, yolo: true },
  { id: "poco", name: "POCO F5", online: true, ollama: true, yolo: false },
];

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      view: "chat",
      settings: {
        language: "russian",
        censorship: false,
        priority: "max",
        autonomousMode: true,
        maxCpu: 0.7,
        maxRam: 0.6,
      },
      messages: [],
      aiAvailable: null,
      devices: initialDevices,
      deployLog: [],
      deploying: false,
      cursor: { x: 280, y: 180 },
      lastClick: null,
      typedBuffer: "",
      detections: [],
      detectLive: false,
      candles: seedCandles(80),
      fills: [],
      tradeRunning: false,
      tradeTick: 80,
      cpu: 18,
      ram: 34,
      setView: (v) => set({ view: v }),
      setSettings: (p) => set({ settings: { ...get().settings, ...p } }),
      addMessage: (m) =>
        set({
          messages: [
            ...get().messages,
            {
              id: m.id ?? uid(),
              ts: m.ts ?? Date.now(),
              role: m.role,
              content: m.content,
              actions: m.actions,
            },
          ].slice(-120),
        }),
      clearMessages: () => set({ messages: [] }),
      setAiAvailable: (v) => set({ aiAvailable: v }),
      moveCursor: (x, y) =>
        set({
          cursor: { x: Math.max(8, Math.min(792, x)), y: Math.max(8, Math.min(432, y)) },
        }),
      clickCursor: () => set({ lastClick: { ...get().cursor } }),
      typeText: (text) => set({ typedBuffer: (get().typedBuffer + text).slice(-80) }),
      setDetections: (boxes) => set({ detections: boxes }),
      setDetectLive: (v) => set({ detectLive: v }),
      toggleDevice: (id) =>
        set({
          devices: get().devices.map((d) => (d.id === id ? { ...d, online: !d.online } : d)),
        }),
      appendDeploy: (line) => set({ deployLog: [...get().deployLog, line].slice(-40) }),
      setDeploying: (v) => set({ deploying: v }),
      resetDeploy: () => set({ deployLog: [], deploying: false }),
      tickTrade: () => {
        const { candles, fills, tradeTick, tradeRunning } = get();
        const last = candles.at(-1);
        if (!last) return;
        const next = nextCandle(last, tradeTick + 1);
        const nextCandles = [...candles, next].slice(-120);
        const closes = nextCandles.map((c) => c.c);
        const inPos = positionQty(fills) > 0;
        let nextFills = fills;
        if (tradeRunning) {
          const sig = signal(closes, inPos);
          if (sig) {
            nextFills = [
              ...fills,
              { id: uid(), side: sig, qty: TRADE_QTY, price: next.c, ts: Date.now() },
            ].slice(-40);
          }
        }
        set({ candles: nextCandles, fills: nextFills, tradeTick: tradeTick + 1 });
      },
      setTradeRunning: (v) => set({ tradeRunning: v }),
      manualTrade: (side) => {
        const last = get().candles.at(-1);
        if (!last) return;
        const inPos = positionQty(get().fills) > 0;
        if (side === "Buy" && inPos) return;
        if (side === "Sell" && !inPos) return;
        set({
          fills: [...get().fills, { id: uid(), side, qty: TRADE_QTY, price: last.c, ts: Date.now() }],
        });
      },
      pulseResources: () => {
        const { settings, tradeRunning, detectLive, deploying } = get();
        const load = (tradeRunning ? 8 : 0) + (detectLive ? 14 : 0) + (deploying ? 22 : 0);
        const capCpu = settings.maxCpu * 100;
        const capRam = settings.maxRam * 100;
        const cpu = Math.min(capCpu, 12 + load + ((Date.now() / 800) % 7));
        const ram = Math.min(capRam, 28 + load * 0.8 + ((Date.now() / 1100) % 5));
        set({ cpu, ram });
      },
    }),
    {
      name: "artaid-store",
      skipHydration: true,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        settings: s.settings,
        messages: s.messages.slice(-40),
        devices: s.devices,
        fills: s.fills,
      }),
    },
  ),
);
