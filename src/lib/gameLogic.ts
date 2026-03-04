import type { LootTable, LootEntry, OutfitItem } from "@/types/content";

export const DECAY_RATES = {
  thirst: 10,    // per hour
  hunger: 6,     // per hour
  happiness: 4,  // per hour
};

export const ACTION_REWARDS = {
  water:  { thirst: 15, xp: 5, coins: 1 },
  snack:  { hunger: 10, xp: 5, coins: 1 },
  play:   { happiness: 10, xp: 5, coins: 1 },
};

export const XP_PER_LEVEL = 100;
export const ACTION_COOLDOWN_MS = 5000;

export function calcDecay(
  stats: { hunger: number; thirst: number; happiness: number },
  lastUpdated: number
): { hunger: number; thirst: number; happiness: number } {
  const hoursElapsed = (Date.now() - lastUpdated) / (1000 * 60 * 60);
  return {
    thirst:    clamp(stats.thirst    - DECAY_RATES.thirst    * hoursElapsed, 0, 100),
    hunger:    clamp(stats.hunger    - DECAY_RATES.hunger    * hoursElapsed, 0, 100),
    happiness: clamp(stats.happiness - DECAY_RATES.happiness * hoursElapsed, 0, 100),
  };
}

export function calcLevel(xp: number): number {
  return Math.floor(xp / XP_PER_LEVEL) + 1;
}

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function isOnCooldown(lastActionAt: number): boolean {
  return Date.now() - lastActionAt < ACTION_COOLDOWN_MS;
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function isSameWeek(a: Date, b: Date): boolean {
  const startOfWeek = (d: Date) => {
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    return new Date(d.setDate(diff));
  };
  return startOfWeek(new Date(a)).toDateString() === startOfWeek(new Date(b)).toDateString();
}

/** Weighted random pick from a loot table. */
export function rollLoot(
  table: LootTable,
  availableItems: OutfitItem[]
): { type: "coins"; amount: number } | { type: "item"; item: OutfitItem } | null {
  const total = table.entries.reduce((sum, e) => sum + e.weight, 0);
  let roll = Math.random() * total;

  for (const entry of table.entries) {
    roll -= entry.weight;
    if (roll <= 0) {
      return resolveEntry(entry, availableItems);
    }
  }
  return null;
}

function resolveEntry(
  entry: LootEntry,
  availableItems: OutfitItem[]
): { type: "coins"; amount: number } | { type: "item"; item: OutfitItem } | null {
  if (entry.type === "coins" && entry.amount !== undefined) {
    return { type: "coins", amount: entry.amount };
  }
  if (entry.type === "item_rarity" && entry.rarity) {
    const pool = availableItems.filter((i) => i.rarity === entry.rarity);
    if (pool.length === 0) return { type: "coins", amount: 10 };
    const item = pool[Math.floor(Math.random() * pool.length)];
    return { type: "item", item };
  }
  return null;
}

export function isItemAvailableNow(item: { availableFrom: string | null; availableTo: string | null; isActive: boolean }): boolean {
  if (!item.isActive) return false;
  const now = Date.now();
  if (item.availableFrom && new Date(item.availableFrom).getTime() > now) return false;
  if (item.availableTo && new Date(item.availableTo).getTime() < now) return false;
  return true;
}

export const RARITY_COLORS: Record<string, string> = {
  common: "#9ca3af",
  uncommon: "#22c55e",
  rare: "#3b82f6",
  epic: "#a855f7",
  legendary: "#f59e0b",
};

export const RARITY_LABELS: Record<string, string> = {
  common: "Common",
  uncommon: "Uncommon",
  rare: "Rare",
  epic: "Epic",
  legendary: "Legendary",
};
