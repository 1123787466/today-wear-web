import {
  ACCESSORY_SLOTS,
  GARMENT_SLOTS,
} from "./constants";

/** 旧数据槽位映射为当前展示/存储用的规范名 */
export function normalizeSlot(slot: string): string {
  if (slot === "包") return "包袋";
  if (slot === "配饰") return "其他配饰";
  return slot;
}

/** 界面展示用（与 normalize 一致） */
export function displaySlot(slot: string): string {
  return normalizeSlot(slot);
}

export function isValidSlot(slot: string): boolean {
  const n = normalizeSlot(slot);
  return (GARMENT_SLOTS as readonly string[]).includes(n);
}

/** 是否属于配饰细类（含旧「配饰」） */
export function isAccessorySlot(slot: string): boolean {
  const n = normalizeSlot(slot);
  return (ACCESSORY_SLOTS as readonly string[]).includes(n) || slot === "配饰";
}

/** 引擎内按槽位取衣物：兼容旧「包」「配饰」 */
export function garmentsForSlot<T extends { slot: string }>(
  all: T[],
  canonicalSlot: string,
): T[] {
  const legacyMap: Record<string, string[]> = {
    包袋: ["包袋", "包"],
    其他配饰: ["其他配饰", "配饰"],
  };
  const keys = legacyMap[canonicalSlot] ?? [canonicalSlot];
  return all.filter((g) => keys.includes(g.slot));
}
