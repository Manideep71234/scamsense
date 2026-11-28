import { describe, it, expect } from "vitest";
import { redact } from "../src/engine/redact";
import { scoreMail, buildReport } from "../src/engine/risk";

describe("redact", () => {
  it("removes phone, UPI id and OTP", () => {
    const out = redact("Pay to ramesh@oksbi call 9876543210, your OTP is 482913");
    expect(out).not.toMatch(/9876543210|ramesh@oksbi|482913/);
  });
  it("keeps link domain but drops path", () => {
    expect(redact("go to https://sbi-kyc.xyz/login?id=1")).toContain("https://sbi-kyc.xyz/[PATH]");
  });
});

describe("risk", () => {
  const phish = { id: "1", from: "SBI Bank <alerts@sbi-secure.xyz>", subject: "Urgent: KYC blocked", snippet: "verify now", date: "", replyTo: "x@other.com", authResults: "spf=fail dkim=fail", spf: "" };
  it("flags brand spoof with failed auth", () => {
    const f = scoreMail(phish);
    expect(f.points).toBeGreaterThanOrEqual(60);
  });
  it("scores a clean inbox low", () => {
    const ok = { ...phish, from: "Mom <mom@gmail.com>", subject: "Dinner?", snippet: "see you", replyTo: "", authResults: "spf=pass dkim=pass" };
    expect(buildReport([ok]).score).toBeLessThan(10);
  });
});
