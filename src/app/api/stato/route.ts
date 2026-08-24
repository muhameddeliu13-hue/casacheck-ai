import { NextResponse } from "next/server";
import { getAIProvider } from "@/lib/get-ai-provider";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const provider = getAIProvider();
  return NextResponse.json({ aiConfigured: provider.isConfigured() });
}
