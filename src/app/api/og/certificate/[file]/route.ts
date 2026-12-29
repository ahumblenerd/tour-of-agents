import { certificatePng, nameFromImageFile } from "@/lib/certificate/og-image";

export const runtime = "nodejs";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ file: string }> },
) {
  const { file } = await params;
  return certificatePng(nameFromImageFile(file));
}
