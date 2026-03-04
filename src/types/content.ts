export type Rarity = "common" | "uncommon" | "rare" | "epic" | "legendary";
export type Category = "hat" | "glasses" | "body" | "accessory";

export interface ItemAsset {
  shape: string;
  color: string;
  accentColor?: string;
}

export interface BackgroundAsset {
  type: string;
  colors: string[];
  direction?: string;
  stars?: boolean;
  snow?: boolean;
  moon?: boolean;
  nebula?: boolean;
  aurora?: boolean;
}

export interface OutfitItem {
  id: string;
  name: string;
  category: Category;
  rarity: Rarity;
  eventTag: string | null;
  isLimited: boolean;
  availableFrom: string | null;
  availableTo: string | null;
  priceCoins: number | null;
  priceUSD: number | null;
  asset: ItemAsset;
  isActive: boolean;
}

export interface Background {
  id: string;
  name: string;
  rarity: Rarity;
  eventTag: string | null;
  isLimited: boolean;
  availableFrom: string | null;
  availableTo: string | null;
  priceCoins: number | null;
  asset: BackgroundAsset;
  isActive: boolean;
}

export interface LootEntry {
  type: "coins" | "item_rarity";
  amount?: number;
  rarity?: Rarity;
  weight: number;
}

export interface LootTable {
  entries: LootEntry[];
}

export interface QuestDefinition {
  id: string;
  name: string;
  description: string;
  type: string;
  action?: string;
  target: number;
  rewards: { coins: number; xp: number };
  resetType: "daily" | "weekly";
}

export interface BadgeDefinition {
  id: string;
  name: string;
  description: string;
  triggerType: "action" | "level" | "inventory";
  action?: string;
  threshold: number;
  rewards: { coins: number; xp: number };
}

export interface ContentMeta {
  version: string;
  updatedAt: string;
  activeEventTag: string | null;
}

export interface ContentPack {
  meta: ContentMeta;
  items: OutfitItem[];
  backgrounds: Background[];
  lootTables: Record<string, LootTable>;
  quests: { daily: QuestDefinition[]; weekly: QuestDefinition[] };
  badges: BadgeDefinition[];
}

export interface FilteredContentPack extends ContentPack {
  contentUpdatedAt: string;
  version: string;
}
