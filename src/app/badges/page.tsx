"use client";

import { usePlayerStore } from "@/store/playerStore";
import { useContent } from "@/context/ContentContext";
import type { BadgeDefinition } from "@/types/content";
import type { BadgeProgress } from "@/store/playerStore";

export default function BadgesPage() {
  const { content, loading } = useContent();
  const { badgeProgress, claimBadgeReward, addCoins, addXp } = usePlayerStore();

  const handleClaim = (badge: BadgeDefinition, progress: BadgeProgress) => {
    if (!progress.unlocked || progress.claimedReward) return;
    claimBadgeReward(badge.id);
    addCoins(badge.rewards.coins);
    addXp(badge.rewards.xp);
  };

  if (loading) {
    return (
      <div className="flex flex-col gap-4 py-4 animate-pulse">
        <div className="h-6 w-28 bg-stone-800 rounded" />
        <div className="grid grid-cols-2 gap-3">
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-32 bg-stone-800 rounded-xl" />)}
        </div>
      </div>
    );
  }

  const badges = content?.badges ?? [];
  const unlockedCount = badgeProgress.filter((b) => b.unlocked).length;

  return (
    <div className="flex flex-col gap-4 py-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-amber-400">Badges</h1>
        <span className="text-stone-400 text-sm">{unlockedCount}/{badges.length}</span>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {badges.map((badge) => {
          const progress = badgeProgress.find((p) => p.badgeId === badge.id) ?? {
            badgeId: badge.id,
            progress: 0,
            unlocked: false,
            claimedReward: false,
          };
          const pct = Math.min(1, progress.progress / badge.threshold);
          const unlocked = progress.unlocked;
          const claimed = progress.claimedReward;

          return (
            <div
              key={badge.id}
              className={`rounded-xl border p-3 flex flex-col gap-2 transition-all ${
                unlocked && !claimed
                  ? "border-amber-400 bg-amber-500/10"
                  : unlocked
                  ? "border-stone-600 bg-stone-800"
                  : "border-stone-700 bg-stone-900"
              }`}
            >
              {/* Badge icon */}
              <div className="text-3xl text-center">
                {unlocked ? badgeEmoji(badge.triggerType) : "🔒"}
              </div>

              <p className="text-sm font-semibold text-stone-200 text-center leading-tight">
                {unlocked ? badge.name : "???"}
              </p>
              <p className="text-xs text-stone-400 text-center leading-tight">
                {unlocked ? badge.description : "Keep playing to unlock"}
              </p>

              {/* Progress */}
              {!unlocked && (
                <div>
                  <div className="h-1.5 bg-stone-700 rounded-full overflow-hidden">
                    <div className="h-full bg-stone-500 rounded-full" style={{ width: `${pct * 100}%` }} />
                  </div>
                  <p className="text-xs text-stone-500 text-center mt-1">
                    {progress.progress}/{badge.threshold}
                  </p>
                </div>
              )}

              {/* Rewards */}
              {unlocked && !claimed && (
                <button
                  className="py-1.5 bg-amber-500 hover:bg-amber-400 text-stone-900 rounded-lg text-xs font-bold transition-colors"
                  onClick={() => handleClaim(badge, progress)}
                >
                  🎁 Claim
                </button>
              )}
              {unlocked && claimed && (
                <div className="text-xs text-center">
                  <span className="text-amber-400">🪙 {badge.rewards.coins}</span>
                  <span className="text-stone-500 mx-1">•</span>
                  <span className="text-blue-400">{badge.rewards.xp} XP</span>
                  <p className="text-stone-600 mt-0.5">✓ Claimed</p>
                </div>
              )}
              {unlocked && (badge.rewards.coins > 0 || badge.rewards.xp > 0) && !claimed && (
                <p className="text-xs text-center text-stone-400">
                  Reward: 🪙{badge.rewards.coins} + {badge.rewards.xp}XP
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function badgeEmoji(triggerType: string): string {
  const map: Record<string, string> = {
    action: "⭐",
    level: "🏆",
    inventory: "💎",
  };
  return map[triggerType] ?? "🏅";
}
