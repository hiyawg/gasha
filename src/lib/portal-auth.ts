// Shared demo password for the insurer portal, kept as a hashed cookie.
// Uses Web Crypto so the same code runs in middleware and server actions.

export const PORTAL_COOKIE = "gasha_portal";

export async function portalToken(password: string) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`gasha-portal:${password}`));
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");
}
