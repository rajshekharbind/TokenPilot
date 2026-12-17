import { NextRequest, NextResponse } from "next/server";
import { getPublicReportByPublicId } from "@/lib/db/reports";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ publicId: string }> }
) {
  const { publicId } = await context.params;
  const record = await getPublicReportByPublicId(publicId);
  if (!record) {
    return NextResponse.json({ error: "Report not found." }, { status: 404 });
  }
  return NextResponse.json(record);
}
