import type { MailMeta } from "./gmail";
import { classifyOnDeviceOnly, type Result, type Verdict } from "./hybrid";
import { redact } from "./redact";

export interface Flag {
  id: string;
  subject: string;
  from: string;
  points: number;
  signals: string[];
  aiReason?: string;
  aiVerdict?: Verdict;
}
export interface RiskReport {
  score: number;
  scanned: number;
  flags: Flag[];
  accountSignals: string[];
  actions: string[];
  nanoUsed?: boolean;
}

const domain = (s: string) => s.match(/@([\w.-]+)/)?.[1]?.toLowerCase() ?? "";
const brands = ["google", "paytm", "phonepe", "sbi", "hdfc", "icici", "axis", "amazon", "flipkart", "microsoft", "apple", "netflix", "irctc", "uidai", "incometax"];
const urgency = /(urgent|immediately|within 24|suspend|blocked|verify now|kyc|final notice|act now|account will be)/i;
const securityMail = /(new sign-?in|security alert|password (was )?(changed|reset)|verification code|recovery (email|phone))/i;

/** Rule-based signals for a single email. The on-device model can add a second opinion on flagged items. */
export function scoreMail(m: MailMeta): Flag {
  const signals: string[] = [];
  let points = 0;
  const auth = `${m.authResults} ${m.spf}`.toLowerCase();
  if (/(spf|dkim|dmarc)=(fail|softfail)/.test(auth)) { points += 35; signals.push("Failed sender authentication (SPF/DKIM/DMARC)"); }
  const fd = domain(m.from), rd = domain(m.replyTo);
  if (rd && fd && rd !== fd) { points += 20; signals.push("Reply-To domain differs from sender"); }
  const display = m.from.split("<")[0].toLowerCase();
  const brand = brands.find((b) => display.includes(b));
  if (brand && fd && !fd.includes(brand)) { points += 30; signals.push(`Claims to be ${brand} but sent from ${fd}`); }
  if (urgency.test(`${m.subject} ${m.snippet}`)) { points += 15; signals.push("Urgent or threatening language"); }
  if (/bit\.ly|tinyurl|t\.co\/|cutt\.ly|shorturl/i.test(m.snippet)) { points += 10; signals.push("Shortened link in message"); }
  return { id: m.id, subject: m.subject, from: m.from, points: Math.min(100, points), signals };
}

function computeOverallScore(flags: Flag[], accountSignals: string[], failedAuthCount: number): number {
  const base = flags.length ? Math.max(...flags.map((f) => f.points)) * 0.6 : 0;
  return Math.min(100, Math.round(base + failedAuthCount * 4 + accountSignals.length * 12 + flags.length * 3));
}

export function buildReport(mails: MailMeta[]): RiskReport {
  const scored = mails.map(scoreMail);
  const flags = scored.filter((f) => f.points >= 30).sort((a, b) => b.points - a.points).slice(0, 8);
  const accountSignals: string[] = [];
  const sec = mails.filter((m) => securityMail.test(`${m.subject} ${m.snippet}`));
  if (sec.length >= 3) accountSignals.push(`${sec.length} security or sign-in emails in 30 days. Check they were you.`);
  const otp = mails.filter((m) => /(otp|verification code|one-time)/i.test(m.subject));
  if (otp.length >= 5) accountSignals.push(`${otp.length} OTP emails in 30 days. Possible credential-stuffing or reset attempts.`);
  const failed = scored.filter((f) => f.signals.some((s) => s.startsWith("Failed"))).length;
  const score = computeOverallScore(flags, accountSignals, failed);
  const actions = [
    ...(flags.length ? ["Do not click links in flagged emails. Report them as phishing in Gmail."] : []),
    ...(accountSignals.length ? ["Review recent activity at myaccount.google.com/notifications and enable 2-Step Verification."] : []),
    ...(score >= 40 ? ["Change your password and revoke unknown apps at myaccount.google.com/permissions."] : []),
  ];
  return { score, scanned: mails.length, flags, accountSignals, actions, nanoUsed: false };
}

/**
 * Runs on-device Gemini Nano on flagged emails' redacted subject + snippet
 * to add a second-opinion reason line and refine the risk score.
 * Never sends email data to the cloud.
 */
export async function enrichWithOnDeviceOpinion(
  report: RiskReport,
  mails: MailMeta[],
  checkOnDevice: (redactedText: string) => Promise<Result | null> = classifyOnDeviceOnly
): Promise<RiskReport> {
  if (report.flags.length === 0) return report;
  const byId = new Map(mails.map((m) => [m.id, m]));
  let nanoUsed = false;
  const updatedFlags: Flag[] = [];

  for (const flag of report.flags) {
    const mail = byId.get(flag.id);
    if (!mail) {
      updatedFlags.push(flag);
      continue;
    }
    const redactedSnippet = redact(`Subject: ${mail.subject}\nSnippet: ${mail.snippet}`);
    const ai = await checkOnDevice(redactedSnippet);
    if (!ai) {
      updatedFlags.push(flag);
      continue;
    }
    nanoUsed = true;
    const delta =
      ai.verdict === "scam" ? Math.round(ai.confidence * 20)
        : ai.verdict === "suspicious" ? Math.round(ai.confidence * 10)
          : ai.confidence >= 0.7 ? -10 : 0;
    const points = Math.min(100, Math.max(0, flag.points + delta));
    const reasonText = ai.reasons[0]
      ? `On-device Nano (${ai.verdict}, ${Math.round(ai.confidence * 100)}%): ${ai.reasons[0]}`
      : `On-device Nano: ${ai.verdict} (${Math.round(ai.confidence * 100)}%)`;
    updatedFlags.push({ ...flag, points, aiVerdict: ai.verdict, aiReason: reasonText });
  }

  if (!nanoUsed) return report;
  updatedFlags.sort((a, b) => b.points - a.points);
  const failed = updatedFlags.filter((f) => f.signals.some((s) => s.startsWith("Failed"))).length;
  const score = computeOverallScore(updatedFlags, report.accountSignals, failed);
  return { ...report, flags: updatedFlags, score, nanoUsed: true };
}
