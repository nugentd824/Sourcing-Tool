import { NextResponse } from "next/server";
import { resolvePriceSeries } from "@/lib/adapters/registry";
import { parseQuery, BadRequestError } from "@/lib/request";

// Server-side proxy: holds any source keys, selects a provider, caches, and
// degrades gracefully. The browser only ever talks to this route.
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const { commodity, region } = parseQuery(searchParams);
    const result = await resolvePriceSeries({ commodity, region });
    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof BadRequestError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed to resolve price series." }, { status: 500 });
  }
}
