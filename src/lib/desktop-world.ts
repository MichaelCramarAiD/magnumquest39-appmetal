import type { DetectedBox } from "@/lib/types";

export type DeskObject = {
  id: string;
  label: string;
  kind: "window" | "icon" | "widget" | "object";
  x: number;
  y: number;
  w: number;
  h: number;
};

export const DESK_W = 800;
export const DESK_H = 440;

export const DESK_OBJECTS: DeskObject[] = [
  { id: "taskbar", label: "панель задач", kind: "widget", x: 0, y: 412, w: 800, h: 28 },
  { id: "icon-files", label: "файлы", kind: "icon", x: 18, y: 18, w: 52, h: 56 },
  { id: "icon-term", label: "терминал", kind: "icon", x: 18, y: 86, w: 52, h: 56 },
  { id: "icon-cam", label: "камера", kind: "icon", x: 18, y: 154, w: 52, h: 56 },
  { id: "win-term", label: "окно терминала", kind: "window", x: 92, y: 36, w: 300, h: 168 },
  { id: "win-photo", label: "монитор", kind: "window", x: 416, y: 48, w: 340, h: 220 },
  { id: "person", label: "человек", kind: "object", x: 452, y: 108, w: 70, h: 132 },
  { id: "bottle", label: "бутылка", kind: "object", x: 548, y: 168, w: 28, h: 72 },
  { id: "cup", label: "кружка", kind: "object", x: 592, y: 188, w: 40, h: 48 },
  { id: "phone", label: "телефон", kind: "object", x: 652, y: 176, w: 36, h: 64 },
];

export function hitTest(x: number, y: number): DeskObject | undefined {
  for (let i = DESK_OBJECTS.length - 1; i >= 0; i--) {
    const o = DESK_OBJECTS[i];
    if (x >= o.x && x <= o.x + o.w && y >= o.y && y <= o.y + o.h) return o;
  }
  return undefined;
}

export function groundTruthBoxes(): DetectedBox[] {
  return DESK_OBJECTS.filter((o) => o.kind !== "widget").map((o) => ({
    id: o.id,
    label: o.label,
    conf: o.kind === "object" ? 0.86 + (o.id.length % 7) / 100 : 0.74,
    x: o.x,
    y: o.y,
    w: o.w,
    h: o.h,
  }));
}

export function detectBlobs(image: ImageData, frameW: number, frameH: number): DetectedBox[] {
  const { width: w, height: h, data } = image;
  const mag = new Float32Array(w * h);
  const lum = (i: number) => data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;

  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = (y * w + x) * 4;
      const gx =
        -lum(i - w * 4 - 4) +
        lum(i - w * 4 + 4) -
        2 * lum(i - 4) +
        2 * lum(i + 4) -
        lum(i + w * 4 - 4) +
        lum(i + w * 4 + 4);
      const gy =
        -lum(i - w * 4 - 4) -
        2 * lum(i - w * 4) -
        lum(i - w * 4 + 4) +
        lum(i + w * 4 - 4) +
        2 * lum(i + w * 4) +
        lum(i + w * 4 + 4);
      mag[y * w + x] = Math.hypot(gx, gy);
    }
  }

  let sum = 0;
  for (let i = 0; i < mag.length; i++) sum += mag[i];
  const mean = sum / mag.length;
  const thr = mean * 2.4 + 24;
  const visited = new Uint8Array(w * h);
  const boxes: DetectedBox[] = [];
  const dirs = [1, -1, w, -w];

  for (let y = 2; y < h - 2; y += 2) {
    for (let x = 2; x < w - 2; x += 2) {
      const idx = y * w + x;
      if (visited[idx] || mag[idx] < thr) continue;
      const stack = [idx];
      visited[idx] = 1;
      let minX = x,
        maxX = x,
        minY = y,
        maxY = y,
        count = 0;
      while (stack.length && count < 4000) {
        const p = stack.pop()!;
        count++;
        const px = p % w;
        const py = (p / w) | 0;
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
      if (bw > w * 0.85 && bh > h * 0.85) continue;
      boxes.push({
        id: `blob-${boxes.length}`,
        label: "объект",
        conf: Math.min(0.97, 0.55 + count / 1800),
        x: (minX / w) * frameW,
        y: (minY / h) * frameH,
        w: (bw / w) * frameW,
        h: (bh / h) * frameH,
      });
      if (boxes.length >= 8) return boxes;
    }
  }
  return boxes;
}
