import type { NextRequest } from "next/server";
import { certificatePng, normalizeName } from "@/lib/certificate/og-image";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  return certificatePng(normalizeName(req.nextUrl.searchParams.get("name")));
}
