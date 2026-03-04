"use client";

import { useState } from "react";
import { usePlayerStore } from "@/store/playerStore";
import { useContent } from "@/context/ContentContext";
import type { OutfitItem, Background } from "@/types/content";
import { RARITY_COLORS, RARITY_LABELS } from "@/lib/gameLogic";

type ShopTab = "items" | "backgrounds";

export default function ShopPage() {
  const { content, loading } = useContent();
  const { coins, ownedItemIds, ownedBackgroundIds, buyItem, buyBackground } = usePlayerStore();
  const [tab, setTab] = useState<ShopTab>("items");
  const [feedback, setFeedback] = useState<{ msg: string; ok: boolean } | null>(null);

  const showFeedback = (msg: string, ok: boolean) => {
    setFeedback({ msg, ok });
    setTimeout(() => setFeedback(null), 2500);
  };

  const handleBuyItem = (item: OutfitItem) => {
    if (!item.priceCoins) return;
    if (ownedItemIds.includes(item.id)) {
      showFeedback("Already owned!", false);
      return;
    }
    const ok = buyItem(item.id, item.priceCoins);
    if (ok) {
      showFeedback(`Bought ${item.name}! 🎉`, true);
    } else {
      showFeedback("Not enough coins!", false);
    }
  };

  const handleBuyBg = (bg: Background) => {
    if (!bg.priceCoins) return;
    if (ownedBackgroundIds.includes(bg.id)) {
      showFeedback("Already owned!", false);
      return;
    }
    const ok = buyBackground(bg.id, bg.priceCoins);
    if (ok) {
      showFeedback(`Bought ${bg.name}! 🎉`, true);
    } else {
      showFeedback("Not enough coins!", false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col gap-4 py-4 animate-pulse">
        <div className="h-6 w-24 bg-stone-800 rounded" />
        <div className="grid grid-cols-2 gap-3">
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-36 bg-stone-800 rounded-xl" />)}
        </div>
      </div>
    );
  }

  const shopItems = (content?.items ?? []).filter((i) => i.priceCoins !== null);
  const shopBgs = (content?.backgrounds ?? []).filter((b) => b.priceCoins !== null);

  return (
    <div className="flex flex-col gap-4 py-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-amber-400">Shop</h1>
        <span className="text-amber-300 font-semibold bg-stone-800 px-3 py-1 rounded-full text-sm border border-amber-700">
          🪙 {coins}
        </span>
      </div>

      {feedback && (
        <div className={`rounded-xl px-4 py-2 text-sm text-center ${feedback.ok ? "bg-green-500/20 border border-green-500 text-green-300" : "bg-red-500/20 border border-red-500 text-red-300"}`}>
          {feedback.msg}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 bg-stone-900 rounded-xl p-1">
        {(["items", "backgrounds"] as ShopTab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-colors ${tab === t ? "bg-amber-500 text-stone-900" : "text-stone-400 hover:text-stone-200"}`}
          >
            {t === "items" ? "👗 Outfits" : "🖼️ Backgrounds"}
          </button>
        ))}
      </div>

      {tab === "items" && (
        <div className="grid grid-cols-2 gap-3">
          {shopItems.map((item) => {
            const owned = ownedItemIds.includes(item.id);
            const canAfford = coins >= (item.priceCoins ?? 0);
            return (
              <ShopItemCard
                key={item.id}
                name={item.name}
                rarity={item.rarity}
                priceCoins={item.priceCoins}
                priceUSD={item.priceUSD}
                eventTag={item.eventTag}
                isLimited={item.isLimited}
                owned={owned}
                canAfford={canAfford}
                previewColor={item.asset.color}
                previewEmoji={shapeEmoji(item.asset.shape)}
                onBuyCoins={() => handleBuyItem(item)}
              />
            );
          })}
        </div>
      )}

      {tab === "backgrounds" && (
        <div className="grid grid-cols-2 gap-3">
          {shopBgs.map((bg) => {
            const owned = ownedBackgroundIds.includes(bg.id);
            const canAfford = coins >= (bg.priceCoins ?? 0);
            const previewGradient = bg.asset.colors.length >= 2
              ? `linear-gradient(to bottom, ${bg.asset.colors[0]}, ${bg.asset.colors[bg.asset.colors.length - 1]})`
              : bg.asset.colors[0];
            return (
              <ShopBgCard
                key={bg.id}
                bg={bg}
                owned={owned}
                canAfford={canAfford}
                previewGradient={previewGradient}
                onBuyCoins={() => handleBuyBg(bg)}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

function ShopItemCard({
  name, rarity, priceCoins, priceUSD, eventTag, isLimited, owned, canAfford,
  previewColor, previewEmoji, onBuyCoins,
}: {
  name: string; rarity: string; priceCoins: number | null; priceUSD: number | null;
  eventTag: string | null; isLimited: boolean; owned: boolean; canAfford: boolean;
  previewColor: string; previewEmoji: string; onBuyCoins: () => void;
}) {
  const rarityColor = RARITY_COLORS[rarity] ?? "#9ca3af";

  return (
    <div className={`rounded-xl border p-3 flex flex-col gap-2 ${owned ? "border-green-600/50 bg-stone-800" : "border-stone-700 bg-stone-800"}`}>
      {/* Preview */}
      <div className="flex justify-center">
        <svg width="56" height="56" viewBox="0 0 56 56">
          <rect x="4" y="4" width="48" height="48" rx="8" fill={previewColor} opacity="0.25" />
          <text x="28" y="36" textAnchor="middle" fontSize="26">{previewEmoji}</text>
        </svg>
      </div>

      <p className="text-sm font-semibold text-stone-200 truncate">{name}</p>
      <div className="flex items-center gap-1 flex-wrap">
        <span className="text-xs font-medium" style={{ color: rarityColor }}>{RARITY_LABELS[rarity]}</span>
        {isLimited && <span className="text-xs bg-red-500/20 text-red-300 px-1 rounded">Limited</span>}
        {eventTag && <span className="text-xs bg-purple-500/20 text-purple-300 px-1 rounded">Event</span>}
      </div>

      {owned ? (
        <span className="text-xs text-green-500 font-medium">✓ Owned</span>
      ) : (
        <div className="flex flex-col gap-1">
          {priceCoins !== null && (
            <button
              className={`py-1.5 rounded-lg text-xs font-bold transition-colors ${canAfford ? "bg-amber-500 hover:bg-amber-400 text-stone-900" : "bg-stone-700 text-stone-500 cursor-not-allowed"}`}
              onClick={onBuyCoins}
              disabled={!canAfford}
            >
              🪙 {priceCoins} coins
            </button>
          )}
          {priceUSD !== null && (
            <button className="py-1.5 rounded-lg text-xs font-medium bg-stone-700 text-stone-500 cursor-not-allowed">
              💳 Coming Soon
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function ShopBgCard({
  bg, owned, canAfford, previewGradient, onBuyCoins,
}: {
  bg: Background; owned: boolean; canAfford: boolean; previewGradient: string; onBuyCoins: () => void;
}) {
  const rarityColor = RARITY_COLORS[bg.rarity] ?? "#9ca3af";

  return (
    <div className={`rounded-xl border overflow-hidden flex flex-col ${owned ? "border-green-600/50" : "border-stone-700"}`}>
      <div className="h-16" style={{ background: previewGradient }} />
      <div className="p-2 bg-stone-800 flex flex-col gap-1 flex-1">
        <p className="text-sm font-semibold text-stone-200 truncate">{bg.name}</p>
        <div className="flex items-center gap-1">
          <span className="text-xs font-medium" style={{ color: rarityColor }}>{RARITY_LABELS[bg.rarity]}</span>
          {bg.isLimited && <span className="text-xs bg-red-500/20 text-red-300 px-1 rounded">Limited</span>}
        </div>
        {owned ? (
          <span className="text-xs text-green-500 font-medium">✓ Owned</span>
        ) : (
          bg.priceCoins !== null && (
            <button
              className={`py-1.5 rounded-lg text-xs font-bold mt-auto transition-colors ${canAfford ? "bg-amber-500 hover:bg-amber-400 text-stone-900" : "bg-stone-700 text-stone-500 cursor-not-allowed"}`}
              onClick={onBuyCoins}
              disabled={!canAfford}
            >
              🪙 {bg.priceCoins}
            </button>
          )
        )}
      </div>
    </div>
  );
}

function shapeEmoji(shape: string): string {
  const map: Record<string, string> = {
    tophat: "🎩", beanie: "🧢", crown: "👑", witchhat: "🧙", santahat: "🎅", partyhat: "🎉",
    roundglasses: "👓", shades: "🕶️", monocle: "🧐", heartglasses: "💕", spookyglasses: "👻", xmasglasses: "🎄",
    cape: "🦸", tuxedo: "🤵", sweater: "🧶", ghostsheet: "👻", elfoutfit: "🧝", rainbowjacket: "🌈",
    bowtie: "🎀", scarf: "🧣", medal: "🥇", pumpkin: "🎃", snowflake: "❄️", star: "⭐",
  };
  return map[shape] ?? "✨";
}
