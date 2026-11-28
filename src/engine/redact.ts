// Runs on-device BEFORE any text is allowed to reach the cloud.
const rules: [RegExp, string][] = [
  [/\b[\w.-]{2,}@[a-z]{2,}\b(?!\.)/gi, "[UPI_ID]"],              // UPI ids like name@oksbi
  [/[\w.+-]+@[\w-]+\.[\w.-]+/g, "[EMAIL]"],
  [/\b(?:\+?91[\s-]?)?[6-9]\d{9}\b/g, "[PHONE]"],
  [/\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g, "[ID_NUMBER]"],            // Aadhaar-like
  [/\b(?:\d[ -]?){13,19}\b/g, "[CARD]"],
  [/\b[A-Z]{5}\d{4}[A-Z]\b/g, "[PAN]"],
  [/\b(otp|code|pin)\D{0,12}\d{4,8}\b/gi, "$1 [CODE]"],
  [/(https?:\/\/[^\s/]+)(\/[^\s]*)?/gi, "$1/[PATH]"],             // keep domain, drop path/query
];
export function redact(text: string): string {
  return rules.reduce((t, [re, to]) => t.replace(re, to), text);
}

export async function sha256(text: string): Promise<string> {
  const norm = text.toLowerCase().replace(/\s+/g, " ").trim();
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(norm));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
