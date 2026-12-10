import { draftMode } from "next/headers";
import { safeRedirectPath } from "@/lib/cms/preview";

/**
 * The preview banner's Exit button posts here (spec §3.4), and the editor lands back on the
 * page they were reading. A 303 turns the POST into a GET of that page: Next's redirect()
 * answers 307, which would repeat the POST.
 */
export async function POST(request: Request) {
  (await draftMode()).disable();
  const back = safeRedirectPath(request.headers.get("referer"), request.url) ?? "/";
  return new Response(null, { status: 303, headers: { Location: back } });
}
