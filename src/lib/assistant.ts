import { createServerFn } from "@tanstack/react-start";

export type ChatTurn = { role: "user" | "assistant"; content: string };

const SYSTEM = `Ты artAid — локальный автономный ИИ-ассистент для Windows 11 и Xiaomi POCO F5.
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

export const getAiStatus = createServerFn({ method: "GET" }).handler(async () => {
  return { available: Boolean(process.env.XAI_API_KEY) };
});

export const askAssistant = createServerFn({ method: "POST" })
  .validator((input: { messages: ChatTurn[] }) => input)
  .handler(async ({ data }) => {
    const apiKey = process.env.XAI_API_KEY;
    if (!apiKey) return { ok: false as const, error: "offline" };

    const trimmed = data.messages.slice(-8);
    const res = await fetch("https://api.x.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "grok-4.5",
        max_tokens: 700,
        temperature: 0.4,
        messages: [{ role: "system", content: SYSTEM }, ...trimmed],
      }),
    });

    if (!res.ok) return { ok: false as const, error: `xAI ${res.status}` };

    const body = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    return { ok: true as const, text: body.choices?.[0]?.message?.content ?? "" };
  });
