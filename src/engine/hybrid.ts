import { getGenerativeModel, InferenceMode } from "firebase/ai";
import * as fbai from "firebase/ai";
import { ai, type Config } from "../firebase";
import { redact } from "./redact";

export type Verdict = "safe" | "suspicious" | "scam";
export type Source = "ON_DEVICE" | "IN_CLOUD";
export interface Result {
  verdict: Verdict;
  confidence: number;
  reasons: string[];
  source: Source;
  escalatedBecause?: string; // shown in UI when cloud was used
}
export interface Options { localOnly: boolean; config: Config }

const SYSTEM = `You are ScamSense, a fraud detector for Indian users (English, Hindi, Hinglish).
Classify the message as safe, suspicious or scam. Typical scams: UPI refund/collect requests, fake KYC or
bank/telecom blocking threats, job and lottery offers, courier/customs fees, electricity bill disconnection,
fake support numbers, urgent links. Reply ONLY with JSON:
{"verdict":"safe|suspicious|scam","confidence":0..1,"reasons":["short reason", "..."]}`;

/** Must be called from a user gesture (Chrome requirement) to download Gemini Nano. */
export async function warmUpOnDevice(onProgress?: (p: number) => void): Promise<void> {
  const init = (fbai as any).initializeDeviceModel;
  if (typeof init !== "function") return;
  try { await init(ai, { onProgress }); } catch { /* falls back to cloud */ }
}

function parse(raw: string): { verdict: Verdict; confidence: number; reasons: string[] } {
  const json = raw.match(/\{[\s\S]*\}/)?.[0] ?? "{}";
  const o = JSON.parse(json);
  const verdict: Verdict = ["safe", "suspicious", "scam"].includes(o.verdict) ? o.verdict : "suspicious";
  const confidence = Math.min(1, Math.max(0, Number(o.confidence) || 0));
  return { verdict, confidence, reasons: Array.isArray(o.reasons) ? o.reasons.slice(0, 4).map(String) : [] };
}

async function run(mode: InferenceMode, text: string, cloudModel: string) {
  const model = getGenerativeModel(ai, {
    mode,
    ...(cloudModel ? { inCloudParams: { model: cloudModel } } : {}),
  } as any);
  const res = await model.generateContent(`${SYSTEM}\n\nMESSAGE:\n${text}`);
  const source = ((res.response as any).inferenceSource ?? "IN_CLOUD") as Source;
  return { ...parse(res.response.text()), source };
}

/**
 * 1) Always try on-device first (private, free, offline).
 * 2) Escalate to cloud only if: device model unavailable, or confidence < threshold.
 * 3) Cloud only ever sees REDACTED text. Local-only mode never escalates.
 */
export async function classify(text: string, opts: Options): Promise<Result> {
  let local: Awaited<ReturnType<typeof run>> | null = null;
  let why = "";
  try {
    local = await run(InferenceMode.ONLY_ON_DEVICE, text, "");
    if (local.confidence >= opts.config.threshold || opts.localOnly || !opts.config.cloudEnabled) {
      return { ...local, source: "ON_DEVICE" };
    }
    why = `On-device confidence ${Math.round(local.confidence * 100)}% was below the ${Math.round(opts.config.threshold * 100)}% threshold`;
  } catch {
    why = "Gemini Nano is not available in this browser";
    if (opts.localOnly || !opts.config.cloudEnabled) {
      throw new Error("On-device model unavailable and cloud is disabled. Use desktop Chrome with Gemini Nano.");
    }
  }
  const cloud = await run(InferenceMode.ONLY_IN_CLOUD, redact(text), opts.config.cloudModel);
  return { ...cloud, source: "IN_CLOUD", escalatedBecause: why };
}
