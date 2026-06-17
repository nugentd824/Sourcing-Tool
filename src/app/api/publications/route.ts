import { NextResponse } from "next/server";
import { resolvePublications } from "@/lib/adapters/registry";
import { parseQuery, BadRequestError } from "@/lib/request";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const { commodity, region, query, limit } = parseQuery(searchParams);
    const result = await resolvePublications({ commodity, region, query, limit });
    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof BadRequestError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed to resolve publications." }, { status: 500 });
  }
}
