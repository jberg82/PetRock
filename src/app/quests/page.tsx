"use client";

import { useState } from "react";
import { usePlayerStore } from "@/store/playerStore";
import { useContent } from "@/context/ContentContext";
import type { QuestDefinition } from "@/types/content";
import type { QuestProgress } from "@/store/playerStore";

type QuestTab = "daily" | "weekly";

export default function QuestsPage() {
  const { content, loading } = useContent();
  const {
    dailyQuestProgress, weeklyQuestProgress,
    claimQuestReward, addCoins, addXp,
  } = usePlayerStore();
  const [tab, setTab] = useState<QuestTab>("daily");
  const [feedback, setFeedback] = useState<string | null>(null);

  const showFeedback = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 2500);
  };

  const handleClaim = (quest: QuestDefinition, progress: QuestProgress) => {
    if (progress.claimed || progress.progress < quest.target) return;
    claimQuestReward(quest.id, quest.resetType);
    addCoins(quest.rewards.coins);
    addXp(quest.rewards.xp);
    showFeedback(`Claimed! +${quest.rewards.coins} coins, +${quest.rewards.xp} XP`);
  };

  if (loading) {
    return (
      <div className="flex flex-col gap-4 py-4 animate-pulse">
        <div className="h-6 w-28 bg-stone-800 rounded" />
        {Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-24 bg-stone-800 rounded-xl" />)}
      </div>
    );
  }

  const dailyQuests = content?.quests.daily ?? [];
  const weeklyQuests = content?.quests.weekly ?? [];
  const activeQuests = tab === "daily" ? dailyQuests : weeklyQuests;
  const activeProgress = tab === "daily" ? dailyQuestProgress : weeklyQuestProgress;

  return (
    <div className="flex flex-col gap-4 py-4">
      <h1 className="text-xl font-bold text-amber-400">Quests</h1>

      {feedback && (
        <div className="bg-green-500/20 border border-green-500 rounded-xl px-4 py-2 text-green-300 text-sm text-center">
          {feedback}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 bg-stone-900 rounded-xl p-1">
        <button
          onClick={() => setTab("daily")}
          className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-colors ${tab === "daily" ? "bg-amber-500 text-stone-900" : "text-stone-400 hover:text-stone-200"}`}
        >
          📅 Daily
        </button>
        <button
          onClick={() => setTab("weekly")}
          className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-colors ${tab === "weekly" ? "bg-amber-500 text-stone-900" : "text-stone-400 hover:text-stone-200"}`}
        >
          📆 Weekly
        </button>
      </div>

      <div className="flex flex-col gap-3">
        {activeQuests.map((quest) => {
          const progress = activeProgress.find((p) => p.questId === quest.id) ?? {
            questId: quest.id,
            progress: 0,
            claimed: false,
          };
          const pct = Math.min(1, progress.progress / quest.target);
          const complete = progress.progress >= quest.target;
          const claimed = progress.claimed;

          return (
            <div
              key={quest.id}
              className={`rounded-xl border p-4 flex flex-col gap-2 ${
                claimed
                  ? "border-stone-700 bg-stone-900 opacity-60"
                  : complete
                  ? "border-green-500/60 bg-green-500/10"
                  : "border-stone-700 bg-stone-800"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold text-stone-200">{quest.name}</p>
                  <p className="text-xs text-stone-400 mt-0.5">{quest.description}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs text-amber-400 font-semibold">🪙 {quest.rewards.coins}</p>
                  <p className="text-xs text-blue-400">{quest.rewards.xp} XP</p>
                </div>
              </div>

              {/* Progress bar */}
              <div>
                <div className="flex justify-between text-xs text-stone-400 mb-1">
                  <span>{progress.progress} / {quest.target}</span>
                  <span>{Math.round(pct * 100)}%</span>
                </div>
                <div className="h-2.5 bg-stone-700 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${complete ? "bg-green-500" : "bg-amber-500"}`}
                    style={{ width: `${pct * 100}%` }}
                  />
                </div>
              </div>

              {/* Claim button */}
              {!claimed && (
                <button
                  className={`py-2 rounded-lg text-sm font-bold transition-colors ${
                    complete
                      ? "bg-green-500 hover:bg-green-400 text-stone-900"
                      : "bg-stone-700 text-stone-500 cursor-not-allowed"
                  }`}
                  disabled={!complete}
                  onClick={() => handleClaim(quest, progress)}
                >
                  {complete ? "🎁 Claim Reward" : "In Progress..."}
                </button>
              )}
              {claimed && (
                <p className="text-xs text-stone-500 text-center">✓ Claimed</p>
              )}
            </div>
          );
        })}

        {activeQuests.length === 0 && (
          <p className="text-stone-500 text-center py-8">No quests available.</p>
        )}
      </div>
    </div>
  );
}
