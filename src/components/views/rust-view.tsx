import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { askRust } from "@/lib/rust-kb";

const CHIPS = ["оружие mp5", "лут military", "база", "цена серы", "рейд", "пвп"];

export function RustView() {
  const [q, setQ] = useState("оружие ak47");
  const [a, setA] = useState(() => askRust("оружие ak47"));

  function ask(text: string) {
    setQ(text);
    setA(askRust(text));
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    ask(q);
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <h1 className="text-2xl font-medium tracking-tight">Rust</h1>
      <p className="mt-1 text-sm text-muted">
        Локальный справочник — без сети. Тот же модуль отвечает в чате на оружие, лут и базу.
      </p>
      <form onSubmit={onSubmit} className="mt-4 flex gap-2">
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Спросите про AK, лут, серу…" />
        <Button type="submit">Спросить</Button>
      </form>
      <div className="mt-3 flex flex-wrap gap-2">
        {CHIPS.map((c) => (
          <Button key={c} size="sm" variant="secondary" onClick={() => ask(c)}>
            {c}
          </Button>
        ))}
      </div>
      <div className="mt-4 rounded-2xl bg-surface p-5 shadow-[var(--shadow-border)]">
        <p className="text-sm leading-relaxed">{a}</p>
      </div>
    </div>
  );
}
