import { getGenerativeModel, InferenceMode, InferenceSource, type HybridParams } from "firebase/ai";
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
  try {
    const model = getGenerativeModel(ai, { mode: InferenceMode.ONLY_ON_DEVICE });
    await model.initializeDeviceModel(onProgress);
  } catch {
    /* falls back to cloud when on-device is unavailable */
  }
}

export function parse(raw: string): { verdict: Verdict; confidence: number; reasons: string[] } {
  const json = raw.match(/\{[\s\S]*\}/)?.[0] ?? "{}";
  const o = JSON.parse(json);
  const verdict: Verdict = ["safe", "suspicious", "scam"].includes(o.verdict) ? o.verdict : "suspicious";
  const confidence = Math.min(1, Math.max(0, Number(o.confidence) || 0));
  return { verdict, confidence, reasons: Array.isArray(o.reasons) ? o.reasons.slice(0, 4).map(String) : [] };
}

function normalizeSource(raw?: InferenceSource): Source {
  return raw === InferenceSource.ON_DEVICE ? "ON_DEVICE" : "IN_CLOUD";
}

async function run(mode: InferenceMode, text: string, cloudModel: string) {
  const params: HybridParams = {
    mode,
    ...(cloudModel ? { inCloudParams: { model: cloudModel } } : {}),
  };
  const model = getGenerativeModel(ai, params);
  const res = await model.generateContent(`${SYSTEM}\n\nMESSAGE:\n${text}`);
  const source = normalizeSource(res.response.inferenceSource);
  return { ...parse(res.response.text()), source };
}

/**
 * On-device only check used for Gmail flagged-email second opinions.
 * Never escalates to cloud; returns null if Gemini Nano is unavailable.
 */
export async function classifyOnDeviceOnly(redactedText: string): Promise<Result | null> {
  try {
    const res = await run(InferenceMode.ONLY_ON_DEVICE, redact(redactedText), "");
    return { ...res, source: "ON_DEVICE" };
  } catch {
    return null;
  }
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
      throw new Error(
        opts.localOnly
          ? "On-device model unavailable while local-only mode is on. Use desktop Chrome 139+ with Gemini Nano enabled, or turn off 'Keep everything on this device' to allow redacted cloud checks."
          : "On-device model unavailable and cloud inference is disabled by Remote Config. Use desktop Chrome 139+ with Gemini Nano enabled."
      );
    }
  }
  const cloud = await run(InferenceMode.ONLY_IN_CLOUD, redact(text), opts.config.cloudModel);
  return { ...cloud, source: "IN_CLOUD", escalatedBecause: why };
}
