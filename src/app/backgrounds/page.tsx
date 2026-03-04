"use client";

import { usePlayerStore } from "@/store/playerStore";
import { useContent } from "@/context/ContentContext";
import RockPreview from "@/components/RockPreview";
import type { Background } from "@/types/content";
import { RARITY_COLORS, RARITY_LABELS } from "@/lib/gameLogic";

export default function BackgroundsPage() {
  const { content, loading } = useContent();
  const { equipped, equippedBackground, ownedBackgroundIds, equipBackground } = usePlayerStore();

  const getEquippedItems = () => {
    if (!content) return {};
    const result: Record<string, import("@/types/content").OutfitItem> = {};
    for (const [cat, id] of Object.entries(equipped)) {
      if (id) {
        const item = content.items.find((i) => i.id === id);
        if (item) result[cat] = item;
      }
    }
    return result;
  };

  const getCurrentBg = () => {
    if (!content || !equippedBackground) return null;
    return content.backgrounds.find((b) => b.id === equippedBackground) ?? null;
  };

  if (loading) {
    return (
      <div className="flex flex-col gap-4 py-4 animate-pulse">
        <div className="h-6 w-40 bg-stone-800 rounded" />
        <div className="h-[200px] w-[200px] bg-stone-800 rounded-2xl mx-auto" />
        <div className="grid grid-cols-2 gap-3">
          {Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-24 bg-stone-800 rounded-xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 py-4">
      <h1 className="text-xl font-bold text-amber-400">Backgrounds</h1>

      <div className="flex justify-center">
        <RockPreview equippedItems={getEquippedItems()} background={getCurrentBg()} size="md" />
      </div>

      <div className="grid grid-cols-2 gap-3">
        {(content?.backgrounds ?? []).map((bg) => {
          const owned = ownedBackgroundIds.includes(bg.id);
          const active = equippedBackground === bg.id;
          return (
            <BgCard
              key={bg.id}
              bg={bg}
              owned={owned}
              active={active}
              onSelect={() => owned && equipBackground(active ? null : bg.id)}
            />
          );
        })}
      </div>
    </div>
  );
}

function BgCard({
  bg, owned, active, onSelect,
}: {
  bg: Background; owned: boolean; active: boolean; onSelect: () => void;
}) {
  const rarityColor = RARITY_COLORS[bg.rarity] ?? "#9ca3af";
  const previewGradient = bg.asset.colors.length >= 2
    ? `linear-gradient(to bottom, ${bg.asset.colors[0]}, ${bg.asset.colors[bg.asset.colors.length - 1]})`
    : bg.asset.colors[0];

  return (
    <div
      className={`rounded-xl border overflow-hidden cursor-pointer transition-all ${
        active
          ? "border-amber-400 ring-2 ring-amber-400/40"
          : owned
          ? "border-stone-600 hover:border-stone-400"
          : "border-stone-700 opacity-60"
      }`}
      onClick={onSelect}
    >
      {/* Background preview */}
      <div className="h-16 relative" style={{ background: previewGradient }}>
        {bg.asset.stars && (
          <div className="absolute inset-0 flex items-center justify-center text-white text-opacity-80 text-xs">
            ✦ ✧ ✦
          </div>
        )}
        {bg.asset.snow && (
          <div className="absolute inset-0 flex items-center justify-center text-white text-xs">
            ❄ ❄ ❄
          </div>
        )}
        {active && (
          <div className="absolute top-1 right-1 bg-amber-400 text-stone-900 text-xs font-bold px-1.5 py-0.5 rounded">
            ON
          </div>
        )}
      </div>

      <div className="p-2 bg-stone-800">
        <p className="text-sm font-semibold text-stone-200 truncate">{bg.name}</p>
        <div className="flex items-center justify-between mt-0.5">
          <span className="text-xs font-medium" style={{ color: rarityColor }}>
            {RARITY_LABELS[bg.rarity]}
          </span>
          {bg.eventTag && (
            <span className="text-xs bg-purple-500/20 text-purple-300 px-1 rounded">Event</span>
          )}
        </div>
        {!owned && (
          <p className="text-xs text-stone-500 mt-1">
            {bg.priceCoins ? `🪙 ${bg.priceCoins}` : "Unavailable"}
          </p>
        )}
        {owned && !active && <p className="text-xs text-green-500 mt-1">Tap to use</p>}
      </div>
    </div>
  );
}
