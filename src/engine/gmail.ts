import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { auth } from "../firebase";

export interface MailMeta {
  id: string; from: string; subject: string; snippet: string; date: string;
  replyTo: string; authResults: string; spf: string;
}

/** Read-only scope. We request metadata + snippet only; bodies are never fetched or stored. */
export async function signInWithGmail(): Promise<string> {
  const provider = new GoogleAuthProvider();
  provider.addScope("https://www.googleapis.com/auth/gmail.readonly");
  const result = await signInWithPopup(auth, provider);
  const token = GoogleAuthProvider.credentialFromResult(result)?.accessToken;
  if (!token) throw new Error("Google did not return an access token.");
  return token;
}

const api = "https://gmail.googleapis.com/gmail/v1/users/me/messages";

export async function fetchRecent(token: string, max = 40): Promise<MailMeta[]> {
  const headers = { Authorization: `Bearer ${token}` };
  const list = await fetch(`${api}?maxResults=${max}&q=newer_than:30d`, { headers }).then((r) => r.json());
  const ids: string[] = (list.messages ?? []).map((m: any) => m.id);
  const keys = ["From", "Subject", "Date", "Reply-To", "Authentication-Results", "Received-SPF"];
  const qs = keys.map((k) => `metadataHeaders=${k}`).join("&");
  const msgs = await Promise.all(
    ids.map((id) => fetch(`${api}/${id}?format=metadata&${qs}`, { headers }).then((r) => r.json()))
  );
  return msgs.map((m: any) => {
    const h = (n: string) => m.payload?.headers?.find((x: any) => x.name.toLowerCase() === n.toLowerCase())?.value ?? "";
    return {
      id: m.id, from: h("From"), subject: h("Subject"), date: h("Date"), snippet: m.snippet ?? "",
      replyTo: h("Reply-To"), authResults: h("Authentication-Results"), spf: h("Received-SPF"),
    };
  });
}
