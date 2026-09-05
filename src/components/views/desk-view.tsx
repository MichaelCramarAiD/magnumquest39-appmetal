import { useEffect, useRef, useState } from "react";
import { ScanSearch, CameraOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAppStore } from "@/lib/store";
import {
  DESK_H,
  DESK_OBJECTS,
  DESK_W,
  detectBlobs,
  groundTruthBoxes,
  hitTest,
} from "@/lib/desktop-world";

export function DeskView() {
  const {
    cursor,
    moveCursor,
    clickCursor,
    lastClick,
    typedBuffer,
    detections,
    setDetections,
    detectLive,
    setDetectLive,
  } = useAppStore();
  const [mode, setMode] = useState<"monitor" | "cam">("monitor");
  const [hit, setHit] = useState("—");
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (mode !== "cam") {
      const stream = videoRef.current?.srcObject as MediaStream | undefined;
      stream?.getTracks().forEach((t) => t.stop());
      if (videoRef.current) videoRef.current.srcObject = null;
      return;
    }
    let cancelled = false;
    navigator.mediaDevices
      ?.getUserMedia({ video: { facingMode: "environment" }, audio: false })
      .then((stream) => {
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play();
        }
      })
      .catch(() => setMode("monitor"));
    return () => {
      cancelled = true;
    };
  }, [mode]);

  useEffect(() => {
    if (mode !== "cam" || !detectLive) return;
    let raf = 0;
    const loop = () => {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (video && canvas && video.readyState >= 2) {
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        if (ctx) {
          ctx.drawImage(video, 0, 0, 160, 90);
          setDetections(detectBlobs(ctx.getImageData(0, 0, 160, 90), DESK_W, DESK_H));
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [mode, detectLive, setDetections]);

  function onDeskClick(e: React.MouseEvent<SVGSVGElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * DESK_W;
    const y = ((e.clientY - rect.top) / rect.height) * DESK_H;
    moveCursor(x, y);
    clickCursor();
    setHit(hitTest(x, y)?.label ?? "стол");
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-medium tracking-tight">Стол</h1>
          <p className="mt-1 text-sm text-muted">
            Виртуальный монитор: PyAutoGUI и AccessibilityService. Детект — контур YOLOv5 по объектам или
            камере.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant={mode === "monitor" ? "default" : "secondary"} size="sm" onClick={() => setMode("monitor")}>
            Монитор
          </Button>
          <Button variant={mode === "cam" ? "default" : "secondary"} size="sm" onClick={() => setMode("cam")}>
            Камера
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              setDetectLive(true);
              if (mode === "monitor") setDetections(groundTruthBoxes());
            }}
          >
            <ScanSearch />
            Детект
          </Button>
          {detectLive ? (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setDetectLive(false);
                setDetections([]);
              }}
            >
              <CameraOff />
              Стоп
            </Button>
          ) : null}
        </div>
      </div>

      <div className="mt-4 grid gap-3 lg:grid-cols-[1fr_16rem]">
        <div className="overflow-hidden rounded-2xl bg-surface p-2 shadow-[var(--shadow-border)]">
          <div className="relative aspect-[800/440] w-full overflow-hidden rounded-lg bg-surface-2">
            {mode === "cam" ? (
              <>
                <video ref={videoRef} className="absolute inset-0 size-full object-cover" playsInline muted />
                <canvas ref={canvasRef} width={160} height={90} className="hidden" />
              </>
            ) : null}
            <svg
              viewBox={`0 0 ${DESK_W} ${DESK_H}`}
              className="absolute inset-0 size-full"
              onClick={onDeskClick}
              role="img"
              aria-label="Виртуальный монитор"
            >
              {mode === "monitor" ? (
                <>
                  <rect width={DESK_W} height={DESK_H} fill="#0c1014" />
                  <g opacity="0.18" stroke="#3a4652" strokeWidth="1">
                    {Array.from({ length: 16 }, (_, i) => (
                      <line key={`v${i}`} x1={i * 50} y1={0} x2={i * 50} y2={DESK_H} />
                    ))}
                    {Array.from({ length: 9 }, (_, i) => (
                      <line key={`h${i}`} x1={0} y1={i * 50} x2={DESK_W} y2={i * 50} />
                    ))}
                  </g>
                  {DESK_OBJECTS.filter((o) => o.kind === "icon").map((o) => (
                    <g key={o.id}>
                      <rect x={o.x} y={o.y} width={o.w} height={o.h - 16} rx="6" fill="#1b2229" stroke="#2a333c" />
                      <text x={o.x + o.w / 2} y={o.y + o.h - 2} textAnchor="middle" fill="#8b97a3" fontSize="10">
                        {o.label}
                      </text>
                    </g>
                  ))}
                  <rect x={92} y={36} width={300} height={168} rx="8" fill="#151a1f" stroke="#2a333c" />
                  <rect x={92} y={36} width={300} height={22} rx="8" fill="#1b2229" />
                  <text x={104} y={51} fill="#8b97a3" fontSize="11" fontFamily="IBM Plex Mono, monospace">
                    term — ollama serve
                  </text>
                  <text x={104} y={78} fill="#eef1f4" fontSize="11" fontFamily="IBM Plex Mono, monospace">
                    $ ollama run llama3.2:3b
                  </text>
                  <text x={104} y={96} fill="#66717c" fontSize="11" fontFamily="IBM Plex Mono, monospace">
                    loaded · 3B · cpu
                  </text>
                  <rect x={416} y={48} width={340} height={220} rx="8" fill="#171d22" stroke="#2a333c" />
                  <rect x={452} y={108} width={70} height={132} rx="28" fill="#2a333c" />
                  <circle cx={487} cy={128} r={16} fill="#3a4652" />
                  <rect x={548} y={168} width={28} height={72} rx="8" fill="#2d3a34" />
                  <rect x={592} y={188} width={40} height={48} rx="8" fill="#3a3530" />
                  <rect x={652} y={176} width={36} height={64} rx="6" fill="#2c3340" />
                  <rect x={0} y={412} width={800} height={28} fill="#151a1f" />
                  <text x={12} y={430} fill="#8b97a3" fontSize="11">
                    artAid · local
                  </text>
                  {typedBuffer ? (
                    <text x={120} y={430} fill="#eef1f4" fontSize="11" fontFamily="IBM Plex Mono, monospace">
                      {typedBuffer}
                    </text>
                  ) : null}
                </>
              ) : (
                <rect width={DESK_W} height={DESK_H} fill="transparent" />
              )}
              {detections.map((b) => (
                <g key={b.id}>
                  <rect x={b.x} y={b.y} width={b.w} height={b.h} fill="none" stroke="#d6dde4" strokeWidth="1.4" />
                  <rect x={b.x} y={b.y - 16} width={Math.max(64, b.label.length * 7 + 36)} height="14" fill="#0e1114" />
                  <text x={b.x + 4} y={b.y - 5} fill="#eef1f4" fontSize="10" fontFamily="IBM Plex Mono, monospace">
                    {b.label} {b.conf.toFixed(2)}
                  </text>
                </g>
              ))}
              <g transform={`translate(${cursor.x} ${cursor.y})`}>
                <polygon points="0,0 0,18 5,14 9,22 12,21 8,12 14,12" fill="#eef1f4" stroke="#0e1114" strokeWidth="1" />
              </g>
              {lastClick ? (
                <circle cx={lastClick.x} cy={lastClick.y} r="10" fill="none" stroke="#eef1f4" strokeWidth="1.2" opacity="0.7" />
              ) : null}
            </svg>
          </div>
        </div>
        <aside className="rounded-2xl bg-surface p-4 shadow-[var(--shadow-border)]">
          <h2 className="text-sm font-medium">Состояние</h2>
          <dl className="mt-3 space-y-2 font-mono text-xs tabular-nums text-muted">
            <div className="flex justify-between">
              <dt>x</dt>
              <dd className="text-fg">{Math.round(cursor.x)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>y</dt>
              <dd className="text-fg">{Math.round(cursor.y)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>клик</dt>
              <dd className="text-fg">{lastClick ? `${Math.round(lastClick.x)},${Math.round(lastClick.y)}` : "—"}</dd>
            </div>
            <div className="flex justify-between">
              <dt>цель</dt>
              <dd className="text-fg">{hit}</dd>
            </div>
          </dl>
          <div className="mt-4 flex flex-wrap gap-1">
            <Badge tone={detectLive ? "ok" : "neutral"}>{detectLive ? "YOLO live" : "YOLO idle"}</Badge>
            <Badge>{detections.length} box</Badge>
          </div>
          <ul className="mt-3 max-h-48 space-y-1 overflow-auto text-xs text-muted">
            {detections.length === 0 ? <li>Пусто. Нажмите «Детект».</li> : null}
            {detections.map((b) => (
              <li key={b.id} className="flex justify-between gap-2">
                <span className="truncate text-fg">{b.label}</span>
                <span className="font-mono tabular-nums">{b.conf.toFixed(2)}</span>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}
