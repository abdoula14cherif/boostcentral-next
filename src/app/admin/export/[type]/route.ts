import { logger } from "@/lib/logger";
import { requireAdmin } from "@/lib/security/admin";
import { audit } from "@/services/admin";
import { buildExport } from "@/services/exports";

export const maxDuration = 60;

export async function GET(_: Request, { params }: { params: Promise<{ type: string }> }) {
  const admin = await requireAdmin();
  const { type } = await params;

  try {
    const file = await buildExport(type);
    if (!file) return new Response("Export inconnu", { status: 404 });

    await audit(admin.id, "export", type);
    return new Response(file.body, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${file.filename}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    logger.error("admin.export_failed", { type, message: error instanceof Error ? error.message : "unknown" });
    return new Response("Export impossible", { status: 500 });
  }
}
