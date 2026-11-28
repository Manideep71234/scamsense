import { describe, it, expect, vi, beforeEach } from "vitest";

const generateContentMock = vi.fn();
const initializeDeviceModelMock = vi.fn();
const getGenerativeModelMock = vi.fn(() => ({
  generateContent: generateContentMock,
  initializeDeviceModel: initializeDeviceModelMock,
}));

vi.mock("firebase/ai", () => ({
  InferenceMode: {
    PREFER_ON_DEVICE: "prefer_on_device",
    ONLY_ON_DEVICE: "only_on_device",
    ONLY_IN_CLOUD: "only_in_cloud",
    PREFER_IN_CLOUD: "prefer_in_cloud",
  },
  InferenceSource: {
    ON_DEVICE: "on_device",
    IN_CLOUD: "in_cloud",
  },
  getGenerativeModel: getGenerativeModelMock,
}));

vi.mock("firebase/app", () => ({ initializeApp: vi.fn(() => ({})) }));
vi.mock("firebase/app-check", () => ({
  initializeAppCheck: vi.fn(),
  ReCaptchaV3Provider: vi.fn(),
}));
vi.mock("firebase/auth", () => ({ getAuth: vi.fn(() => ({})) }));
vi.mock("firebase/firestore", () => ({ getFirestore: vi.fn(() => ({})) }));
vi.mock("firebase/remote-config", () => {
  const rc = { settings: {}, defaultConfig: {} as Record<string, unknown> };
  return {
    getRemoteConfig: vi.fn(() => rc),
    fetchAndActivate: vi.fn().mockRejectedValue(new Error("offline")),
    getValue: vi.fn((_rc: typeof rc, key: string) => {
      const val = rc.defaultConfig[key];
      return {
        asNumber: () => Number(val),
        asBoolean: () => Boolean(val),
        asString: () => String(val ?? ""),
      };
    }),
  };
});

import { redact } from "../src/engine/redact";
import { scoreMail, buildReport, enrichWithOnDeviceOpinion } from "../src/engine/risk";
import { classify, classifyOnDeviceOnly, warmUpOnDevice } from "../src/engine/hybrid";
import { loadConfig, type Config } from "../src/firebase";

const baseConfig: Config = {
  threshold: 0.65,
  cloudEnabled: true,
  enhancedEnabled: true,
  cloudModel: "",
};

describe("redact", () => {
  it("removes phone, UPI id, PAN, Aadhaar-like ID and OTP", () => {
    const out = redact("Pay to ramesh@oksbi call 9876543210, PAN ABCDE1234F, ID 1234 5678 9012, your OTP is 482913");
    expect(out).not.toMatch(/9876543210|ramesh@oksbi|ABCDE1234F|1234 5678 9012|482913/);
  });

  it("keeps link domain but drops path", () => {
    expect(redact("go to https://sbi-kyc.xyz/login?id=1")).toContain("https://sbi-kyc.xyz/[PATH]");
  });
});

describe("Remote Config defaults", () => {
  it("falls back to expected defaults when fetch fails", async () => {
    const cfg = await loadConfig();
    expect(cfg).toEqual({
      threshold: 0.65,
      cloudEnabled: true,
      enhancedEnabled: true,
      cloudModel: "",
    });
  });
});

describe("hybrid classify & warmUpOnDevice", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("calls model.initializeDeviceModel during warmUpOnDevice", async () => {
    initializeDeviceModelMock.mockResolvedValueOnce(undefined);
    await warmUpOnDevice();
    expect(getGenerativeModelMock).toHaveBeenCalledWith(expect.anything(), { mode: "only_on_device" });
    expect(initializeDeviceModelMock).toHaveBeenCalledTimes(1);
  });

  it("stays ON_DEVICE when confidence meets threshold", async () => {
    generateContentMock.mockResolvedValueOnce({
      response: {
        inferenceSource: "on_device",
        text: () => JSON.stringify({ verdict: "scam", confidence: 0.91, reasons: ["Fake KYC link"] }),
      },
    });
    const res = await classify("Update KYC now", { localOnly: false, config: baseConfig });
    expect(res.source).toBe("ON_DEVICE");
    expect(res.verdict).toBe("scam");
    expect(res.escalatedBecause).toBeUndefined();
    expect(generateContentMock).toHaveBeenCalledTimes(1);
  });

  it("escalates to IN_CLOUD with redacted text when confidence is below threshold", async () => {
    generateContentMock
      .mockResolvedValueOnce({
        response: {
          inferenceSource: "on_device",
          text: () => JSON.stringify({ verdict: "suspicious", confidence: 0.4, reasons: ["Unclear"] }),
        },
      })
      .mockResolvedValueOnce({
        response: {
          inferenceSource: "in_cloud",
          text: () => JSON.stringify({ verdict: "scam", confidence: 0.95, reasons: ["UPI collect scam"] }),
        },
      });

    const res = await classify("Pay ramesh@oksbi 9876543210", { localOnly: false, config: baseConfig });
    expect(res.source).toBe("IN_CLOUD");
    expect(res.escalatedBecause).toContain("40%");
    expect(generateContentMock).toHaveBeenCalledTimes(2);
    const cloudPrompt = generateContentMock.mock.calls[1][0] as string;
    expect(cloudPrompt).not.toMatch(/ramesh@oksbi|9876543210/);
    expect(cloudPrompt).toContain("[UPI_ID]");
    expect(cloudPrompt).toContain("[PHONE]");
  });

  it("escalates to IN_CLOUD when Gemini Nano is unavailable", async () => {
    generateContentMock
      .mockRejectedValueOnce(new Error("Nano unavailable"))
      .mockResolvedValueOnce({
        response: {
          inferenceSource: "in_cloud",
          text: () => JSON.stringify({ verdict: "safe", confidence: 0.88, reasons: ["Normal greeting"] }),
        },
      });

    const res = await classify("Hello friend", { localOnly: false, config: baseConfig });
    expect(res.source).toBe("IN_CLOUD");
    expect(res.escalatedBecause).toContain("not available");
  });

  it("never calls cloud in localOnly mode even when confidence is low", async () => {
    generateContentMock.mockResolvedValueOnce({
      response: {
        inferenceSource: "on_device",
        text: () => JSON.stringify({ verdict: "suspicious", confidence: 0.25, reasons: ["Short message"] }),
      },
    });
    const res = await classify("Check this", { localOnly: true, config: baseConfig });
    expect(res.source).toBe("ON_DEVICE");
    expect(generateContentMock).toHaveBeenCalledTimes(1);
  });

  it("throws actionable error in localOnly mode when Nano is unavailable", async () => {
    generateContentMock.mockRejectedValueOnce(new Error("No Nano"));
    await expect(classify("Test", { localOnly: true, config: baseConfig })).rejects.toThrow(/local-only/i);
    expect(generateContentMock).toHaveBeenCalledTimes(1);
  });

  it("classifyOnDeviceOnly returns null on failure and never calls cloud", async () => {
    generateContentMock.mockRejectedValueOnce(new Error("No Nano"));
    const res = await classifyOnDeviceOnly("Call 9876543210");
    expect(res).toBeNull();
    expect(generateContentMock).toHaveBeenCalledTimes(1);
  });
});

describe("risk", () => {
  const phish = {
    id: "1",
    from: "SBI Bank <alerts@sbi-secure.xyz>",
    subject: "Urgent: KYC blocked",
    snippet: "verify now at bit.ly/sbi-kyc",
    date: "",
    replyTo: "x@other.com",
    authResults: "spf=fail dkim=fail",
    spf: "",
  };

  it("flags brand spoof with failed auth, reply-to mismatch, urgency and short link", () => {
    const f = scoreMail(phish);
    expect(f.points).toBe(100);
    expect(f.signals.length).toBe(5);
  });

  it("scores a clean inbox low", () => {
    const ok = { ...phish, from: "Mom <mom@gmail.com>", subject: "Dinner?", snippet: "see you", replyTo: "", authResults: "spf=pass dkim=pass" };
    expect(buildReport([ok]).score).toBeLessThan(10);
  });

  it("detects security-mail and OTP bursts as account signals", () => {
    const cleanBase = { id: "x", from: "Google <no-reply@accounts.google.com>", subject: "Security alert", snippet: "new sign-in", date: "", replyTo: "", authResults: "spf=pass", spf: "" };
    const mails = [
      ...Array.from({ length: 3 }, (_, i) => ({ ...cleanBase, id: `s${i}` })),
      ...Array.from({ length: 5 }, (_, i) => ({ ...cleanBase, id: `o${i}`, subject: "Your OTP verification code" })),
    ];
    const report = buildReport(mails);
    expect(report.accountSignals.length).toBe(2);
    expect(report.score).toBeGreaterThanOrEqual(24);
  });

  it("enriches flagged emails with on-device Nano second opinion using redacted text", async () => {
    const report = buildReport([phish]);
    const spy = vi.fn().mockResolvedValue({
      verdict: "scam",
      confidence: 0.9,
      reasons: ["Impersonates SBI with shortened link"],
      source: "ON_DEVICE",
    });
    const enriched = await enrichWithOnDeviceOpinion(report, [{ ...phish, snippet: "Call 9876543210 bit.ly/sbi" }], spy);
    expect(enriched.nanoUsed).toBe(true);
    expect(enriched.flags[0].aiReason).toContain("Impersonates SBI");
    expect(spy.mock.calls[0][0]).not.toContain("9876543210");
  });
});
