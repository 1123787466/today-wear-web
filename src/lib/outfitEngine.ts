import { ACCESSORY_SLOTS } from "./constants";
import type { GarmentRecord } from "./db";
import { garmentsForSlot, normalizeSlot } from "./slotUtils";
import type { WeatherSnapshot } from "./weather";

export interface OutfitSuggestion {
  garments: GarmentRecord[];
  hints: string[];
  seed: number;
}

function isRainy(code: number): boolean {
  return (
    (code >= 51 && code <= 67) ||
    (code >= 80 && code <= 99)
  );
}

function thicknessForTemp(t: number): string[] {
  if (t < 10) return ["厚", "中"];
  if (t <= 22) return ["中", "薄"];
  return ["薄", "中"];
}

function garmentThickness(g: GarmentRecord): string | null {
  for (const x of ["薄", "中", "厚"] as const) {
    if (g.extraTags.includes(x)) return x;
  }
  return null;
}

function filterByThickness(
  list: GarmentRecord[],
  preferred: string[],
): GarmentRecord[] {
  if (list.length === 0) return list;
  const scored = list.map((g) => {
    const th = garmentThickness(g);
    let score = 1;
    if (th && preferred.includes(th)) score += 3;
    return { g, score };
  });
  scored.sort((a, b) => b.score - a.score);
  const top = scored[0]!.score;
  return scored.filter((s) => s.score === top).map((s) => s.g);
}

function mulberry32(seed: number): () => number {
  return () => {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickFromList(list: GarmentRecord[], rnd: () => number): GarmentRecord | null {
  if (list.length === 0) return null;
  const i = Math.floor(rnd() * list.length);
  return list[i]!;
}

export function suggestOutfit(
  all: GarmentRecord[],
  weather: WeatherSnapshot,
  randomSeed: number,
): OutfitSuggestion {
  const hints: string[] = [];
  const t = weather.temperatureC;
  if (isRainy(weather.weatherCode)) {
    hints.push("今日有雨，记得带伞或选防雨单品");
  }

  if (all.length === 0) {
    hints.push("衣橱还是空的，先去添加几件衣物吧～");
    return { garments: [], hints, seed: randomSeed };
  }

  const rnd = mulberry32(randomSeed);
  const preferred = thicknessForTemp(t);

  function pickWeightedCanonical(canonicalSlot: string): GarmentRecord | null {
    let list = garmentsForSlot(all, canonicalSlot) as GarmentRecord[];
    if (list.length === 0) return null;
    list = filterByThickness(list, preferred);
    const use = list.length ? list : (garmentsForSlot(all, canonicalSlot) as GarmentRecord[]);
    return pickFromList(use, rnd);
  }

  const needOuter = t < 12 || isRainy(weather.weatherCode);

  const dressPool = garmentsForSlot(all, "连衣裙") as GarmentRecord[];
  const hasDress = dressPool.length > 0;
  const useDress = hasDress && rnd() < 0.45;

  const result: GarmentRecord[] = [];

  let dress: GarmentRecord | null = null;
  let top: GarmentRecord | null = null;
  let bottom: GarmentRecord | null = null;

  if (useDress) {
    dress = pickWeightedCanonical("连衣裙");
    if (dress) result.push(dress);
  }

  if (!dress) {
    top = pickWeightedCanonical("上衣");
    bottom = pickWeightedCanonical("下装");
    if (top) result.push(top);
    if (bottom) result.push(bottom);
  }

  const outer = needOuter ? pickWeightedCanonical("外套") : null;
  if (outer) result.push(outer);

  const shoes = pickWeightedCanonical("鞋");
  if (shoes) result.push(shoes);

  const bag = pickWeightedCanonical("包袋");
  if (bag) result.push(bag);

  /** 配饰：从各细类中最多选 2 件 */
  const accessoryPool: GarmentRecord[] = [];
  for (const s of ACCESSORY_SLOTS) {
    const part = garmentsForSlot(all, s) as GarmentRecord[];
    accessoryPool.push(...part);
  }
  const legacyPeishi = all.filter((g) => g.slot === "配饰");
  for (const g of legacyPeishi) {
    if (!accessoryPool.some((x) => x.id === g.id)) accessoryPool.push(g);
  }

  const accCount = accessoryPool.length === 0 ? 0 : rnd() < 0.35 ? 1 : rnd() < 0.7 ? 2 : 0;
  const pickedAcc: GarmentRecord[] = [];
  const pool = [...accessoryPool];
  for (let i = 0; i < accCount && pool.length > 0; i++) {
    const idx = Math.floor(rnd() * pool.length);
    pickedAcc.push(pool[idx]!);
    pool.splice(idx, 1);
  }
  result.push(...pickedAcc);

  if (!dress) {
    if (!top) hints.push("衣橱里还没有「上衣」");
    if (!bottom) hints.push("衣橱里还没有「下装」");
  }
  if (!shoes) hints.push("衣橱里还没有「鞋」");
  if (needOuter && !outer) {
    hints.push("可以加一件外套应对气温或降雨");
  }

  return { garments: result, hints, seed: randomSeed };
}

/** 首页缩略展示用：与引擎一致的显示名 */
export function slotLabelForDisplay(slot: string): string {
  return normalizeSlot(slot);
}

export function seasonName(now: Date): string {
  const m = now.getMonth() + 1;
  if (m >= 3 && m <= 5) return "春";
  if (m >= 6 && m <= 8) return "夏";
  if (m >= 9 && m <= 11) return "秋";
  return "冬";
}

export function greetHour(hour: number): string {
  if (hour < 11) return "早上好";
  if (hour < 14) return "中午好";
  if (hour < 18) return "下午好";
  return "晚上好";
}
