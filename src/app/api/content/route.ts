import { NextResponse } from "next/server";
import { readFile } from "fs/promises";
import path from "path";
import { ContentPackSchema } from "@/lib/contentSchema";
import { isItemAvailableNow } from "@/lib/gameLogic";

const CONTENT_PATH = path.join(process.cwd(), "content", "content-pack.v1.json");

export async function GET() {
  try {
    const raw = await readFile(CONTENT_PATH, "utf-8");
    const json = JSON.parse(raw);

    const result = ContentPackSchema.safeParse(json);
    if (!result.success) {
      return NextResponse.json(
        { error: "Content pack validation failed", details: result.error.flatten() },
        { status: 500 }
      );
    }

    const pack = result.data;
    const now = Date.now();

    // Filter items and backgrounds by availability
    const items = pack.items.filter((item) => isItemAvailableNow(item));
    const backgrounds = pack.backgrounds.filter((bg) => isItemAvailableNow(bg));

    return NextResponse.json(
      {
        meta: pack.meta,
        items,
        backgrounds,
        lootTables: pack.lootTables,
        quests: pack.quests,
        badges: pack.badges,
        version: pack.meta.version,
        contentUpdatedAt: pack.meta.updatedAt,
      },
      {
        headers: {
          "Cache-Control": "public, max-age=300, stale-while-revalidate=60",
        },
      }
    );
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") {
      return NextResponse.json({ error: "Content pack file not found" }, { status: 404 });
    }
    return NextResponse.json({ error: "Failed to load content", details: String(err) }, { status: 500 });
  }
}
