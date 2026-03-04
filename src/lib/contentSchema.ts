import { z } from "zod";

const RaritySchema = z.enum(["common", "uncommon", "rare", "epic", "legendary"]);
const CategorySchema = z.enum(["hat", "glasses", "body", "accessory"]);

const ItemAssetSchema = z.object({
  shape: z.string(),
  color: z.string(),
  accentColor: z.string().optional(),
});

const BackgroundAssetSchema = z.object({
  type: z.string(),
  colors: z.array(z.string()),
  direction: z.string().optional(),
  stars: z.boolean().optional(),
  snow: z.boolean().optional(),
  moon: z.boolean().optional(),
  nebula: z.boolean().optional(),
  aurora: z.boolean().optional(),
});

const OutfitItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  category: CategorySchema,
  rarity: RaritySchema,
  eventTag: z.string().nullable(),
  isLimited: z.boolean(),
  availableFrom: z.string().nullable(),
  availableTo: z.string().nullable(),
  priceCoins: z.number().nullable(),
  priceUSD: z.number().nullable(),
  asset: ItemAssetSchema,
  isActive: z.boolean(),
});

const BackgroundSchema = z.object({
  id: z.string(),
  name: z.string(),
  rarity: RaritySchema,
  eventTag: z.string().nullable(),
  isLimited: z.boolean(),
  availableFrom: z.string().nullable(),
  availableTo: z.string().nullable(),
  priceCoins: z.number().nullable(),
  asset: BackgroundAssetSchema,
  isActive: z.boolean(),
});

const LootEntrySchema = z.object({
  type: z.enum(["coins", "item_rarity"]),
  amount: z.number().optional(),
  rarity: RaritySchema.optional(),
  weight: z.number(),
});

const LootTableSchema = z.object({
  entries: z.array(LootEntrySchema),
});

const QuestDefinitionSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  type: z.string(),
  action: z.string().optional(),
  target: z.number(),
  rewards: z.object({ coins: z.number(), xp: z.number() }),
  resetType: z.enum(["daily", "weekly"]),
});

const BadgeDefinitionSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  triggerType: z.enum(["action", "level", "inventory"]),
  action: z.string().optional(),
  threshold: z.number(),
  rewards: z.object({ coins: z.number(), xp: z.number() }),
});

export const ContentPackSchema = z.object({
  meta: z.object({
    version: z.string(),
    updatedAt: z.string(),
    activeEventTag: z.string().nullable(),
  }),
  items: z.array(OutfitItemSchema),
  backgrounds: z.array(BackgroundSchema),
  lootTables: z.record(LootTableSchema),
  quests: z.object({
    daily: z.array(QuestDefinitionSchema),
    weekly: z.array(QuestDefinitionSchema),
  }),
  badges: z.array(BadgeDefinitionSchema),
});

export type ValidatedContentPack = z.infer<typeof ContentPackSchema>;
