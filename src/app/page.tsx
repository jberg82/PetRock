"use client";

import { useState, useEffect, useCallback } from "react";
import { usePlayerStore } from "@/store/playerStore";
import { useContent } from "@/context/ContentContext";
import RockPreview from "@/components/RockPreview";
import type { OutfitItem, Background } from "@/types/content";
import { ACTION_COOLDOWN_MS, rollLoot } from "@/lib/gameLogic";
import Link from "next/link";

export default function HomePage() {
  const {
    petName, hunger, thirst, happiness, xp, level, coins,
    equipped, equippedBackground, lastActionAt,
    pendingNotification, clearNotification,
    performAction, initialize,
  } = usePlayerStore();

  const { content, loading } = useContent();
  const [rockName, setRockName] = useState("");
  const [naming, setNaming] = useState(false);
  const [cooldowns, setCooldowns] = useState<Record<string, number>>({});
  const [lastResult, setLastResult] = useState<string | null>(null);
  const [animate, setAnimate] = useState(false);

  // Show naming screen if no pet name
  useEffect(() => {
    if (!petName) setNaming(true);
  }, [petName]);

  // Cooldown ticker
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      const cd: Record<string, number> = {};
      for (const action of ["water", "snack", "play"] as const) {
        const last = lastActionAt[action] ?? 0;
        const rem = Math.max(0, ACTION_COOLDOWN_MS - (now - last));
        cd[action] = rem;
      }
      setCooldowns(cd);
    }, 200);
    return () => clearInterval(interval);
  }, [lastActionAt]);

  const handleAction = useCallback((action: "water" | "snack" | "play") => {
    const err = performAction(action);
    if (err) {
      setLastResult(err);
    } else {
      const msgs: Record<string, string> = {
        water: "Your rock feels refreshed! 💧",
        snack: "Nom nom! Your rock is happy! 🍪",
        play: "Wheee! Your rock had fun! 🎉",
      };
      setLastResult(msgs[action]);
      setAnimate(true);
      setTimeout(() => setAnimate(false), 1000);
    }
    setTimeout(() => setLastResult(null), 2000);
  }, [performAction]);

  const getEquippedItems = useCallback(() => {
    if (!content) return {};
    const result: Partial<Record<string, OutfitItem>> = {};
    for (const [cat, id] of Object.entries(equipped)) {
      if (id) {
        const item = content.items.find((i) => i.id === id);
        if (item) result[cat] = item;
      }
    }
    return result;
  }, [content, equipped]);

  const getBackground = useCallback((): Background | null => {
    if (!content || !equippedBackground) return null;
    return content.backgrounds.find((b) => b.id === equippedBackground) ?? null;
  }, [content, equippedBackground]);

  if (naming) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] gap-6">
        <div className="text-5xl">🪨</div>
        <h1 className="text-2xl font-bold text-amber-400">Adopt Your Pet Rock!</h1>
        <p className="text-stone-400 text-center">Give your rock a name to begin.</p>
        <input
          className="bg-stone-800 border border-stone-600 rounded-xl px-4 py-3 text-lg text-center w-64 focus:outline-none focus:border-amber-500"
          placeholder="Rocky, Pebbles, Geo..."
          value={rockName}
          onChange={(e) => setRockName(e.target.value)}
          maxLength={20}
          autoFocus
        />
        <button
          className="bg-amber-500 hover:bg-amber-400 text-stone-900 font-bold px-8 py-3 rounded-xl text-lg disabled:opacity-40 transition-colors"
          disabled={!rockName.trim()}
          onClick={() => {
            initialize(rockName.trim());
            setNaming(false);
          }}
        >
          Adopt!
        </button>
      </div>
    );
  }

  const xpInLevel = xp % 100;
  const xpToNext = 100;

  return (
    <div className="flex flex-col items-center gap-4 py-4">
      {/* Notification */}
      {pendingNotification && (
        <div className="w-full bg-amber-500/20 border border-amber-500 rounded-xl px-4 py-2 text-amber-300 text-sm text-center">
          {pendingNotification}
          <button className="ml-3 text-amber-500 text-xs" onClick={clearNotification}>✕</button>
        </div>
      )}

      {/* Pet name + level */}
      <div className="text-center">
        <h1 className="text-2xl font-bold text-amber-400">{petName}</h1>
        <div className="flex items-center gap-2 justify-center mt-1">
          <span className="text-stone-400 text-sm">Lv {level}</span>
          <div className="w-32 h-2 bg-stone-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-amber-500 transition-all"
              style={{ width: `${(xpInLevel / xpToNext) * 100}%` }}
            />
          </div>
          <span className="text-stone-500 text-xs">{xpInLevel}/{xpToNext} XP</span>
        </div>
      </div>

      {/* Rock preview */}
      {loading ? (
        <div className="w-[200px] h-[200px] bg-stone-800 rounded-2xl animate-pulse" />
      ) : (
        <RockPreview
          equippedItems={getEquippedItems()}
          background={getBackground()}
          animate={animate}
          size="md"
        />
      )}

      {/* Action result */}
      <div className="h-6 text-center">
        {lastResult && (
          <p className="text-sm text-amber-300 animate-pulse">{lastResult}</p>
        )}
      </div>

      {/* Stats */}
      <div className="w-full max-w-sm space-y-2">
        <StatBar label="Thirst" value={thirst} color="bg-blue-500" icon="💧" />
        <StatBar label="Hunger" value={hunger} color="bg-orange-500" icon="🍪" />
        <StatBar label="Happiness" value={happiness} color="bg-pink-500" icon="😊" />
      </div>

      {/* Action buttons */}
      <div className="flex gap-3 w-full max-w-sm justify-center">
        <ActionButton
          label="Water"
          icon="💧"
          cooldown={cooldowns["water"] ?? 0}
          onClick={() => handleAction("water")}
          color="bg-blue-600 hover:bg-blue-500"
        />
        <ActionButton
          label="Snack"
          icon="🍪"
          cooldown={cooldowns["snack"] ?? 0}
          onClick={() => handleAction("snack")}
          color="bg-orange-600 hover:bg-orange-500"
        />
        <ActionButton
          label="Play"
          icon="🎉"
          cooldown={cooldowns["play"] ?? 0}
          onClick={() => handleAction("play")}
          color="bg-pink-600 hover:bg-pink-500"
        />
      </div>

      {/* Daily gift */}
      <DailyGiftButton />

      {/* Quick links */}
      <div className="flex gap-2 flex-wrap justify-center mt-2">
        <Link href="/closet" className="text-xs bg-stone-800 hover:bg-stone-700 px-3 py-2 rounded-lg border border-stone-700 transition-colors">
          👗 Dress Up
        </Link>
        <Link href="/shop" className="text-xs bg-stone-800 hover:bg-stone-700 px-3 py-2 rounded-lg border border-stone-700 transition-colors">
          🛒 Shop
        </Link>
        <Link href="/quests" className="text-xs bg-stone-800 hover:bg-stone-700 px-3 py-2 rounded-lg border border-stone-700 transition-colors">
          📋 Quests
        </Link>
        <Link href="/about" className="text-xs bg-stone-800 hover:bg-stone-700 px-3 py-2 rounded-lg border border-stone-700 transition-colors">
          ℹ️ About
        </Link>
      </div>
    </div>
  );
}

function StatBar({ label, value, color, icon }: { label: string; value: number; color: string; icon: string }) {
  const pct = Math.round(value);
  const statusColor = pct > 60 ? "text-stone-300" : pct > 30 ? "text-yellow-400" : "text-red-400";
  return (
    <div className="flex items-center gap-2">
      <span className="text-base w-6">{icon}</span>
      <span className="text-xs text-stone-400 w-14">{label}</span>
      <div className="flex-1 h-3 bg-stone-800 rounded-full overflow-hidden">
        <div className={`h-full ${color} transition-all duration-500`} style={{ width: `${pct}%` }} />
      </div>
      <span className={`text-xs w-8 text-right font-mono ${statusColor}`}>{pct}</span>
    </div>
  );
}

function ActionButton({
  label, icon, cooldown, onClick, color,
}: {
  label: string; icon: string; cooldown: number; onClick: () => void; color: string;
}) {
  const onCd = cooldown > 0;
  return (
    <button
      className={`flex flex-col items-center gap-1 px-4 py-3 rounded-xl font-semibold text-white transition-all flex-1 ${onCd ? "bg-stone-700 cursor-not-allowed opacity-60" : color}`}
      onClick={onClick}
      disabled={onCd}
    >
      <span className="text-xl">{icon}</span>
      <span className="text-xs">{onCd ? `${(cooldown / 1000).toFixed(1)}s` : label}</span>
    </button>
  );
}

function DailyGiftButton() {
  const { lastDailyClaimAt, claimDailyGift, addCoins, addXp, addToInventory } = usePlayerStore();
  const { content } = useContent();
  const [claimed, setClaimed] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  useEffect(() => {
    if (!lastDailyClaimAt) { setClaimed(false); return; }
    const last = new Date(lastDailyClaimAt);
    const now = new Date();
    setClaimed(
      last.getFullYear() === now.getFullYear() &&
      last.getMonth() === now.getMonth() &&
      last.getDate() === now.getDate()
    );
  }, [lastDailyClaimAt]);

  const handleClaim = () => {
    const ok = claimDailyGift();
    if (!ok) { setResult("Already claimed today!"); return; }
    if (!content) { addCoins(25); setResult("Got 25 coins!"); return; }

    const table = content.lootTables["dailyGift"];
    const loot = table ? rollLoot(table, content.items) : null;

    if (!loot) {
      addCoins(10);
      setResult("Got 10 coins!");
    } else if (loot.type === "coins") {
      addCoins(loot.amount);
      setResult(`Got ${loot.amount} coins! 🪙`);
    } else {
      addToInventory(loot.item.id);
      addCoins(5);
      setResult(`Got ${loot.item.name}! 🎁`);
    }
    setClaimed(true);
    setTimeout(() => setResult(null), 3000);
  };

  return (
    <div className="w-full max-w-sm">
      {result && (
        <p className="text-center text-amber-300 text-sm mb-2 animate-pulse">{result}</p>
      )}
      <button
        className={`w-full py-3 rounded-xl font-bold text-sm transition-all ${claimed ? "bg-stone-800 text-stone-500 cursor-not-allowed" : "bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-stone-900"}`}
        onClick={handleClaim}
        disabled={claimed}
      >
        {claimed ? "✓ Daily Gift Claimed" : "🎁 Claim Daily Gift"}
      </button>
    </div>
  );
}
