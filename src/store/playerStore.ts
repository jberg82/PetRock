"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { calcDecay, calcLevel, clamp, ACTION_REWARDS, isItemAvailableNow } from "@/lib/gameLogic";
import type { OutfitItem, FilteredContentPack } from "@/types/content";

export interface QuestProgress {
  questId: string;
  progress: number;
  claimed: boolean;
}

export interface BadgeProgress {
  badgeId: string;
  progress: number;
  unlocked: boolean;
  claimedReward: boolean;
}

export interface PlayerState {
  // Pet
  petName: string;
  hunger: number;
  thirst: number;
  happiness: number;
  lastUpdated: number;

  // Progression
  xp: number;
  level: number;
  coins: number;

  // Inventory
  ownedItemIds: string[];
  ownedBackgroundIds: string[];

  // Equipped
  equipped: {
    hat: string | null;
    glasses: string | null;
    body: string | null;
    accessory: string | null;
  };
  equippedBackground: string | null;

  // Timestamps
  lastDailyClaimAt: number | null;
  dailyQuestResetAt: number | null;
  weeklyQuestResetAt: number | null;
  lastActionAt: Record<string, number>;

  // Quest/Badge tracking
  dailyQuestProgress: QuestProgress[];
  weeklyQuestProgress: QuestProgress[];
  badgeProgress: BadgeProgress[];

  // Lifetime action counters
  actionCounts: Record<string, number>;
  weeklyActionCounts: Record<string, number>;
  weeklyLevelUpsCount: number;
  weeklyPurchaseCount: number;

  // Notification
  pendingNotification: string | null;

  // Actions
  initialize: (name: string) => void;
  applyDecay: () => void;
  performAction: (action: "water" | "snack" | "play") => string | null;
  equipItem: (category: string, itemId: string | null) => void;
  equipBackground: (bgId: string | null) => void;
  buyItem: (itemId: string, price: number) => boolean;
  buyBackground: (bgId: string, price: number) => boolean;
  addToInventory: (itemId: string) => void;
  addCoins: (amount: number) => void;
  addXp: (amount: number) => void;
  claimDailyGift: () => boolean;
  claimQuestReward: (questId: string, resetType: "daily" | "weekly") => void;
  claimBadgeReward: (badgeId: string) => void;
  checkAndResetQuests: (content: FilteredContentPack) => void;
  validateEquipped: (content: FilteredContentPack) => void;
  clearNotification: () => void;
}

export const usePlayerStore = create<PlayerState>()(
  persist(
    (set, get) => ({
      petName: "",
      hunger: 80,
      thirst: 80,
      happiness: 80,
      lastUpdated: Date.now(),
      xp: 0,
      level: 1,
      coins: 50,
      ownedItemIds: [],
      ownedBackgroundIds: ["bg_meadow"],
      equipped: { hat: null, glasses: null, body: null, accessory: null },
      equippedBackground: "bg_meadow",
      lastDailyClaimAt: null,
      dailyQuestResetAt: null,
      weeklyQuestResetAt: null,
      lastActionAt: {},
      dailyQuestProgress: [],
      weeklyQuestProgress: [],
      badgeProgress: [],
      actionCounts: {},
      weeklyActionCounts: {},
      weeklyLevelUpsCount: 0,
      weeklyPurchaseCount: 0,
      pendingNotification: null,

      initialize: (name: string) => {
        set({
          petName: name,
          hunger: 80,
          thirst: 80,
          happiness: 80,
          lastUpdated: Date.now(),
          xp: 0,
          level: 1,
          coins: 50,
          ownedItemIds: [],
          ownedBackgroundIds: ["bg_meadow"],
          equipped: { hat: null, glasses: null, body: null, accessory: null },
          equippedBackground: "bg_meadow",
        });
      },

      applyDecay: () => {
        const s = get();
        const decayed = calcDecay(
          { hunger: s.hunger, thirst: s.thirst, happiness: s.happiness },
          s.lastUpdated
        );
        set({ ...decayed, lastUpdated: Date.now() });
      },

      performAction: (action) => {
        const s = get();
        const now = Date.now();
        const lastAt = s.lastActionAt[action] ?? 0;
        if (now - lastAt < 5000) {
          const remaining = Math.ceil((5000 - (now - lastAt)) / 1000);
          return `Cooldown: ${remaining}s`;
        }

        const rewards = ACTION_REWARDS[action];
        const newStats: Partial<PlayerState> = {
          coins: s.coins + rewards.coins,
          lastActionAt: { ...s.lastActionAt, [action]: now },
          lastUpdated: now,
        };

        if (action === "water")  newStats.thirst    = clamp(s.thirst    + rewards.thirst!,    0, 100);
        if (action === "snack")  newStats.hunger    = clamp(s.hunger    + rewards.hunger!,    0, 100);
        if (action === "play")   newStats.happiness = clamp(s.happiness + rewards.happiness!, 0, 100);

        // XP + level
        const newXp = s.xp + rewards.xp;
        const newLevel = calcLevel(newXp);
        const leveledUp = newLevel > s.level;
        newStats.xp = newXp;
        newStats.level = newLevel;

        // Update action counts
        const newActionCounts = { ...s.actionCounts, [action]: (s.actionCounts[action] ?? 0) + 1 };
        const newWeeklyActionCounts = { ...s.weeklyActionCounts, [action]: (s.weeklyActionCounts[action] ?? 0) + 1 };
        newStats.actionCounts = newActionCounts;
        newStats.weeklyActionCounts = newWeeklyActionCounts;

        if (leveledUp) {
          newStats.weeklyLevelUpsCount = (s.weeklyLevelUpsCount ?? 0) + (newLevel - s.level);
          newStats.pendingNotification = `Level up! You're now level ${newLevel}!`;
        }

        // Update quest progress
        const dailyQP = updateQuestProgress(s.dailyQuestProgress, action, newActionCounts, newLevel, s.ownedItemIds.length);
        const weeklyQP = updateQuestProgress(s.weeklyQuestProgress, action, newWeeklyActionCounts, newLevel, s.ownedItemIds.length);
        newStats.dailyQuestProgress = dailyQP;
        newStats.weeklyQuestProgress = weeklyQP;

        // Update badge progress
        newStats.badgeProgress = updateBadgeProgress(s.badgeProgress, newActionCounts, newLevel, s.ownedItemIds.length);

        set(newStats as Partial<PlayerState>);
        return null;
      },

      equipItem: (category, itemId) => {
        const s = get();
        set({ equipped: { ...s.equipped, [category]: itemId } });
      },

      equipBackground: (bgId) => {
        set({ equippedBackground: bgId });
      },

      buyItem: (itemId, price) => {
        const s = get();
        if (s.coins < price) return false;
        if (s.ownedItemIds.includes(itemId)) return false;
        const newOwned = [...s.ownedItemIds, itemId];
        const newWeeklyPurchase = (s.weeklyPurchaseCount ?? 0) + 1;
        // Badge + quest updates for inventory size
        const badgeProgress = updateBadgeProgress(s.badgeProgress, s.actionCounts, s.level, newOwned.length);
        const weeklyQP = updateQuestProgress(s.weeklyQuestProgress, "purchase", s.weeklyActionCounts, s.level, newOwned.length, newWeeklyPurchase);
        set({
          coins: s.coins - price,
          ownedItemIds: newOwned,
          weeklyPurchaseCount: newWeeklyPurchase,
          badgeProgress,
          weeklyQuestProgress: weeklyQP,
        });
        return true;
      },

      buyBackground: (bgId, price) => {
        const s = get();
        if (s.coins < price) return false;
        if (s.ownedBackgroundIds.includes(bgId)) return false;
        set({ coins: s.coins - price, ownedBackgroundIds: [...s.ownedBackgroundIds, bgId] });
        return true;
      },

      addToInventory: (itemId) => {
        const s = get();
        if (!s.ownedItemIds.includes(itemId)) {
          const newOwned = [...s.ownedItemIds, itemId];
          const badgeProgress = updateBadgeProgress(s.badgeProgress, s.actionCounts, s.level, newOwned.length);
          set({ ownedItemIds: newOwned, badgeProgress });
        }
      },

      addCoins: (amount) => set((s) => ({ coins: s.coins + amount })),
      addXp: (amount) => {
        const s = get();
        const newXp = s.xp + amount;
        const newLevel = calcLevel(newXp);
        set({ xp: newXp, level: newLevel });
      },

      claimDailyGift: () => {
        const s = get();
        const now = Date.now();
        if (s.lastDailyClaimAt) {
          const last = new Date(s.lastDailyClaimAt);
          const today = new Date(now);
          if (
            last.getFullYear() === today.getFullYear() &&
            last.getMonth() === today.getMonth() &&
            last.getDate() === today.getDate()
          ) {
            return false;
          }
        }
        set({ lastDailyClaimAt: now });
        return true;
      },

      claimQuestReward: (questId, resetType) => {
        const s = get();
        const key = resetType === "daily" ? "dailyQuestProgress" : "weeklyQuestProgress";
        const progress = s[key].map((qp) =>
          qp.questId === questId ? { ...qp, claimed: true } : qp
        );
        set({ [key]: progress } as Pick<PlayerState, typeof key>);
      },

      claimBadgeReward: (badgeId) => {
        const s = get();
        set({
          badgeProgress: s.badgeProgress.map((bp) =>
            bp.badgeId === badgeId ? { ...bp, claimedReward: true } : bp
          ),
        });
      },

      checkAndResetQuests: (content) => {
        const s = get();
        const now = new Date();

        // Initialize quest progress from content if needed
        const allDailyIds = content.quests.daily.map((q) => q.id);
        const allWeeklyIds = content.quests.weekly.map((q) => q.id);
        const allBadgeIds = content.badges.map((b) => b.id);

        let dailyQP = [...s.dailyQuestProgress];
        let weeklyQP = [...s.weeklyQuestProgress];
        let badgeP = [...s.badgeProgress];

        // Add missing quests
        for (const id of allDailyIds) {
          if (!dailyQP.find((q) => q.questId === id)) {
            dailyQP.push({ questId: id, progress: 0, claimed: false });
          }
        }
        for (const id of allWeeklyIds) {
          if (!weeklyQP.find((q) => q.questId === id)) {
            weeklyQP.push({ questId: id, progress: 0, claimed: false });
          }
        }
        for (const id of allBadgeIds) {
          if (!badgeP.find((b) => b.badgeId === id)) {
            badgeP.push({ badgeId: id, progress: 0, unlocked: false, claimedReward: false });
          }
        }

        // Reset daily quests if new day
        const lastDailyReset = s.dailyQuestResetAt ? new Date(s.dailyQuestResetAt) : null;
        let newDailyResetAt = s.dailyQuestResetAt;
        let newWeeklyActionCounts = s.weeklyActionCounts;
        let newWeeklyPurchaseCount = s.weeklyPurchaseCount;
        let newWeeklyLevelUpsCount = s.weeklyLevelUpsCount;

        if (!lastDailyReset || !isSameDay(lastDailyReset, now)) {
          dailyQP = allDailyIds.map((id) => ({ questId: id, progress: 0, claimed: false }));
          newDailyResetAt = now.getTime();
        }

        // Reset weekly quests if new week
        const lastWeeklyReset = s.weeklyQuestResetAt ? new Date(s.weeklyQuestResetAt) : null;
        let newWeeklyResetAt = s.weeklyQuestResetAt;
        if (!lastWeeklyReset || !isSameWeek(lastWeeklyReset, now)) {
          weeklyQP = allWeeklyIds.map((id) => ({ questId: id, progress: 0, claimed: false }));
          newWeeklyResetAt = now.getTime();
          newWeeklyActionCounts = {};
          newWeeklyPurchaseCount = 0;
          newWeeklyLevelUpsCount = 0;
        }

        // Recalculate progress from current counts
        dailyQP = syncQuestProgress(dailyQP, content.quests.daily, s.actionCounts, s.level, s.ownedItemIds.length, s.weeklyPurchaseCount);
        weeklyQP = syncQuestProgress(weeklyQP, content.quests.weekly, newWeeklyActionCounts, s.level, s.ownedItemIds.length, newWeeklyPurchaseCount);
        badgeP = syncBadgeProgress(badgeP, content.badges, s.actionCounts, s.level, s.ownedItemIds.length);

        set({
          dailyQuestProgress: dailyQP,
          weeklyQuestProgress: weeklyQP,
          badgeProgress: badgeP,
          dailyQuestResetAt: newDailyResetAt,
          weeklyQuestResetAt: newWeeklyResetAt,
          weeklyActionCounts: newWeeklyActionCounts,
          weeklyPurchaseCount: newWeeklyPurchaseCount,
          weeklyLevelUpsCount: newWeeklyLevelUpsCount,
        });
      },

      validateEquipped: (content) => {
        const s = get();
        const now = Date.now();
        const activeItemIds = new Set(
          content.items.filter(isItemAvailableNow).map((i) => i.id)
        );
        const activeCategories = ["hat", "glasses", "body", "accessory"] as const;
        let changed = false;
        const newEquipped = { ...s.equipped };
        let notification = null;

        for (const cat of activeCategories) {
          const equippedId = newEquipped[cat];
          if (equippedId && !activeItemIds.has(equippedId)) {
            newEquipped[cat] = null;
            changed = true;
            notification = `Your ${cat} item is no longer available and was unequipped.`;
          }
        }

        if (changed) {
          set({ equipped: newEquipped, pendingNotification: notification });
        }
        void now;
      },

      clearNotification: () => set({ pendingNotification: null }),
    }),
    {
      name: "petrock_player_v1",
    }
  )
);

// ---- helpers ----

function isSameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function isSameWeek(a: Date, b: Date): boolean {
  const getMonday = (d: Date) => {
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    return new Date(d.getFullYear(), d.getMonth(), diff);
  };
  return getMonday(a).getTime() === getMonday(b).getTime();
}

function getQuestProgress(
  quest: { type: string; action?: string; target: number },
  actionCounts: Record<string, number>,
  level: number,
  ownedCount: number,
  weeklyPurchaseCount: number
): number {
  if (quest.type === "action" && quest.action) {
    return Math.min(actionCounts[quest.action] ?? 0, quest.target);
  }
  if (quest.type === "allactions") {
    const actions = ["water", "snack", "play"];
    return Math.min(actions.filter((a) => (actionCounts[a] ?? 0) > 0).length, quest.target);
  }
  if (quest.type === "levelup") {
    return Math.min(level, quest.target);
  }
  if (quest.type === "purchase") {
    return Math.min(weeklyPurchaseCount, quest.target);
  }
  if (quest.type === "inventory") {
    return Math.min(ownedCount, quest.target);
  }
  return 0;
}

function updateQuestProgress(
  current: QuestProgress[],
  action: string,
  actionCounts: Record<string, number>,
  level: number,
  ownedCount: number,
  weeklyPurchaseCount = 0
): QuestProgress[] {
  return current.map((qp) => {
    if (qp.claimed) return qp;
    return { ...qp, progress: getQuestProgress({ type: "action", action }, actionCounts, level, ownedCount, weeklyPurchaseCount) };
  });
}

function syncQuestProgress(
  current: QuestProgress[],
  defs: Array<{ id: string; type: string; action?: string; target: number }>,
  actionCounts: Record<string, number>,
  level: number,
  ownedCount: number,
  weeklyPurchaseCount: number
): QuestProgress[] {
  return current.map((qp) => {
    if (qp.claimed) return qp;
    const def = defs.find((d) => d.id === qp.questId);
    if (!def) return qp;
    const progress = getQuestProgress(def, actionCounts, level, ownedCount, weeklyPurchaseCount);
    return { ...qp, progress };
  });
}

function getBadgeProgress(
  badge: { triggerType: string; action?: string; threshold: number },
  actionCounts: Record<string, number>,
  level: number,
  ownedCount: number
): number {
  if (badge.triggerType === "action" && badge.action) {
    return Math.min(actionCounts[badge.action] ?? 0, badge.threshold);
  }
  if (badge.triggerType === "level") {
    return Math.min(level, badge.threshold);
  }
  if (badge.triggerType === "inventory") {
    return Math.min(ownedCount, badge.threshold);
  }
  return 0;
}

function updateBadgeProgress(
  current: BadgeProgress[],
  actionCounts: Record<string, number>,
  level: number,
  ownedCount: number
): BadgeProgress[] {
  return current.map((bp) => {
    return { ...bp, progress: getBadgeProgress({ triggerType: "action", action: undefined, threshold: 0 }, actionCounts, level, ownedCount) };
  });
}

function syncBadgeProgress(
  current: BadgeProgress[],
  defs: Array<{ id: string; triggerType: string; action?: string; threshold: number }>,
  actionCounts: Record<string, number>,
  level: number,
  ownedCount: number
): BadgeProgress[] {
  return current.map((bp) => {
    const def = defs.find((d) => d.id === bp.badgeId);
    if (!def) return bp;
    const progress = getBadgeProgress(def, actionCounts, level, ownedCount);
    const unlocked = bp.unlocked || progress >= def.threshold;
    return { ...bp, progress, unlocked };
  });
}
