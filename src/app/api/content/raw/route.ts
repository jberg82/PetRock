import { NextResponse } from "next/server";
import { readFile } from "fs/promises";
import path from "path";

const CONTENT_PATH = path.join(process.cwd(), "content", "content-pack.v1.json");

export async function GET() {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Raw content endpoint is dev-only" }, { status: 403 });
  }

  try {
    const raw = await readFile(CONTENT_PATH, "utf-8");
    return new NextResponse(raw, {
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    return NextResponse.json({ error: "Failed to read raw content", details: String(err) }, { status: 500 });
  }
}
