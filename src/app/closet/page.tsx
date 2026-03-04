"use client";

import { useState } from "react";
import { usePlayerStore } from "@/store/playerStore";
import { useContent } from "@/context/ContentContext";
import RockPreview from "@/components/RockPreview";
import type { OutfitItem, Category } from "@/types/content";
import { RARITY_COLORS, RARITY_LABELS } from "@/lib/gameLogic";

const CATEGORIES: Category[] = ["hat", "glasses", "body", "accessory"];
const CATEGORY_ICONS: Record<Category, string> = {
  hat: "🎩",
  glasses: "👓",
  body: "👘",
  accessory: "💎",
};

export default function ClosetPage() {
  const { content, loading } = useContent();
  const { equipped, equippedBackground, ownedItemIds, equipItem } = usePlayerStore();
  const [activeCategory, setActiveCategory] = useState<Category>("hat");

  const getEquippedItems = () => {
    if (!content) return {};
    const result: Partial<Record<string, OutfitItem>> = {};
    for (const [cat, id] of Object.entries(equipped)) {
      if (id) {
        const item = content.items.find((i) => i.id === id);
        if (item) result[cat] = item;
      }
    }
    return result;
  };

  const getBackground = () => {
    if (!content || !equippedBackground) return null;
    return content.backgrounds.find((b) => b.id === equippedBackground) ?? null;
  };

  const categoryItems = content?.items.filter((i) => i.category === activeCategory) ?? [];

  if (loading) {
    return <LoadingSkeleton />;
  }

  return (
    <div className="flex flex-col gap-4 py-4">
      <h1 className="text-xl font-bold text-amber-400">Closet</h1>

      {/* Rock preview */}
      <div className="flex justify-center">
        <RockPreview equippedItems={getEquippedItems()} background={getBackground()} size="md" />
      </div>

      {/* Category tabs */}
      <div className="flex gap-2 bg-stone-900 rounded-xl p-1">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-colors ${activeCategory === cat ? "bg-amber-500 text-stone-900" : "text-stone-400 hover:text-stone-200"}`}
          >
            {CATEGORY_ICONS[cat]} {cat}
          </button>
        ))}
      </div>

      {/* Unequip button */}
      {equipped[activeCategory] && (
        <button
          className="w-full py-2 bg-stone-800 hover:bg-stone-700 border border-stone-600 rounded-xl text-sm text-stone-300 transition-colors"
          onClick={() => equipItem(activeCategory, null)}
        >
          ✕ Remove {activeCategory}
        </button>
      )}

      {/* Items grid */}
      <div className="grid grid-cols-2 gap-3">
        {categoryItems.map((item) => {
          const owned = ownedItemIds.includes(item.id);
          const equippedHere = equipped[activeCategory] === item.id;
          return (
            <ItemCard
              key={item.id}
              item={item}
              owned={owned}
              equipped={equippedHere}
              onEquip={() => owned && equipItem(activeCategory, equippedHere ? null : item.id)}
            />
          );
        })}
      </div>
    </div>
  );
}

function ItemCard({
  item, owned, equipped, onEquip,
}: {
  item: OutfitItem;
  owned: boolean;
  equipped: boolean;
  onEquip: () => void;
}) {
  const rarityColor = RARITY_COLORS[item.rarity] ?? "#9ca3af";

  return (
    <div
      className={`rounded-xl border p-3 cursor-pointer transition-all ${
        equipped
          ? "border-amber-400 bg-amber-500/10"
          : owned
          ? "border-stone-600 bg-stone-800 hover:border-stone-400"
          : "border-stone-700 bg-stone-900 opacity-60"
      }`}
      onClick={onEquip}
    >
      {/* Item shape preview */}
      <div className="flex justify-center mb-2">
        <svg width="60" height="60" viewBox="0 0 60 60">
          <rect x="5" y="5" width="50" height="50" rx="8" fill={item.asset.color} opacity="0.3" />
          <text x="30" y="38" textAnchor="middle" fontSize="28">
            {shapeEmoji(item.asset.shape)}
          </text>
        </svg>
      </div>

      <p className="text-sm font-semibold text-stone-200 truncate">{item.name}</p>
      <div className="flex items-center justify-between mt-1">
        <span className="text-xs font-medium" style={{ color: rarityColor }}>
          {RARITY_LABELS[item.rarity]}
        </span>
        {item.eventTag && (
          <span className="text-xs bg-purple-500/20 text-purple-300 px-1.5 py-0.5 rounded">
            Event
          </span>
        )}
      </div>

      {!owned && (
        <p className="text-xs text-stone-500 mt-1">
          {item.priceCoins ? `🪙 ${item.priceCoins}` : "Unavailable"}
        </p>
      )}
      {owned && !equipped && (
        <p className="text-xs text-green-500 mt-1">Tap to equip</p>
      )}
      {equipped && (
        <p className="text-xs text-amber-400 mt-1 font-semibold">✓ Equipped</p>
      )}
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

function LoadingSkeleton() {
  return (
    <div className="flex flex-col gap-4 py-4 animate-pulse">
      <div className="h-6 w-32 bg-stone-800 rounded" />
      <div className="h-[200px] w-[200px] bg-stone-800 rounded-2xl mx-auto" />
      <div className="h-10 bg-stone-800 rounded-xl" />
      <div className="grid grid-cols-2 gap-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-28 bg-stone-800 rounded-xl" />
        ))}
      </div>
    </div>
  );
}
