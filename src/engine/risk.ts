import type { MailMeta } from "./gmail";
import { classifyOnDeviceOnly, type Result, type Verdict } from "./hybrid";
import { redact } from "./redact";
import { STRINGS, type Lang } from "../i18n";

export interface Flag {
  id: string;
  subject: string;
  from: string;
  points: number;
  signals: string[];
  hasFailedAuth?: boolean;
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
export function scoreMail(m: MailMeta, lang: Lang = "en"): Flag {
  const t = STRINGS[lang];
  const signals: string[] = [];
  let points = 0;
  let hasFailedAuth = false;
  const auth = `${m.authResults} ${m.spf}`.toLowerCase();
  if (/(spf|dkim|dmarc)=(fail|softfail)/.test(auth)) {
    points += 35;
    hasFailedAuth = true;
    signals.push(t.riskAuthFail);
  }
  const fd = domain(m.from), rd = domain(m.replyTo);
  if (rd && fd && rd !== fd) { points += 20; signals.push(t.riskReplyToMismatch); }
  const display = m.from.split("<")[0].toLowerCase();
  const brand = brands.find((b) => display.includes(b));
  const labels = fd.split(".");
  const isOfficialBrandDomain = brand
    ? labels.some((l) => l === brand || l === `${brand}bank` || l === `online${brand}`)
    : false;
  if (brand && fd && !isOfficialBrandDomain) { points += 30; signals.push(t.riskBrandSpoof(brand, fd)); }
  if (urgency.test(`${m.subject} ${m.snippet}`)) { points += 15; signals.push(t.riskUrgency); }
  if (/bit\.ly|tinyurl|t\.co\/|cutt\.ly|shorturl/i.test(m.snippet)) { points += 10; signals.push(t.riskShortLink); }
  return { id: m.id, subject: m.subject, from: m.from, points: Math.min(100, points), signals, hasFailedAuth };
}

function computeOverallScore(flags: Flag[], accountSignals: string[], failedAuthCount: number): number {
  const base = flags.length ? Math.max(...flags.map((f) => f.points)) * 0.6 : 0;
  return Math.min(100, Math.round(base + failedAuthCount * 4 + accountSignals.length * 12 + flags.length * 3));
}

export function buildReport(mails: MailMeta[], lang: Lang = "en"): RiskReport {
  const t = STRINGS[lang];
  const scored = mails.map((m) => scoreMail(m, lang));
  const flags = scored.filter((f) => f.points >= 30).sort((a, b) => b.points - a.points).slice(0, 8);
  const accountSignals: string[] = [];
  const sec = mails.filter((m) => securityMail.test(`${m.subject} ${m.snippet}`));
  if (sec.length >= 3) accountSignals.push(t.riskSecurityBurst(sec.length));
  const otp = mails.filter((m) => /(otp|verification code|one-time)/i.test(m.subject));
  if (otp.length >= 5) accountSignals.push(t.riskOtpBurst(otp.length));
  const failed = scored.filter((f) => f.hasFailedAuth).length;
  const score = computeOverallScore(flags, accountSignals, failed);
  const actions = [
    ...(flags.length ? [t.actionPhishing] : []),
    ...(accountSignals.length ? [t.action2FA] : []),
    ...(score >= 40 ? [t.actionPassword] : []),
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
  lang: Lang = "en",
  checkOnDevice: (redactedText: string, lang: Lang) => Promise<Result | null> = classifyOnDeviceOnly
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
    const ai = await checkOnDevice(redactedSnippet, lang);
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
  const failed = updatedFlags.filter((f) => f.hasFailedAuth).length;
  const score = computeOverallScore(updatedFlags, report.accountSignals, failed);
  return { ...report, flags: updatedFlags, score, nanoUsed: true };
}
