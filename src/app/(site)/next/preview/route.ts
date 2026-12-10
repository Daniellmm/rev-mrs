import { draftMode } from "next/headers";
import { redirect } from "next/navigation";
import { getCms } from "@/lib/cms/client";
import { safeRedirectPath } from "@/lib/cms/preview";

/**
 * The dashboard's Preview button opens this in a new tab (spec §3.4). The dashboard is on the
 * same site, so its login cookie comes with the request: a logged-in user is the check, and no
 * shared secret is needed. Only a path on this site is followed, so the route can't be used
 * to send anyone elsewhere.
 */
export async function GET(request: Request) {
  const { user } = await (await getCms()).auth({ headers: request.headers });
  if (!user) return new Response("Log in to the dashboard to preview drafts.", { status: 401 });

  const path = safeRedirectPath(new URL(request.url).searchParams.get("path"), request.url);
  if (!path) return new Response("Preview needs a page on this site.", { status: 400 });

  (await draftMode()).enable();
  redirect(path);
}
