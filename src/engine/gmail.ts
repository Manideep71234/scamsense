import { GoogleAuthProvider, linkWithPopup, signInWithPopup, signOut } from "firebase/auth";
import { auth } from "../firebase";

export interface MailMeta {
  id: string; from: string; subject: string; snippet: string; date: string;
  replyTo: string; authResults: string; spf: string;
}

export type GmailErrorCode = "UNAUTHORIZED" | "FORBIDDEN" | "RATE_LIMIT" | "API_ERROR";

export class GmailApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: GmailErrorCode,
    message: string
  ) {
    super(message);
    this.name = "GmailApiError";
  }
}

/** Read-only scope. We request metadata + snippet only; bodies are never fetched or stored. */
export async function signInWithGmail(): Promise<string> {
  if (!auth) throw new Error("Firebase Auth is not configured.");
  const provider = new GoogleAuthProvider();
  provider.addScope("https://www.googleapis.com/auth/gmail.readonly");

  let result;
  if (auth.currentUser?.isAnonymous) {
    try {
      result = await linkWithPopup(auth.currentUser, provider);
    } catch (e: unknown) {
      const code = (e as { code?: string })?.code ?? "";
      if (code === "auth/credential-already-in-use" || code === "auth/email-already-in-use") {
        await signOut(auth);
        result = await signInWithPopup(auth, provider);
      } else {
        throw e;
      }
    }
  } else {
    result = await signInWithPopup(auth, provider);
  }

  const token = GoogleAuthProvider.credentialFromResult(result)?.accessToken;
  if (!token) throw new Error("Google did not return an access token.");
  return token;
}

export async function disconnectGmail(): Promise<void> {
  if (auth?.currentUser) {
    await signOut(auth);
  }
}

const api = "https://gmail.googleapis.com/gmail/v1/users/me/messages";
const CONCURRENCY = 8;

async function fetchGmailJson<T>(url: string, headers: HeadersInit): Promise<T> {
  const res = await fetch(url, { headers });
  if (!res.ok) {
    if (res.status === 401) {
      throw new GmailApiError(401, "UNAUTHORIZED", "Gmail session expired. Please sign in again.");
    }
    if (res.status === 403) {
      throw new GmailApiError(403, "FORBIDDEN", "Gmail permission not granted or account is not an OAuth test user.");
    }
    if (res.status === 429) {
      throw new GmailApiError(429, "RATE_LIMIT", "Gmail API rate limit reached. Please try again in a minute.");
    }
    throw new GmailApiError(res.status, "API_ERROR", `Gmail API request failed (${res.status}).`);
  }
  return res.json() as Promise<T>;
}

export async function fetchRecent(token: string, max = 40): Promise<MailMeta[]> {
  const headers = { Authorization: `Bearer ${token}` };
  const list = await fetchGmailJson<{ messages?: Array<{ id: string }> }>(
    `${api}?maxResults=${max}&q=newer_than:30d`,
    headers
  );

  const ids = (list.messages ?? []).map((m) => m.id);
  if (ids.length === 0) return [];

  const keys = ["From", "Subject", "Date", "Reply-To", "Authentication-Results", "Received-SPF"];
  const qs = keys.map((k) => `metadataHeaders=${k}`).join("&");

  const msgs: any[] = [];
  for (let i = 0; i < ids.length; i += CONCURRENCY) {
    const batch = ids.slice(i, i + CONCURRENCY);
    const results = await Promise.all(
      batch.map((id) => fetchGmailJson<any>(`${api}/${id}?format=metadata&${qs}`, headers))
    );
    msgs.push(...results);
  }

  return msgs.map((m) => {
    const h = (n: string) =>
      m.payload?.headers?.find((x: { name: string; value: string }) => x.name.toLowerCase() === n.toLowerCase())?.value ?? "";
    return {
      id: m.id,
      from: h("From"),
      subject: h("Subject"),
      date: h("Date"),
      snippet: m.snippet ?? "",
      replyTo: h("Reply-To"),
      authResults: h("Authentication-Results"),
      spf: h("Received-SPF"),
    };
  });
}
