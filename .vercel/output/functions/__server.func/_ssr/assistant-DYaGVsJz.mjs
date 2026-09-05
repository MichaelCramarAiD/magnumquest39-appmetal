import { n as TSS_SERVER_FUNCTION, t as createServerFn } from "./ssr.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/assistant-DYaGVsJz.js
var createServerRpc = (serverFnMeta, splitImportFn) => {
	const url = "/_serverFn/" + serverFnMeta.id;
	return Object.assign(splitImportFn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var SYSTEM = `Ты artAid — локальный автономный ИИ-ассистент для Windows 11 и Xiaomi POCO F5.
Работаешь офлайн-first: Ollama, YOLOv5, PyAutoGUI / AccessibilityService, SQLCipher, deploy.sh / deploy.bat.
Отвечай по-русски, коротко, без эмодзи, без маркетинга. Не предлагай облачные сервисы.

Модули, которыми можно управлять, добавляя ОТДЕЛЬНОЙ строкой в конце ответа (не больше двух):
ACTION mouse move X Y
ACTION mouse click
ACTION mouse type TEXT
ACTION detect
ACTION trade start|stop|buy|sell|status
ACTION code <js expression>

Не выдумывай ключи API. Торговля в этой консоли — только paper SMA по BTCUSDT.
Если вопрос по игре Rust — дай практичный совет.`;
var getAiStatus_createServerFn_handler = createServerRpc({
	id: "1466462393368fa5e7f55b294f521acc0ca812e1048cbafb6a2147803675c486",
	name: "getAiStatus",
	filename: "src/lib/assistant.ts"
}, (opts) => getAiStatus.__executeServer(opts));
var getAiStatus = createServerFn({ method: "GET" }).handler(getAiStatus_createServerFn_handler, async () => {
	return { available: Boolean(process.env.XAI_API_KEY) };
});
var askAssistant_createServerFn_handler = createServerRpc({
	id: "22e4dba8495f5df197fa4985882acdd88db22737883191da08fec777b668205d",
	name: "askAssistant",
	filename: "src/lib/assistant.ts"
}, (opts) => askAssistant.__executeServer(opts));
var askAssistant = createServerFn({ method: "POST" }).validator((input) => input).handler(askAssistant_createServerFn_handler, async ({ data }) => {
	const apiKey = process.env.XAI_API_KEY;
	if (!apiKey) return {
		ok: false,
		error: "offline"
	};
	const trimmed = data.messages.slice(-8);
	const res = await fetch("https://api.x.ai/v1/chat/completions", {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			Authorization: `Bearer ${apiKey}`
		},
		body: JSON.stringify({
			model: "grok-4.5",
			max_tokens: 700,
			temperature: .4,
			messages: [{
				role: "system",
				content: SYSTEM
			}, ...trimmed]
		})
	});
	if (!res.ok) return {
		ok: false,
		error: `xAI ${res.status}`
	};
	return {
		ok: true,
		text: (await res.json()).choices?.[0]?.message?.content ?? ""
	};
});
//#endregion
export { askAssistant_createServerFn_handler, getAiStatus_createServerFn_handler };
