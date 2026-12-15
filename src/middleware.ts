import { NextResponse, type NextRequest } from "next/server";
import { PORTAL_COOKIE, portalToken } from "@/lib/portal-auth";

// Demo protection for the insurer portal until insurers get real staff accounts.
// Set PORTAL_PASSWORD to turn it on. Unlike HTTP Basic auth, a redirect to a sign-in
// page can't trigger a browser dialog from a background link prefetch.
export async function middleware(req: NextRequest) {
  const password = process.env.PORTAL_PASSWORD;
  if (!password) return NextResponse.next();
  if (req.cookies.get(PORTAL_COOKIE)?.value === (await portalToken(password))) return NextResponse.next();

  const url = req.nextUrl.clone();
  url.pathname = "/portal-login";
  url.search = `?next=${encodeURIComponent(req.nextUrl.pathname)}`;
  return NextResponse.redirect(url);
}

export const config = { matcher: ["/insurer", "/insurer/:path*"] };
