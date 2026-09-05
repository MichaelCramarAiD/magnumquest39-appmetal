import { i as __toESM } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { v as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as TSS_SERVER_FUNCTION, r as getServerFnById, t as createServerFn } from "./ssr.mjs";
import { a as Settings2, c as Play, d as MessageSquare, f as Menu, g as ArrowUp, h as CameraOff, i as Shield, l as Pause, m as ChartLine, n as Trash2, o as Server, p as LoaderCircle, r as Terminal, s as ScanSearch, u as Monitor } from "../_libs/lucide-react.mjs";
import { n as clsx, t as cva } from "../_libs/class-variance-authority+clsx.mjs";
import { t as twMerge } from "../_libs/tailwind-merge.mjs";
import { n as persist, r as create, t as createJSONStorage } from "../_libs/zustand.mjs";
import { t as Slot } from "../_libs/radix-ui__react-slot.mjs";
import { a as CartesianGrid, i as Line, n as YAxis, o as ResponsiveContainer, r as XAxis, s as Tooltip, t as LineChart } from "../_libs/recharts+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-C8KKIn1I.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
function Badge({ className, tone = "neutral", children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", tone === "neutral" && "bg-surface-2 text-muted", tone === "ok" && "bg-ok/15 text-ok", tone === "warn" && "bg-warn/15 text-warn", tone === "danger" && "bg-danger/15 text-danger", className),
		children
	});
}
var TRADE_QTY = .001;
var START_PRICE = 64250;
function sma(data, period) {
	if (data.length < period) return null;
	return data.slice(-period).reduce((a, b) => a + b, 0) / period;
}
function nextCandle(prev, step) {
	const drift = Math.sin(step / 18) * 18;
	const shock = Math.sin(step * 1.7) * 11 + Math.cos(step * .37) * 7;
	const noise = step * 17 % 19 - 9;
	const delta = drift * .15 + shock * .08 + noise * .4;
	const o = prev.c;
	const c = Math.max(12e3, o + delta);
	const h = Math.max(o, c) + Math.abs(noise) * .35;
	const l = Math.min(o, c) - Math.abs(shock) * .12;
	return {
		t: prev.t + 6e4,
		o,
		h,
		l,
		c
	};
}
function seedCandles(n = 80) {
	const out = [];
	let cur = {
		t: Date.now() - n * 6e4,
		o: START_PRICE,
		h: START_PRICE,
		l: START_PRICE,
		c: START_PRICE
	};
	for (let i = 0; i < n; i++) {
		cur = nextCandle(cur, i);
		out.push(cur);
	}
	return out;
}
function equity(candles, fills) {
	let cash = 1e4;
	let pos = 0;
	for (const f of fills) if (f.side === "Buy") {
		cash -= f.qty * f.price;
		pos += f.qty;
	} else {
		cash += f.qty * f.price;
		pos -= f.qty;
	}
	const last = candles.at(-1)?.c ?? 64250;
	return cash + pos * last;
}
function positionQty(fills) {
	return fills.reduce((q, f) => q + (f.side === "Buy" ? f.qty : -f.qty), 0);
}
function signal(closes, inPos) {
	const fast = sma(closes, 10);
	const slow = sma(closes, 30);
	if (fast == null || slow == null) return null;
	if (fast > slow && !inPos) return "Buy";
	if (fast < slow && inPos) return "Sell";
	return null;
}
function uid() {
	return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
var initialDevices = [{
	id: "win11",
	name: "Windows 11",
	online: true,
	ollama: true,
	yolo: true
}, {
	id: "poco",
	name: "POCO F5",
	online: true,
	ollama: true,
	yolo: false
}];
var useAppStore = create()(persist((set, get) => ({
	view: "chat",
	settings: {
		language: "russian",
		censorship: false,
		priority: "max",
		autonomousMode: true,
		maxCpu: .7,
		maxRam: .6
	},
	messages: [],
	aiAvailable: null,
	devices: initialDevices,
	deployLog: [],
	deploying: false,
	cursor: {
		x: 280,
		y: 180
	},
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
	setSettings: (p) => set({ settings: {
		...get().settings,
		...p
	} }),
	addMessage: (m) => set({ messages: [...get().messages, {
		id: m.id ?? uid(),
		ts: m.ts ?? Date.now(),
		role: m.role,
		content: m.content,
		actions: m.actions
	}].slice(-120) }),
	clearMessages: () => set({ messages: [] }),
	setAiAvailable: (v) => set({ aiAvailable: v }),
	moveCursor: (x, y) => set({ cursor: {
		x: Math.max(8, Math.min(792, x)),
		y: Math.max(8, Math.min(432, y))
	} }),
	clickCursor: () => set({ lastClick: { ...get().cursor } }),
	typeText: (text) => set({ typedBuffer: (get().typedBuffer + text).slice(-80) }),
	setDetections: (boxes) => set({ detections: boxes }),
	setDetectLive: (v) => set({ detectLive: v }),
	toggleDevice: (id) => set({ devices: get().devices.map((d) => d.id === id ? {
		...d,
		online: !d.online
	} : d) }),
	appendDeploy: (line) => set({ deployLog: [...get().deployLog, line].slice(-40) }),
	setDeploying: (v) => set({ deploying: v }),
	resetDeploy: () => set({
		deployLog: [],
		deploying: false
	}),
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
			if (sig) nextFills = [...fills, {
				id: uid(),
				side: sig,
				qty: TRADE_QTY,
				price: next.c,
				ts: Date.now()
			}].slice(-40);
		}
		set({
			candles: nextCandles,
			fills: nextFills,
			tradeTick: tradeTick + 1
		});
	},
	setTradeRunning: (v) => set({ tradeRunning: v }),
	manualTrade: (side) => {
		const last = get().candles.at(-1);
		if (!last) return;
		const inPos = positionQty(get().fills) > 0;
		if (side === "Buy" && inPos) return;
		if (side === "Sell" && !inPos) return;
		set({ fills: [...get().fills, {
			id: uid(),
			side,
			qty: TRADE_QTY,
			price: last.c,
			ts: Date.now()
		}] });
	},
	pulseResources: () => {
		const { settings, tradeRunning, detectLive, deploying } = get();
		const load = (tradeRunning ? 8 : 0) + (detectLive ? 14 : 0) + (deploying ? 22 : 0);
		const capCpu = settings.maxCpu * 100;
		const capRam = settings.maxRam * 100;
		set({
			cpu: Math.min(capCpu, 12 + load + Date.now() / 800 % 7),
			ram: Math.min(capRam, 28 + load * .8 + Date.now() / 1100 % 5)
		});
	}
}), {
	name: "artaid-store",
	skipHydration: true,
	storage: createJSONStorage(() => localStorage),
	partialize: (s) => ({
		settings: s.settings,
		messages: s.messages.slice(-40),
		devices: s.devices,
		fills: s.fills
	})
}));
var createSsrRpc = (functionId) => {
	const url = "/_serverFn/" + functionId;
	const serverFnMeta = { id: functionId };
	const fn = async (...args) => {
		return (await getServerFnById(functionId, { origin: "server" }))(...args);
	};
	return Object.assign(fn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var getAiStatus = createServerFn({ method: "GET" }).handler(createSsrRpc("1466462393368fa5e7f55b294f521acc0ca812e1048cbafb6a2147803675c486"));
var askAssistant = createServerFn({ method: "POST" }).validator((input) => input).handler(createSsrRpc("22e4dba8495f5df197fa4985882acdd88db22737883191da08fec777b668205d"));
var buttonVariants = cva("inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-[opacity,transform,background-color,box-shadow] duration-[var(--motion-quick)] ease-[var(--ease-out)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 disabled:pointer-events-none disabled:opacity-40 active:scale-[0.98] [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0", {
	variants: {
		variant: {
			default: "bg-primary text-primary-fg hover:opacity-90",
			secondary: "bg-surface-2 text-fg shadow-[var(--shadow-border)] hover:shadow-[var(--shadow-border-hover)]",
			ghost: "text-muted hover:bg-surface-2 hover:text-fg",
			outline: "border border-border bg-transparent text-fg hover:bg-surface-2",
			danger: "bg-danger text-fg hover:opacity-90"
		},
		size: {
			default: "h-11 px-4",
			sm: "h-9 px-3 text-xs",
			lg: "h-12 px-5",
			icon: "size-11"
		}
	},
	defaultVariants: {
		variant: "default",
		size: "default"
	}
});
function Button({ className, variant, size, asChild = false, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(asChild ? Slot : "button", {
		className: cn(buttonVariants({
			variant,
			size,
			className
		})),
		...props
	});
}
var WEAPONS = {
	ak47: {
		name: "AK-47",
		damage: 50,
		cost: 200,
		ammo: "5.56",
		note: "Универсал для рейда и PvP. Короткие очереди."
	},
	mp5: {
		name: "MP5",
		damage: 35,
		cost: 150,
		ammo: "Pistol",
		note: "Сильнее вблизи, слабее на дистанции."
	},
	tommy: {
		name: "Tommy Gun",
		damage: 38,
		cost: 100,
		ammo: "Pistol",
		note: "Ранний автомат. Хорош до LR/AK."
	},
	lr300: {
		name: "LR-300",
		damage: 40,
		cost: 175,
		ammo: "5.56",
		note: "Меньше отдачи, чем у AK."
	},
	bolt: {
		name: "Bolt Action",
		damage: 80,
		cost: 250,
		ammo: "5.56",
		note: "Один точный выстрел, затем смена позиции."
	},
	custom: {
		name: "Custom SMG",
		damage: 30,
		cost: 80,
		ammo: "Pistol",
		note: "Дешёвый старт. Не основное в рейде."
	}
};
function includesAny(q, words) {
	return words.some((w) => q.includes(w));
}
function askRust(question) {
	const q = question.toLowerCase();
	for (const [key, w] of Object.entries(WEAPONS)) if (q.includes(key) || q.includes(w.name.toLowerCase())) return `${w.name}: урон ${w.damage}, стоимость ${w.cost} металла, патроны ${w.ammo}. ${w.note}`;
	if (includesAny(q, [
		"оружие",
		"weapon",
		"gun",
		"автомат",
		"винтов"
	])) return "Стартовый набор: Custom → Tommy/MP5 → AK или LR. Bolt — если есть позиция. Спросите модель.";
	if (includesAny(q, [
		"лут",
		"loot",
		"ресурс",
		"ящик",
		"сундук",
		"бочка"
	])) {
		if (includesAny(q, ["воен", "military"])) return "Военные ящики и оружейные: оружие, броня, компоненты.";
		if (includesAny(q, ["монумент", "monument"])) return "Сундуки и бочки у монументов: металлолом, компоненты, еда.";
		if (includesAny(q, ["шахт", "подзем"])) return "Шахты: сера, руда. Берите кирку и свет.";
		if (includesAny(q, ["нефть", "oil"])) return "Нефтяная вышка: элитный лут, высокий риск.";
		return "Лут: military — оружие; monuments — компоненты; underground — сера. Уточните точку.";
	}
	if (includesAny(q, [
		"база",
		"base",
		"строить",
		"фундамент",
		"стена"
	])) return "База: фундамент → треугольные стены → шкаф → печи. Не светите TC с улицы. Серу храните отдельно.";
	if (includesAny(q, [
		"цена",
		"price",
		"продать",
		"купить",
		"рынок",
		"сер"
	])) {
		if (includesAny(q, ["сер", "sulfur"])) return "Сера ~100 ₽/ед. Копить пачками до рейда.";
		if (includesAny(q, ["металл", "metal"])) return "Металл ~2 ₽/ед. Дешёвый, объёмный.";
		if (includesAny(q, ["взрыв", "c4"])) return "Взрывчатка ~50 ₽. Не продавайте в минус перед вайпом.";
		return "Ориентир: сера 100, металл 2, взрывчатка 50.";
	}
	if (includesAny(q, ["рейд", "raid"])) return "Рейд: считайте серу заранее. Satchel на дерево, C4 на бронь. Уходите по таймеру, не по луту.";
	if (includesAny(q, [
		"пвп",
		"pvp",
		"бой",
		"тактик"
	])) return "PvP: звук важнее прицела. Не спринтуйте на гребне. Медикаменты в хоткеях 4–5.";
	return "Могу по Rust: оружие, лут, база, цены, рейд, PvP. Сформулируйте короче.";
}
var MOVE = /(?:перемест(?:и|ить)|move|курсор).{0,24}?(-?\d+)\s*(?:px|пикс)?\s*(вправо|влево|вверх|вниз|right|left|up|down)?/i;
var MOVE_TO = /(?:на координаты|moveTo|к точке)\s*\(?\s*(-?\d+)\s*[,; ]\s*(-?\d+)/i;
var CLICK = /(?:кликн|click|нажми|tap)/i;
var TYPE = /(?:напечатай|введи|type)\s+["«](.+?)["»]/i;
var DETECT = /(?:найди объект|detect|yolo|что на (?:экране|мониторе)|распознай)/i;
var TRADE_START = /(?:запусти|start).{0,12}(?:торг|агент|sma)/i;
var TRADE_STOP = /(?:останови|stop).{0,12}(?:торг|агент)/i;
var TRADE_BUY = /(?:купи|buy).{0,8}(?:btc|bitcoin)?/i;
var TRADE_SELL = /(?:продай|sell).{0,8}(?:btc|bitcoin)?/i;
var TRADE_ST = /(?:статус.{0,8}(?:sma|торг)|sma|позиция|pnl|p&l)/i;
var CODE_JS = /```(?:js|javascript)\n([\s\S]+?)```/i;
var CODE_RUN = /(?:выполни|run|запусти код)\s*[:\n]\s*([\s\S]+)/i;
var RUST = /(?:rust|раст|оружие|лут|база|рейд|пвп|ak-?47|mp5|tommy|lr-?300|сера|металл|взрывчат)/i;
var HELP = /(?:помощь|что ты умеешь|help|команды)/i;
function routeLocal(text) {
	const t = text.trim();
	if (!t) return {
		handled: false,
		reply: "",
		actions: []
	};
	if (HELP.test(t) && t.length < 48) return {
		handled: true,
		reply: "Модули: чат, код, курсор, детект YOLO, бумажный SMA BTCUSDT, справочник Rust, узлы Windows 11 / POCO F5.",
		actions: []
	};
	const to = t.match(MOVE_TO);
	if (to) {
		const x = Number(to[1]);
		const y = Number(to[2]);
		return {
			handled: true,
			reply: `Курсор → (${x}, ${y}).`,
			actions: [{
				type: "mouse",
				cmd: "move",
				x,
				y
			}]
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
			actions: [{
				type: "mouse",
				cmd: "move",
				x,
				y
			}]
		};
	}
	const typed = t.match(TYPE);
	if (typed) return {
		handled: true,
		reply: `Ввод: «${typed[1]}».`,
		actions: [{
			type: "mouse",
			cmd: "type",
			text: typed[1]
		}]
	};
	if (CLICK.test(t) && t.length < 80) return {
		handled: true,
		reply: "Клик по текущим координатам.",
		actions: [{
			type: "mouse",
			cmd: "click"
		}]
	};
	if (DETECT.test(t)) return {
		handled: true,
		reply: "Запускаю детект на виртуальном мониторе.",
		actions: [{ type: "detect" }]
	};
	if (TRADE_START.test(t)) return {
		handled: true,
		reply: "Бумажный агент SMA запущен. Реальные ордера не отправляются.",
		actions: [{
			type: "trade",
			cmd: "start"
		}]
	};
	if (TRADE_STOP.test(t)) return {
		handled: true,
		reply: "Агент остановлен.",
		actions: [{
			type: "trade",
			cmd: "stop"
		}]
	};
	if (TRADE_BUY.test(t) && t.length < 64) return {
		handled: true,
		reply: "Бумажная покупка BTCUSDT.",
		actions: [{
			type: "trade",
			cmd: "buy"
		}]
	};
	if (TRADE_SELL.test(t) && t.length < 64) return {
		handled: true,
		reply: "Бумажная продажа BTCUSDT.",
		actions: [{
			type: "trade",
			cmd: "sell"
		}]
	};
	if (TRADE_ST.test(t) && t.length < 80) return {
		handled: true,
		reply: "Снимаю статус SMA.",
		actions: [{
			type: "trade",
			cmd: "status"
		}]
	};
	const js = t.match(CODE_JS);
	if (js) return {
		handled: true,
		reply: "Выполняю JavaScript локально.",
		actions: [{
			type: "code",
			lang: "js",
			source: js[1]
		}]
	};
	const run = t.match(CODE_RUN);
	if (run && run[1].length < 800) return {
		handled: true,
		reply: "Выполняю фрагмент.",
		actions: [{
			type: "code",
			lang: "js",
			source: run[1]
		}]
	};
	if (RUST.test(t)) return {
		handled: true,
		reply: askRust(t),
		actions: [{ type: "rust" }]
	};
	return {
		handled: false,
		reply: "",
		actions: []
	};
}
function parseActions(text) {
	const actions = [];
	return {
		clean: text.replace(/^ACTION\s+(.+)$/gim, (_, body) => {
			const p = body.trim().split(/\s+/);
			const head = p[0]?.toLowerCase();
			if (head === "mouse" && p[1] === "move") actions.push({
				type: "mouse",
				cmd: "move",
				x: Number(p[2]) || 0,
				y: Number(p[3]) || 0
			});
			else if (head === "mouse" && p[1] === "click") actions.push({
				type: "mouse",
				cmd: "click"
			});
			else if (head === "mouse" && p[1] === "type") actions.push({
				type: "mouse",
				cmd: "type",
				text: p.slice(2).join(" ")
			});
			else if (head === "detect") actions.push({ type: "detect" });
			else if (head === "trade") {
				const cmd = p[1];
				if ([
					"start",
					"stop",
					"buy",
					"sell",
					"status"
				].includes(cmd)) actions.push({
					type: "trade",
					cmd
				});
			} else if (head === "code") actions.push({
				type: "code",
				lang: "js",
				source: p.slice(1).join(" ")
			});
			return "";
		}).trim(),
		actions
	};
}
var DESK_OBJECTS = [
	{
		id: "taskbar",
		label: "панель задач",
		kind: "widget",
		x: 0,
		y: 412,
		w: 800,
		h: 28
	},
	{
		id: "icon-files",
		label: "файлы",
		kind: "icon",
		x: 18,
		y: 18,
		w: 52,
		h: 56
	},
	{
		id: "icon-term",
		label: "терминал",
		kind: "icon",
		x: 18,
		y: 86,
		w: 52,
		h: 56
	},
	{
		id: "icon-cam",
		label: "камера",
		kind: "icon",
		x: 18,
		y: 154,
		w: 52,
		h: 56
	},
	{
		id: "win-term",
		label: "окно терминала",
		kind: "window",
		x: 92,
		y: 36,
		w: 300,
		h: 168
	},
	{
		id: "win-photo",
		label: "монитор",
		kind: "window",
		x: 416,
		y: 48,
		w: 340,
		h: 220
	},
	{
		id: "person",
		label: "человек",
		kind: "object",
		x: 452,
		y: 108,
		w: 70,
		h: 132
	},
	{
		id: "bottle",
		label: "бутылка",
		kind: "object",
		x: 548,
		y: 168,
		w: 28,
		h: 72
	},
	{
		id: "cup",
		label: "кружка",
		kind: "object",
		x: 592,
		y: 188,
		w: 40,
		h: 48
	},
	{
		id: "phone",
		label: "телефон",
		kind: "object",
		x: 652,
		y: 176,
		w: 36,
		h: 64
	}
];
function hitTest(x, y) {
	for (let i = DESK_OBJECTS.length - 1; i >= 0; i--) {
		const o = DESK_OBJECTS[i];
		if (x >= o.x && x <= o.x + o.w && y >= o.y && y <= o.y + o.h) return o;
	}
}
function groundTruthBoxes() {
	return DESK_OBJECTS.filter((o) => o.kind !== "widget").map((o) => ({
		id: o.id,
		label: o.label,
		conf: o.kind === "object" ? .86 + o.id.length % 7 / 100 : .74,
		x: o.x,
		y: o.y,
		w: o.w,
		h: o.h
	}));
}
function detectBlobs(image, frameW, frameH) {
	const { width: w, height: h, data } = image;
	const mag = new Float32Array(w * h);
	const lum = (i) => data[i] * .299 + data[i + 1] * .587 + data[i + 2] * .114;
	for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
		const i = (y * w + x) * 4;
		const gx = -lum(i - w * 4 - 4) + lum(i - w * 4 + 4) - 2 * lum(i - 4) + 2 * lum(i + 4) - lum(i + w * 4 - 4) + lum(i + w * 4 + 4);
		const gy = -lum(i - w * 4 - 4) - 2 * lum(i - w * 4) - lum(i - w * 4 + 4) + lum(i + w * 4 - 4) + 2 * lum(i + w * 4) + lum(i + w * 4 + 4);
		mag[y * w + x] = Math.hypot(gx, gy);
	}
	let sum = 0;
	for (let i = 0; i < mag.length; i++) sum += mag[i];
	const thr = sum / mag.length * 2.4 + 24;
	const visited = new Uint8Array(w * h);
	const boxes = [];
	const dirs = [
		1,
		-1,
		w,
		-w
	];
	for (let y = 2; y < h - 2; y += 2) for (let x = 2; x < w - 2; x += 2) {
		const idx = y * w + x;
		if (visited[idx] || mag[idx] < thr) continue;
		const stack = [idx];
		visited[idx] = 1;
		let minX = x, maxX = x, minY = y, maxY = y, count = 0;
		while (stack.length && count < 4e3) {
			const p = stack.pop();
			count++;
			const px = p % w;
			const py = p / w | 0;
			if (px < minX) minX = px;
			if (px > maxX) maxX = px;
			if (py < minY) minY = py;
			if (py > maxY) maxY = py;
			for (const d of dirs) {
				const n = p + d;
				if (n < 0 || n >= w * h || visited[n] || mag[n] < thr) continue;
				visited[n] = 1;
				stack.push(n);
			}
		}
		const bw = maxX - minX;
		const bh = maxY - minY;
		if (count < 40 || bw < 8 || bh < 8) continue;
		if (bw > w * .85 && bh > h * .85) continue;
		boxes.push({
			id: `blob-${boxes.length}`,
			label: "объект",
			conf: Math.min(.97, .55 + count / 1800),
			x: minX / w * frameW,
			y: minY / h * frameH,
			w: bw / w * frameW,
			h: bh / h * frameH
		});
		if (boxes.length >= 8) return boxes;
	}
	return boxes;
}
function runJs(source) {
	const logs = [];
	const fakeConsole = {
		log: (...args) => logs.push(args.map(String).join(" ")),
		warn: (...args) => logs.push("warn: " + args.map(String).join(" ")),
		error: (...args) => logs.push("error: " + args.map(String).join(" "))
	};
	try {
		const result = new Function("console", `"use strict";\n${source}`)(fakeConsole);
		const out = [...logs];
		if (result !== void 0) out.push(String(result));
		return out.join("\n") || "(нет вывода)";
	} catch (err) {
		return `ошибка: ${err instanceof Error ? err.message : String(err)}`;
	}
}
function applyActions(actions) {
	const notes = [];
	const store = useAppStore.getState();
	for (const a of actions) if (a.type === "mouse") {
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
		const fast = sma(closes, 10);
		const slow = sma(closes, 30);
		notes.push(`SMA ${fast?.toFixed(1) ?? "—"} / ${slow?.toFixed(1) ?? "—"} · позиция ${positionQty(s.fills)} · equity ${equity(s.candles, s.fills).toFixed(2)} · ${s.tradeRunning ? "run" : "pause"}`);
	} else if (a.type === "code") notes.push(runJs(a.source));
	return notes;
}
var SUGGEST = [
	{
		label: "Курсор вправо",
		text: "Перемести курсор на 120 пикселей вправо"
	},
	{
		label: "Объекты",
		text: "Найди объекты на мониторе"
	},
	{
		label: "MP5",
		text: "Оружие mp5 в Rust"
	},
	{
		label: "SMA",
		text: "Статус SMA"
	}
];
function ChatView() {
	const { messages, addMessage, clearMessages, aiAvailable, candles, fills, tradeRunning, cursor } = useAppStore();
	const [draft, setDraft] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const scroller = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		scroller.current?.scrollTo({
			top: scroller.current.scrollHeight,
			behavior: "smooth"
		});
	}, [messages.length, busy]);
	async function send(text) {
		const q = text.trim();
		if (!q || busy) return;
		setDraft("");
		addMessage({
			role: "user",
			content: q
		});
		setBusy(true);
		try {
			const local = routeLocal(q);
			if (local.handled) {
				let extra = "";
				if (local.actions.some((a) => a.type === "trade" && a.cmd === "status")) {
					const closes = candles.map((c) => c.c);
					extra = `\n\nfast ${sma(closes, 10)?.toFixed(1) ?? "—"} · slow ${sma(closes, 30)?.toFixed(1) ?? "—"} · pos ${positionQty(fills)} · equity ${equity(candles, fills).toFixed(0)} · ${tradeRunning ? "run" : "idle"}`;
				}
				const notes = applyActions(local.actions);
				const showNotes = notes.length && !local.actions.some((a) => a.type === "rust");
				addMessage({
					role: "assistant",
					content: local.reply + extra + (showNotes ? `\n\n${notes.join("\n")}` : ""),
					actions: local.actions
				});
				return;
			}
			const res = await askAssistant({ data: { messages: [...messages.slice(-6).map((m) => ({
				role: m.role === "assistant" ? "assistant" : "user",
				content: m.content
			})), {
				role: "user",
				content: q
			}] } });
			if (!res.ok) {
				addMessage({
					role: "assistant",
					content: res.error === "offline" ? "Языковая модель недоступна. Локальные модули работают: курсор, детект, код, SMA, справочник Rust." : `Модель не ответила (${res.error}). Локальные модули доступны.`
				});
				return;
			}
			const parsed = parseActions(res.text);
			if (parsed.actions.length) applyActions(parsed.actions);
			addMessage({
				role: "assistant",
				content: parsed.clean || res.text,
				actions: parsed.actions
			});
		} finally {
			setBusy(false);
		}
	}
	function onSubmit(e) {
		e.preventDefault();
		send(draft);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto flex h-full max-w-3xl flex-col px-4 pt-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-4 flex items-end justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl font-medium tracking-tight",
					children: "Чат"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted",
					children: "Команды идут в локальные модули. Свободный текст — в модель, если она на связи."
				})] }), messages.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "ghost",
					size: "sm",
					onClick: clearMessages,
					"aria-label": "Очистить",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {})
				}) : null]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				ref: scroller,
				className: "min-h-0 flex-1 overflow-y-auto pr-1",
				children: messages.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid gap-2 sm:grid-cols-2",
					children: SUGGEST.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => void send(s.text),
						className: "rounded-2xl bg-surface p-4 text-left shadow-[var(--shadow-border)] transition-[box-shadow] duration-150 hover:shadow-[var(--shadow-border-hover)]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-sm font-medium",
							children: s.label
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-1 text-xs text-muted",
							children: s.text
						})]
					}, s.label))
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "flex flex-col gap-3 pb-4",
					children: [messages.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: cn("max-w-[92%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed", m.role === "user" ? "ml-auto rounded-br-md bg-primary text-primary-fg" : "mr-auto rounded-bl-md bg-surface text-fg shadow-[var(--shadow-border)]"),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "whitespace-pre-wrap",
							children: m.content
						}), m.actions && m.actions.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-2 flex flex-wrap gap-1",
							children: m.actions.map((a, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: cn("rounded-full px-2 py-0.5 font-mono text-[10px]", m.role === "user" ? "bg-primary-fg/10" : "bg-surface-2 text-muted"),
								children: a.type
							}, i))
						}) : null]
					}, m.id)), busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "mr-auto flex items-center gap-2 rounded-2xl bg-surface px-3.5 py-2.5 text-sm text-muted shadow-[var(--shadow-border)]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-3.5 animate-spin" }), "думаю"]
					}) : null]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit,
				className: "sticky bottom-0 mt-3 flex items-end gap-2 bg-bg py-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						className: "sr-only",
						htmlFor: "chat-input",
						children: "Сообщение"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						id: "chat-input",
						value: draft,
						onChange: (e) => setDraft(e.target.value),
						onKeyDown: (e) => {
							if (e.key === "Enter" && !e.shiftKey) {
								e.preventDefault();
								send(draft);
							}
						},
						rows: 1,
						placeholder: aiAvailable === false ? "Локальные команды…" : "Сообщение или команда…",
						className: "min-h-11 max-h-32 flex-1 resize-none rounded-lg border border-border bg-surface px-3 py-2.5 text-sm placeholder:text-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						size: "icon",
						disabled: busy || !draft.trim(),
						"aria-label": "Отправить",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUp, {})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mb-2 hidden text-[11px] text-subtle md:block",
				children: [
					"Курсор ",
					Math.round(cursor.x),
					",",
					Math.round(cursor.y),
					" · Enter отправляет"
				]
			})
		]
	});
}
var SAMPLES = [
	{
		title: "Сумма",
		code: "const n = [1,2,3,4,5];\nconsole.log(n.reduce((a,b)=>a+b,0));"
	},
	{
		title: "Время",
		code: "console.log(new Date().toISOString());\n'ok'"
	},
	{
		title: "PyAutoGUI-черновик",
		code: `const cmd = "pyautogui.moveTo(100, 200)";\nconsole.log("queue:", cmd);`
	}
];
function CodeView() {
	const [source, setSource] = (0, import_react.useState)(SAMPLES[0].code);
	const [out, setOut] = (0, import_react.useState)("");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-4xl px-4 py-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-2xl font-medium tracking-tight",
				children: "Код"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 max-w-2xl text-sm text-muted",
				children: "Песочница JavaScript. Python и Bash на узлах — через Termux / subprocess. Здесь виден интерпретатор и очередь вызова."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-4 flex flex-wrap gap-2",
				children: SAMPLES.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "secondary",
					size: "sm",
					onClick: () => setSource(s.code),
					children: s.title
				}, s.title))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 grid gap-3 lg:grid-cols-[1.2fr_0.8fr]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl bg-surface p-3 shadow-[var(--shadow-border)]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-2 flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs text-muted",
							children: "редактор"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							size: "sm",
							onClick: () => setOut(runJs(source)),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, {}), "Запуск"]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						value: source,
						onChange: (e) => setSource(e.target.value),
						spellCheck: false,
						className: "min-h-64 w-full resize-y rounded-lg bg-surface-2 px-3 py-2 font-mono text-[13px] leading-relaxed text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl bg-surface p-3 shadow-[var(--shadow-border)]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xs text-muted",
						children: "вывод"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
						className: "mt-2 min-h-64 whitespace-pre-wrap font-mono text-[13px] leading-relaxed",
						children: out || "—"
					})]
				})]
			})
		]
	});
}
function DeskView() {
	const { cursor, moveCursor, clickCursor, lastClick, typedBuffer, detections, setDetections, detectLive, setDetectLive } = useAppStore();
	const [mode, setMode] = (0, import_react.useState)("monitor");
	const [hit, setHit] = (0, import_react.useState)("—");
	const videoRef = (0, import_react.useRef)(null);
	const canvasRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		if (mode !== "cam") {
			(videoRef.current?.srcObject)?.getTracks().forEach((t) => t.stop());
			if (videoRef.current) videoRef.current.srcObject = null;
			return;
		}
		let cancelled = false;
		navigator.mediaDevices?.getUserMedia({
			video: { facingMode: "environment" },
			audio: false
		}).then((stream) => {
			if (cancelled) {
				stream.getTracks().forEach((t) => t.stop());
				return;
			}
			if (videoRef.current) {
				videoRef.current.srcObject = stream;
				videoRef.current.play();
			}
		}).catch(() => setMode("monitor"));
		return () => {
			cancelled = true;
		};
	}, [mode]);
	(0, import_react.useEffect)(() => {
		if (mode !== "cam" || !detectLive) return;
		let raf = 0;
		const loop = () => {
			const video = videoRef.current;
			const canvas = canvasRef.current;
			if (video && canvas && video.readyState >= 2) {
				const ctx = canvas.getContext("2d", { willReadFrequently: true });
				if (ctx) {
					ctx.drawImage(video, 0, 0, 160, 90);
					setDetections(detectBlobs(ctx.getImageData(0, 0, 160, 90), 800, 440));
				}
			}
			raf = requestAnimationFrame(loop);
		};
		raf = requestAnimationFrame(loop);
		return () => cancelAnimationFrame(raf);
	}, [
		mode,
		detectLive,
		setDetections
	]);
	function onDeskClick(e) {
		const rect = e.currentTarget.getBoundingClientRect();
		const x = (e.clientX - rect.left) / rect.width * 800;
		const y = (e.clientY - rect.top) / rect.height * 440;
		moveCursor(x, y);
		clickCursor();
		setHit(hitTest(x, y)?.label ?? "стол");
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-5xl px-4 py-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-end justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-2xl font-medium tracking-tight",
				children: "Стол"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted",
				children: "Виртуальный монитор: PyAutoGUI и AccessibilityService. Детект — контур YOLOv5 по объектам или камере."
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: mode === "monitor" ? "default" : "secondary",
						size: "sm",
						onClick: () => setMode("monitor"),
						children: "Монитор"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: mode === "cam" ? "default" : "secondary",
						size: "sm",
						onClick: () => setMode("cam"),
						children: "Камера"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						size: "sm",
						variant: "secondary",
						onClick: () => {
							setDetectLive(true);
							if (mode === "monitor") setDetections(groundTruthBoxes());
						},
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScanSearch, {}), "Детект"]
					}),
					detectLive ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						size: "sm",
						variant: "ghost",
						onClick: () => {
							setDetectLive(false);
							setDetections([]);
						},
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CameraOff, {}), "Стоп"]
					}) : null
				]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-4 grid gap-3 lg:grid-cols-[1fr_16rem]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "overflow-hidden rounded-2xl bg-surface p-2 shadow-[var(--shadow-border)]",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative aspect-[800/440] w-full overflow-hidden rounded-lg bg-surface-2",
					children: [mode === "cam" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", {
						ref: videoRef,
						className: "absolute inset-0 size-full object-cover",
						playsInline: true,
						muted: true
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
						ref: canvasRef,
						width: 160,
						height: 90,
						className: "hidden"
					})] }) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
						viewBox: `0 0 800 440`,
						className: "absolute inset-0 size-full",
						onClick: onDeskClick,
						role: "img",
						"aria-label": "Виртуальный монитор",
						children: [
							mode === "monitor" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
									width: 800,
									height: 440,
									fill: "#0c1014"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
									opacity: "0.18",
									stroke: "#3a4652",
									strokeWidth: "1",
									children: [Array.from({ length: 16 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
										x1: i * 50,
										y1: 0,
										x2: i * 50,
										y2: 440
									}, `v${i}`)), Array.from({ length: 9 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
										x1: 0,
										y1: i * 50,
										x2: 800,
										y2: i * 50
									}, `h${i}`))]
								}),
								DESK_OBJECTS.filter((o) => o.kind === "icon").map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
									x: o.x,
									y: o.y,
									width: o.w,
									height: o.h - 16,
									rx: "6",
									fill: "#1b2229",
									stroke: "#2a333c"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
									x: o.x + o.w / 2,
									y: o.y + o.h - 2,
									textAnchor: "middle",
									fill: "#8b97a3",
									fontSize: "10",
									children: o.label
								})] }, o.id)),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
									x: 92,
									y: 36,
									width: 300,
									height: 168,
									rx: "8",
									fill: "#151a1f",
									stroke: "#2a333c"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
									x: 92,
									y: 36,
									width: 300,
									height: 22,
									rx: "8",
									fill: "#1b2229"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
									x: 104,
									y: 51,
									fill: "#8b97a3",
									fontSize: "11",
									fontFamily: "IBM Plex Mono, monospace",
									children: "term — ollama serve"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
									x: 104,
									y: 78,
									fill: "#eef1f4",
									fontSize: "11",
									fontFamily: "IBM Plex Mono, monospace",
									children: "$ ollama run llama3.2:3b"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
									x: 104,
									y: 96,
									fill: "#66717c",
									fontSize: "11",
									fontFamily: "IBM Plex Mono, monospace",
									children: "loaded · 3B · cpu"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
									x: 416,
									y: 48,
									width: 340,
									height: 220,
									rx: "8",
									fill: "#171d22",
									stroke: "#2a333c"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
									x: 452,
									y: 108,
									width: 70,
									height: 132,
									rx: "28",
									fill: "#2a333c"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
									cx: 487,
									cy: 128,
									r: 16,
									fill: "#3a4652"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
									x: 548,
									y: 168,
									width: 28,
									height: 72,
									rx: "8",
									fill: "#2d3a34"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
									x: 592,
									y: 188,
									width: 40,
									height: 48,
									rx: "8",
									fill: "#3a3530"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
									x: 652,
									y: 176,
									width: 36,
									height: 64,
									rx: "6",
									fill: "#2c3340"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
									x: 0,
									y: 412,
									width: 800,
									height: 28,
									fill: "#151a1f"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
									x: 12,
									y: 430,
									fill: "#8b97a3",
									fontSize: "11",
									children: "artAid · local"
								}),
								typedBuffer ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
									x: 120,
									y: 430,
									fill: "#eef1f4",
									fontSize: "11",
									fontFamily: "IBM Plex Mono, monospace",
									children: typedBuffer
								}) : null
							] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
								width: 800,
								height: 440,
								fill: "transparent"
							}),
							detections.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
									x: b.x,
									y: b.y,
									width: b.w,
									height: b.h,
									fill: "none",
									stroke: "#d6dde4",
									strokeWidth: "1.4"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
									x: b.x,
									y: b.y - 16,
									width: Math.max(64, b.label.length * 7 + 36),
									height: "14",
									fill: "#0e1114"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("text", {
									x: b.x + 4,
									y: b.y - 5,
									fill: "#eef1f4",
									fontSize: "10",
									fontFamily: "IBM Plex Mono, monospace",
									children: [
										b.label,
										" ",
										b.conf.toFixed(2)
									]
								})
							] }, b.id)),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("g", {
								transform: `translate(${cursor.x} ${cursor.y})`,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
									points: "0,0 0,18 5,14 9,22 12,21 8,12 14,12",
									fill: "#eef1f4",
									stroke: "#0e1114",
									strokeWidth: "1"
								})
							}),
							lastClick ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
								cx: lastClick.x,
								cy: lastClick.y,
								r: "10",
								fill: "none",
								stroke: "#eef1f4",
								strokeWidth: "1.2",
								opacity: "0.7"
							}) : null
						]
					})]
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
				className: "rounded-2xl bg-surface p-4 shadow-[var(--shadow-border)]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-sm font-medium",
						children: "Состояние"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
						className: "mt-3 space-y-2 font-mono text-xs tabular-nums text-muted",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "x" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
									className: "text-fg",
									children: Math.round(cursor.x)
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "y" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
									className: "text-fg",
									children: Math.round(cursor.y)
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "клик" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
									className: "text-fg",
									children: lastClick ? `${Math.round(lastClick.x)},${Math.round(lastClick.y)}` : "—"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "цель" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
									className: "text-fg",
									children: hit
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 flex flex-wrap gap-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
							tone: detectLive ? "ok" : "neutral",
							children: detectLive ? "YOLO live" : "YOLO idle"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, { children: [detections.length, " box"] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
						className: "mt-3 max-h-48 space-y-1 overflow-auto text-xs text-muted",
						children: [detections.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Пусто. Нажмите «Детект»." }) : null, detections.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "truncate text-fg",
								children: b.label
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-mono tabular-nums",
								children: b.conf.toFixed(2)
							})]
						}, b.id))]
					})
				]
			})]
		})]
	});
}
function TradeView() {
	const { candles, fills, tradeRunning, setTradeRunning, manualTrade, tickTrade } = useAppStore();
	const closes = candles.map((c) => c.c);
	const fast = sma(closes, 10);
	const slow = sma(closes, 30);
	const pos = positionQty(fills);
	const eq = equity(candles, fills);
	const last = candles.at(-1);
	const chart = (0, import_react.useMemo)(() => {
		return candles.slice(-60).map((c, i, arr) => {
			const window = arr.slice(0, i + 1).map((x) => x.c);
			const full = [...closes.slice(0, closes.length - arr.length), ...window];
			return {
				i,
				c: Number(c.c.toFixed(1)),
				fast: sma(full, 10),
				slow: sma(full, 30)
			};
		});
	}, [candles, closes]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-5xl px-4 py-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-end justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl font-medium tracking-tight",
					children: "Торговый агент"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-1 max-w-xl text-sm text-muted",
					children: [
						"Бумажный SMA-кроссовер BTCUSDT (fast ",
						10,
						" / slow ",
						30,
						"). Ключи Bybit не подключаются — это аудит стратегии, не боевой счёт."
					]
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
					tone: "warn",
					children: "paper only"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-4 grid gap-3 sm:grid-cols-4",
				children: [
					{
						k: "цена",
						v: last ? last.c.toFixed(1) : "—"
					},
					{
						k: "fast",
						v: fast?.toFixed(1) ?? "сбор…"
					},
					{
						k: "slow",
						v: slow?.toFixed(1) ?? "сбор…"
					},
					{
						k: "equity",
						v: eq.toFixed(2)
					}
				].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl bg-surface px-4 py-3 shadow-[var(--shadow-border)]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-[11px] uppercase tracking-wide text-muted",
						children: s.k
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-1 font-mono text-lg tabular-nums",
						children: s.v
					})]
				}, s.k))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3 h-56 rounded-2xl bg-surface p-3 shadow-[var(--shadow-border)]",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
					width: "100%",
					height: "100%",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(LineChart, {
						data: chart,
						margin: {
							top: 8,
							right: 8,
							left: 0,
							bottom: 0
						},
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CartesianGrid, {
								stroke: "#2a333c",
								vertical: false
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
								dataKey: "i",
								hide: true
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, {
								domain: ["auto", "auto"],
								tick: {
									fill: "#8b97a3",
									fontSize: 10
								},
								width: 48
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, {
								contentStyle: {
									background: "#151a1f",
									border: "1px solid #2a333c",
									borderRadius: 8,
									fontSize: 12
								},
								labelStyle: { display: "none" }
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Line, {
								type: "monotone",
								dataKey: "c",
								stroke: "#d6dde4",
								dot: false,
								strokeWidth: 1.6
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Line, {
								type: "monotone",
								dataKey: "fast",
								stroke: "#9eb0c0",
								dot: false,
								strokeWidth: 1
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Line, {
								type: "monotone",
								dataKey: "slow",
								stroke: "#66717c",
								dot: false,
								strokeWidth: 1,
								strokeDasharray: "4 4"
							})
						]
					})
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 flex flex-wrap gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						onClick: () => setTradeRunning(!tradeRunning),
						children: [tradeRunning ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, {}), tradeRunning ? "Пауза" : "Старт агента"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "secondary",
						onClick: () => tickTrade(),
						children: "Шаг"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "secondary",
						onClick: () => manualTrade("Buy"),
						disabled: pos > 0,
						children: ["Buy ", TRADE_QTY]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "secondary",
						onClick: () => manualTrade("Sell"),
						disabled: pos <= 0,
						children: "Sell"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "self-center text-xs text-muted",
						children: [
							"позиция ",
							pos,
							" BTC"
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 rounded-2xl bg-surface p-4 shadow-[var(--shadow-border)]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-sm font-medium",
					children: "Лента сделок"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "mt-2 max-h-48 space-y-1 overflow-auto font-mono text-xs",
					children: [fills.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: "text-muted",
						children: "Пока пусто."
					}) : null, [...fills].reverse().map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex justify-between gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: f.side === "Buy" ? "text-ok" : "text-danger",
								children: f.side
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "tabular-nums text-muted",
								children: f.qty
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "tabular-nums",
								children: f.price.toFixed(1)
							})
						]
					}, f.id))]
				})]
			})
		]
	});
}
function Input({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
		className: cn("flex h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm text-fg tabular-nums shadow-[var(--shadow-border)] transition-[box-shadow] duration-[var(--motion-quick)] placeholder:text-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 disabled:opacity-40", className),
		...props
	});
}
var CHIPS = [
	"оружие mp5",
	"лут military",
	"база",
	"цена серы",
	"рейд",
	"пвп"
];
function RustView() {
	const [q, setQ] = (0, import_react.useState)("оружие ak47");
	const [a, setA] = (0, import_react.useState)(() => askRust("оружие ak47"));
	function ask(text) {
		setQ(text);
		setA(askRust(text));
	}
	function onSubmit(e) {
		e.preventDefault();
		ask(q);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-2xl px-4 py-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-2xl font-medium tracking-tight",
				children: "Rust"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted",
				children: "Локальный справочник — без сети. Тот же модуль отвечает в чате на оружие, лут и базу."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit,
				className: "mt-4 flex gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					value: q,
					onChange: (e) => setQ(e.target.value),
					placeholder: "Спросите про AK, лут, серу…"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "submit",
					children: "Спросить"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3 flex flex-wrap gap-2",
				children: CHIPS.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					variant: "secondary",
					onClick: () => ask(c),
					children: c
				}, c))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-4 rounded-2xl bg-surface p-5 shadow-[var(--shadow-border)]",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm leading-relaxed",
					children: a
				})
			})
		]
	});
}
var STEPS = [
	"pip install -r requirements.txt",
	"mkdir core/models data/db",
	"проверка Ollama (Windows / Termux)",
	"git clone ultralytics/yolov5",
	"python scripts/init_db.py — SQLCipher chat.db",
	"python ui/app.py"
];
function NodesView() {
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
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-4xl px-4 py-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-2xl font-medium tracking-tight",
				children: "Узлы"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted",
				children: "Windows 11 и POCO F5 (Termux). Одна команда — deploy.bat / deploy.sh."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-4 grid gap-3 md:grid-cols-2",
				children: devices.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl bg-surface p-4 shadow-[var(--shadow-border)]",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-medium",
								children: d.name
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-xs text-muted",
								children: d.id === "win11" ? "Ollama · PyAutoGUI · mss/YOLOv5" : "Termux · Ollama App · AccessibilityService"
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								tone: d.online ? "ok" : "danger",
								children: d.online ? "online" : "offline"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
							className: "mt-3 grid grid-cols-2 gap-2 text-xs text-muted",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Ollama · ", d.ollama ? "да" : "нет"] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["YOLOv5 · ", d.yolo ? "да" : "нет"] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							className: "mt-4",
							size: "sm",
							variant: "secondary",
							onClick: () => toggleDevice(d.id),
							children: d.online ? "Отключить" : "Поднять"
						})
					]
				}, d.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 rounded-2xl bg-surface p-4 shadow-[var(--shadow-border)]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-sm font-medium",
						children: "Авторазвёртывание"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						onClick: () => void runDeploy(),
						disabled: deploying,
						children: deploying ? "Идёт…" : "Запустить сценарий"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
					className: "mt-3 max-h-56 overflow-auto font-mono text-[12px] leading-relaxed text-muted",
					children: deployLog.length ? deployLog.join("\n") : "ожидание"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 grid gap-3 md:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl bg-surface p-4 shadow-[var(--shadow-border)]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-xs font-medium uppercase tracking-wide text-muted",
						children: "deploy.sh"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
						className: "mt-2 overflow-auto font-mono text-[11px] leading-relaxed",
						children: `#!/bin/bash
set -euo pipefail
pip install -r requirements.txt --no-cache-dir
mkdir -p core/models data/db
command -v ollama >/dev/null || echo "install ollama"
if [ ! -d core/models/yolov5 ]; then
  git clone --depth 1 https://github.com/ultralytics/yolov5 core/models/yolov5
fi
python scripts/init_db.py
python ui/app.py`
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl bg-surface p-4 shadow-[var(--shadow-border)]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-xs font-medium uppercase tracking-wide text-muted",
						children: "deploy.bat"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
						className: "mt-2 overflow-auto font-mono text-[11px] leading-relaxed",
						children: `@echo off
pip install -r requirements.txt --no-cache-dir
if not exist core\\models mkdir core\\models
if not exist core\\models\\yolov5 git clone --depth 1 https://github.com/ultralytics/yolov5 core\\models\\yolov5
python scripts\\init_db.py
python ui\\app.py`
					})]
				})]
			})
		]
	});
}
function SettingsView() {
	const { settings, setSettings, clearMessages } = useAppStore();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-xl px-4 py-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-2xl font-medium tracking-tight",
				children: "Конфиг"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted",
				children: "Соответствует settings.json контура artAid. Хранится только на этом устройстве."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-5 space-y-4 rounded-2xl bg-surface p-4 shadow-[var(--shadow-border)]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-center justify-between gap-3 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Язык" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							className: "h-11 rounded-lg border border-border bg-surface-2 px-3 text-sm",
							value: settings.language,
							onChange: (e) => setSettings({ language: e.target.value }),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "russian",
								children: "русский"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "english",
								children: "english"
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-center justify-between gap-3 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Приоритет" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							className: "h-11 rounded-lg border border-border bg-surface-2 px-3 text-sm",
							value: settings.priority,
							onChange: (e) => setSettings({ priority: e.target.value }),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "max",
									children: "max"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "balanced",
									children: "balanced"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "eco",
									children: "eco"
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toggle, {
						label: "Автономный режим",
						on: settings.autonomousMode,
						onChange: (v) => setSettings({ autonomousMode: v })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toggle, {
						label: "Цензура",
						on: settings.censorship,
						onChange: (v) => setSettings({ censorship: v })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block text-sm",
						children: [
							"CPU ≤ ",
							Math.round(settings.maxCpu * 100),
							"%",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "range",
								min: .2,
								max: .95,
								step: .05,
								value: settings.maxCpu,
								onChange: (e) => setSettings({ maxCpu: Number(e.target.value) }),
								className: "mt-2 w-full accent-primary"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block text-sm",
						children: [
							"RAM ≤ ",
							Math.round(settings.maxRam * 100),
							"%",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "range",
								min: .2,
								max: .95,
								step: .05,
								value: settings.maxRam,
								onChange: (e) => setSettings({ maxRam: Number(e.target.value) }),
								className: "mt-2 w-full accent-primary"
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 rounded-2xl bg-surface p-4 text-xs text-muted shadow-[var(--shadow-border)]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "paths.models = ./core/models" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1",
					children: "paths.database = ./data/db/chat.db (SQLCipher)"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				className: "mt-4",
				variant: "secondary",
				onClick: clearMessages,
				children: "Очистить историю чата"
			})
		]
	});
}
function Toggle({ label, on, onChange }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		onClick: () => onChange(!on),
		className: "flex w-full items-center justify-between text-sm",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: label }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: `h-6 w-10 rounded-full p-0.5 ${on ? "bg-primary" : "bg-surface-2"}`,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `block size-5 rounded-full bg-bg transition-transform duration-150 ${on ? "translate-x-4" : "translate-x-0"}` })
		})]
	});
}
var NAV = [
	{
		id: "chat",
		icon: MessageSquare,
		label: "Чат"
	},
	{
		id: "code",
		icon: Terminal,
		label: "Код"
	},
	{
		id: "desk",
		icon: Monitor,
		label: "Стол"
	},
	{
		id: "trade",
		icon: ChartLine,
		label: "Торг"
	},
	{
		id: "rust",
		icon: Shield,
		label: "Rust"
	},
	{
		id: "nodes",
		icon: Server,
		label: "Узлы"
	},
	{
		id: "settings",
		icon: Settings2,
		label: "Конфиг"
	}
];
function CurrentView({ view }) {
	switch (view) {
		case "chat": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChatView, {});
		case "code": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CodeView, {});
		case "desk": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DeskView, {});
		case "trade": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TradeView, {});
		case "rust": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RustView, {});
		case "nodes": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NodesView, {});
		case "settings": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingsView, {});
	}
}
function Workspace() {
	const { view, setView, devices, cpu, ram, settings, aiAvailable, setAiAvailable, pulseResources, tickTrade, tradeRunning } = useAppStore();
	const [more, setMore] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		useAppStore.persist.rehydrate();
	}, []);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		getAiStatus().then((r) => {
			if (!cancelled) setAiAvailable(r.available);
		});
		return () => {
			cancelled = true;
		};
	}, [setAiAvailable]);
	(0, import_react.useEffect)(() => {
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
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex min-h-dvh bg-bg text-fg",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
				className: "hidden w-[4.75rem] shrink-0 flex-col items-center gap-1 border-r border-border py-4 md:flex",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setView("chat"),
					className: "mb-4 flex size-10 items-center justify-center rounded-lg bg-surface-2",
					"aria-label": "artAid",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-mono text-xs tracking-tight",
						children: "aA"
					})
				}), NAV.map((item) => {
					const Icon = item.icon;
					const active = view === item.id;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setView(item.id),
						className: cn("flex w-[3.5rem] flex-col items-center gap-1 rounded-lg py-2 text-[10px] tracking-wide transition-colors duration-150", active ? "bg-surface-2 text-fg" : "text-muted hover:text-fg"),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
							className: "size-4",
							strokeWidth: 1.75
						}), item.label]
					}, item.id);
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex min-w-0 flex-1 flex-col",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
						className: "flex h-12 shrink-0 items-center justify-between gap-3 border-b border-border px-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex min-w-0 items-center gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-medium tracking-tight",
								children: "artAid"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "hidden truncate text-xs text-muted sm:inline",
								children: "локальный контур"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									tone: win?.online ? "ok" : "danger",
									children: "Win11"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									tone: poco?.online ? "ok" : "danger",
									children: "POCO"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									tone: aiAvailable ? "ok" : "neutral",
									className: "hidden sm:inline-flex",
									children: aiAvailable ? "Grok" : "офлайн"
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
						className: "min-h-0 flex-1 overflow-auto pb-20 md:pb-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CurrentView, { view })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
						className: "hidden h-9 shrink-0 items-center gap-4 border-t border-border px-4 font-mono text-[11px] tabular-nums text-muted md:flex",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								"CPU ",
								cpu.toFixed(0),
								"%"
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								"RAM ",
								ram.toFixed(0),
								"%"
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								"лимит ",
								Math.round(settings.maxCpu * 100),
								"/",
								Math.round(settings.maxRam * 100)
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ml-auto",
								children: settings.autonomousMode ? "автономный" : "ручной"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: tradeRunning ? "SMA run" : "SMA idle" })
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
				className: "fixed inset-x-0 bottom-0 z-20 border-t border-border bg-bg/95 pb-[env(safe-area-inset-bottom)] md:hidden",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-stretch",
					children: [primary.map((item) => {
						const Icon = item.icon;
						const active = view === item.id;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								setView(item.id);
								setMore(false);
							},
							className: cn("flex h-14 flex-1 flex-col items-center justify-center gap-0.5 text-[10px]", active ? "text-fg" : "text-muted"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
								className: "size-4",
								strokeWidth: 1.75
							}), item.label]
						}, item.id);
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setMore((v) => !v),
						className: cn("flex h-14 flex-1 flex-col items-center justify-center gap-0.5 text-[10px]", more ? "text-fg" : "text-muted"),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Menu, { className: "size-4" }), "Ещё"]
					})]
				}), more ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-3 gap-1 border-t border-border p-2",
					children: extra.map((item) => {
						const Icon = item.icon;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								setView(item.id);
								setMore(false);
							},
							className: "flex h-11 items-center justify-center gap-2 rounded-lg bg-surface-2 text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "size-3.5" }), item.label]
						}, item.id);
					})
				}) : null]
			})
		]
	});
}
function Home() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Workspace, {});
}
//#endregion
export { Home as component };
