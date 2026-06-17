import { NextResponse } from "next/server";
import { resolveYieldEstimate } from "@/lib/adapters/registry";
import { parseQuery, BadRequestError } from "@/lib/request";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const { commodity, region } = parseQuery(searchParams);
    const result = await resolveYieldEstimate({ commodity, region });
    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof BadRequestError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed to resolve yield estimate." }, { status: 500 });
  }
}
