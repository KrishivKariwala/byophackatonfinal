import { NextResponse } from "next/server";
import { RuleError } from "@/lib/rules";
import { localizeError } from "@/lib/api";
import { distributionCsv, distributionHistory } from "@/lib/p2/distribution";
import { getActor } from "@/lib/session";

export const dynamic = "force-dynamic";

/** GET /api/ngo/distribution/export?from=YYYY-MM-DD&to=YYYY-MM-DD: the charity's own distribution log as a spreadsheet (CSV). */
export async function GET(req: Request) {
  try {
    const u = new URL(req.url).searchParams;
    const { rows } = await distributionHistory(await getActor(), { from: u.get("from") || undefined, to: u.get("to") || undefined });
    return new NextResponse("﻿" + distributionCsv(rows), { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="distribution-log-${u.get("from") || "start"}-to-${u.get("to") || "today"}.csv"`, "Cache-Control": "no-store" } });
  } catch (e) {
    if (e instanceof RuleError) return NextResponse.json({ ok: false, code: e.code, error: await localizeError(e) }, { status: e.status });
    console.error(e);
    return NextResponse.json({ ok: false, error: await localizeError(new RuleError("export_failed", "Could not create the file.")) }, { status: 500 });
  }
}
