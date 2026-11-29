import { GmailApiError } from "../engine/gmail";
import type { Strings } from "../i18n";

export function formatError(e: unknown, t: Strings, fallback: string): string {
  if (e instanceof GmailApiError) {
    if (e.code === "UNAUTHORIZED") return t.errTokenExpired;
    if (e.code === "FORBIDDEN") return t.errGmailPermission;
    if (e.code === "RATE_LIMIT") return t.errRateLimit;
  }
  const msg = e instanceof Error ? e.message : String(e ?? "");
  if (!msg) return fallback;
  if (msg.includes("popup-blocked")) return t.errPopupBlocked;
  if (msg.includes("popup-closed-by-user")) return t.errPopupClosed;
  if (msg.includes("unauthorized-domain")) return t.errUnauthorizedDomain;
  if (msg.includes("insufficient") || msg.includes("403")) return t.errGmailPermission;
  if (msg.includes("appCheck") || msg.includes("AppCheck")) return t.errAppCheck;
  if (msg.includes("API key") || msg.includes("projectId") || msg.includes("not configured")) return t.errFirebaseConfig;
  return msg;
}
