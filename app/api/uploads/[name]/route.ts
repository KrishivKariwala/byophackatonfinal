import { getActor } from "@/lib/session";
import { isListingPhoto, readUpload } from "@/lib/uploads";
import { canReadLogPhoto } from "@/lib/p2/distribution";
import { canReadRequestFile } from "@/lib/restaurant-requests";
import { canReadApplicationFile } from "@/lib/applications";

export const dynamic = "force-dynamic";

/** Uploads are private: only the uploader (name is prefixed with their user id) and admins can read them, plus the donating vendor's owner/managers for photos a charity attached to a distribution log. */
export async function GET(_req: Request, ctx: { params: Promise<{ name: string }> }) {
  const { name } = await ctx.params;
  const a = await getActor();
  const listed = await isListingPhoto(name);           // the picture of a listing is shown to customers, so it is not private
  if (!listed && (!a || (a.role !== "admin" && !name.startsWith(`${a.id}-`) && !await canReadLogPhoto(a, name) && !await canReadRequestFile(a, name) && !await canReadApplicationFile(a, name)))) return new Response("Not found", { status: 404 });
  const f = await readUpload(name);
  if (!f) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(f.data), { headers: { "Content-Type": f.type, "Cache-Control": listed ? "public, max-age=86400" : "private, max-age=300", "X-Content-Type-Options": "nosniff" } });
}
