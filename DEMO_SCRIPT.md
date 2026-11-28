# ScamSense — 2–3 Minute Demo Script

**Setup before recording:**
- Open ScamSense in **desktop Chrome 139+** with Gemini Nano enabled.
- Open DevTools Console/Network tab (optional) or keep the UI zoomed cleanly at 110%.
- Have a test Gmail account added as an OAuth test user.

---

### 0:00 – 0:25 | Intro & Architecture
- **Show:** ScamSense landing screen ("Check a message" tab, language switcher, "Keep everything on this device" toggle, and the Hybrid AI Architecture footer).
- **Say:** "ScamSense is an India-focused scam and phishing shield built on Firebase AI Logic hybrid inference. Every check runs on-device first using Gemini Nano—private, free, and offline-capable—and only escalates to the cloud after stripping personal details on-device."

### 0:25 – 0:55 | Scene 1: On-Device Check (Stays on Device)
- **Action:** Click the **"KYC block"** example chip (or paste a clear scam SMS), then click **Check message**.
- **Show:** Verdict strip moves to **Likely a scam**, badge shows **"Checked on your device"**, confidence > 65%, and reasons appear.
- **Say:** "Because Gemini Nano is confident above our Remote Config threshold of 65%, this check never left the browser—zero cloud calls, zero latency."
- **Optional:** Switch language to **हिन्दी** or **Hinglish** briefly to show multilingual UI support.

### 0:55 – 1:30 | Scene 2: Cloud Escalation + PII Redaction
- **Action:** Paste an ambiguous Hinglish/UPI message containing a phone number, UPI ID, and OTP (or click **"Hinglish SMS"** when Nano confidence is below threshold / or test in a profile/incognito without Nano to trigger fallback).
- **Show:** Badge changes to **"Checked in the cloud"**, and the UI explains: *"Cloud used because: … Personal details (UPI IDs, phones, OTPs, IDs, URL paths) were removed on-device first."*
- **Action:** Click **"Share anonymously to warn others"** to show opt-in Firestore fingerprint sharing (hash + verdict only).

### 1:30 – 1:55 | Scene 3: Local-Only Mode
- **Action:** Check **"Keep everything on this device (never use cloud)"**.
- **Show:** Run a check—cloud is strictly blocked; either Nano answers locally or ScamSense shows a clear, actionable message explaining that cloud is disabled.
- **Say:** "Users who want strict local-only privacy can lock out cloud inference with one toggle."

### 1:55 – 2:45 | Scene 4: Enhanced Mode — Gmail Risk Scan
- **Action:** Switch to **"Scan my Gmail"** tab and click **"Sign in with Google and scan"**.
- **Show:**
  - Read-only consent (`gmail.readonly`), headers + snippets for the last 30 days only.
  - **Account risk score (0–100)** on the signal strip.
  - Flagged emails with rule signals (SPF/DKIM fail, brand spoofing, Reply-To mismatch) **plus** the green **"On-device Nano"** second-opinion line.
  - Recommended actions ("What to do").
- **Say:** "ScamSense never fetches or stores email bodies. Everything runs in the browser, and only risk signals—never claims of a hacked account—are shown."
