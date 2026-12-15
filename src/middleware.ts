import { NextResponse, type NextRequest } from "next/server";

// Demo protection for the insurer portal until insurers get real staff accounts.
// Set PORTAL_PASSWORD to turn it on; the username can be anything.
export function middleware(req: NextRequest) {
  const password = process.env.PORTAL_PASSWORD;
  if (!password) return NextResponse.next();

  const header = req.headers.get("authorization") ?? "";
  const [scheme, encoded] = header.split(" ");
  if (scheme === "Basic" && encoded) {
    const given = atob(encoded).split(":").slice(1).join(":");
    if (given === password) return NextResponse.next();
  }
  return new NextResponse("Insurer portal: sign in required.", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="Gasha insurer portal", charset="UTF-8"' },
  });
}

export const config = { matcher: ["/insurer", "/insurer/:path*"] };
