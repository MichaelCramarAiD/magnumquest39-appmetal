import { askRust } from "@/lib/rust-kb";
import type { AssistantAction } from "@/lib/types";

export type RouteHit = {
  handled: boolean;
  reply: string;
  actions: AssistantAction[];
};

const MOVE =
  /(?:перемест(?:и|ить)|move|курсор).{0,24}?(-?\d+)\s*(?:px|пикс)?\s*(вправо|влево|вверх|вниз|right|left|up|down)?/i;
const MOVE_TO = /(?:на координаты|moveTo|к точке)\s*\(?\s*(-?\d+)\s*[,; ]\s*(-?\d+)/i;
const CLICK = /(?:кликн|click|нажми|tap)/i;
const TYPE = /(?:напечатай|введи|type)\s+["«](.+?)["»]/i;
const DETECT = /(?:найди объект|detect|yolo|что на (?:экране|мониторе)|распознай)/i;
const TRADE_START = /(?:запусти|start).{0,12}(?:торг|агент|sma)/i;
const TRADE_STOP = /(?:останови|stop).{0,12}(?:торг|агент)/i;
const TRADE_BUY = /(?:купи|buy).{0,8}(?:btc|bitcoin)?/i;
const TRADE_SELL = /(?:продай|sell).{0,8}(?:btc|bitcoin)?/i;
const TRADE_ST = /(?:статус.{0,8}(?:sma|торг)|sma|позиция|pnl|p&l)/i;
const CODE_JS = /```(?:js|javascript)\n([\s\S]+?)```/i;
const CODE_RUN = /(?:выполни|run|запусти код)\s*[:\n]\s*([\s\S]+)/i;
const RUST =
  /(?:rust|раст|оружие|лут|база|рейд|пвп|ak-?47|mp5|tommy|lr-?300|сера|металл|взрывчат)/i;
const HELP = /(?:помощь|что ты умеешь|help|команды)/i;

export function routeLocal(text: string): RouteHit {
  const t = text.trim();
  if (!t) return { handled: false, reply: "", actions: [] };

  if (HELP.test(t) && t.length < 48) {
    return {
      handled: true,
      reply:
        "Модули: чат, код, курсор, детект YOLO, бумажный SMA BTCUSDT, справочник Rust, узлы Windows 11 / POCO F5.",
      actions: [],
    };
  }

  const to = t.match(MOVE_TO);
  if (to) {
    const x = Number(to[1]);
    const y = Number(to[2]);
    return {
      handled: true,
      reply: `Курсор → (${x}, ${y}).`,
      actions: [{ type: "mouse", cmd: "move", x, y }],
    };
  }

  const mv = t.match(MOVE);
  if (mv) {
    const n = Number(mv[1]);
    const dir = (mv[2] ?? "вправо").toLowerCase();
    let x = 280;
    let y = 180;
    if (dir.includes("прав") || dir === "right") x = 280 + n;
    else if (dir.includes("лев") || dir === "left") x = 280 - n;
    else if (dir.includes("верх") || dir === "up") y = 180 - n;
    else y = 180 + n;
    return {
      handled: true,
      reply: `Смещаю курсор на ${n} px (${dir}).`,
      actions: [{ type: "mouse", cmd: "move", x, y }],
    };
  }

  const typed = t.match(TYPE);
  if (typed) {
    return {
      handled: true,
      reply: `Ввод: «${typed[1]}».`,
      actions: [{ type: "mouse", cmd: "type", text: typed[1] }],
    };
  }

  if (CLICK.test(t) && t.length < 80) {
    return { handled: true, reply: "Клик по текущим координатам.", actions: [{ type: "mouse", cmd: "click" }] };
  }
  if (DETECT.test(t)) {
    return { handled: true, reply: "Запускаю детект на виртуальном мониторе.", actions: [{ type: "detect" }] };
  }
  if (TRADE_START.test(t)) {
    return {
      handled: true,
      reply: "Бумажный агент SMA запущен. Реальные ордера не отправляются.",
      actions: [{ type: "trade", cmd: "start" }],
    };
  }
  if (TRADE_STOP.test(t)) {
    return { handled: true, reply: "Агент остановлен.", actions: [{ type: "trade", cmd: "stop" }] };
  }
  if (TRADE_BUY.test(t) && t.length < 64) {
    return { handled: true, reply: "Бумажная покупка BTCUSDT.", actions: [{ type: "trade", cmd: "buy" }] };
  }
  if (TRADE_SELL.test(t) && t.length < 64) {
    return { handled: true, reply: "Бумажная продажа BTCUSDT.", actions: [{ type: "trade", cmd: "sell" }] };
  }
  if (TRADE_ST.test(t) && t.length < 80) {
    return { handled: true, reply: "Снимаю статус SMA.", actions: [{ type: "trade", cmd: "status" }] };
  }
  const js = t.match(CODE_JS);
  if (js) {
    return { handled: true, reply: "Выполняю JavaScript локально.", actions: [{ type: "code", lang: "js", source: js[1] }] };
  }
  const run = t.match(CODE_RUN);
  if (run && run[1].length < 800) {
    return { handled: true, reply: "Выполняю фрагмент.", actions: [{ type: "code", lang: "js", source: run[1] }] };
  }
  if (RUST.test(t)) {
    return { handled: true, reply: askRust(t), actions: [{ type: "rust" }] };
  }
  return { handled: false, reply: "", actions: [] };
}

export function parseActions(text: string): { clean: string; actions: AssistantAction[] } {
  const actions: AssistantAction[] = [];
  const clean = text
    .replace(/^ACTION\s+(.+)$/gim, (_, body: string) => {
      const p = body.trim().split(/\s+/);
      const head = p[0]?.toLowerCase();
      if (head === "mouse" && p[1] === "move") {
        actions.push({ type: "mouse", cmd: "move", x: Number(p[2]) || 0, y: Number(p[3]) || 0 });
      } else if (head === "mouse" && p[1] === "click") {
        actions.push({ type: "mouse", cmd: "click" });
      } else if (head === "mouse" && p[1] === "type") {
        actions.push({ type: "mouse", cmd: "type", text: p.slice(2).join(" ") });
      } else if (head === "detect") {
        actions.push({ type: "detect" });
      } else if (head === "trade") {
        const cmd = p[1] as "start" | "stop" | "buy" | "sell" | "status";
        if (["start", "stop", "buy", "sell", "status"].includes(cmd)) {
          actions.push({ type: "trade", cmd });
        }
      } else if (head === "code") {
        actions.push({ type: "code", lang: "js", source: p.slice(1).join(" ") });
      }
      return "";
    })
    .trim();
  return { clean, actions };
}
