export type ChatRole = "user" | "assistant";

export type AssistantAction =
  | { type: "mouse"; cmd: "move"; x: number; y: number }
  | { type: "mouse"; cmd: "click" }
  | { type: "mouse"; cmd: "type"; text: string }
  | { type: "detect" }
  | { type: "trade"; cmd: "start" | "stop" | "buy" | "sell" | "status" }
  | { type: "code"; lang: "js"; source: string }
  | { type: "rust" };

export type ChatMessage = {
  id: string;
  role: ChatRole;
  content: string;
  ts: number;
  actions?: AssistantAction[];
};

export type SettingsState = {
  language: "russian" | "english";
  censorship: boolean;
  priority: "max" | "balanced" | "eco";
  autonomousMode: boolean;
  maxCpu: number;
  maxRam: number;
};

export type DeviceStatus = {
  id: "win11" | "poco";
  name: string;
  online: boolean;
  ollama: boolean;
  yolo: boolean;
};

export type DetectedBox = {
  id: string;
  label: string;
  conf: number;
  x: number;
  y: number;
  w: number;
  h: number;
};

export type Candle = { t: number; o: number; h: number; l: number; c: number };

export type TradeFill = {
  id: string;
  side: "Buy" | "Sell";
  qty: number;
  price: number;
  ts: number;
};

export type ConsoleView = "chat" | "code" | "desk" | "trade" | "rust" | "nodes" | "settings";
