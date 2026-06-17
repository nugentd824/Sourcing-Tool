import { NextResponse } from "next/server";
import { listProviders } from "@/lib/adapters/registry";

// Introspection endpoint: which providers are registered + current data mode.
export async function GET() {
  return NextResponse.json(listProviders());
}
