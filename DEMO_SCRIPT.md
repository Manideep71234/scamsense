# ScamSense — 2–3 Minute Demo Script

**Setup before recording:**
- Open ScamSense in **desktop Chrome 139+** with Gemini Nano enabled.
- Have a test Gmail account added as an OAuth test user.

---

### 0:00 – 0:25 | Intro & Architecture
- **Show:** ScamSense landing screen ("Check a message" tab, EN/हिन्दी/Hinglish switcher, "Keep everything on this device" toggle, and the Hybrid AI Architecture footer).
- **Say:** "ScamSense is an India-focused scam and phishing shield built on Firebase AI Logic hybrid inference. Every check runs on-device first using Gemini Nano—private, free, and offline-capable—and only escalates to the cloud after stripping personal details on-device."

### 0:25 – 0:55 | Scene 1: On-Device Check (Stays on Device)
- **Action:** Click the **"KYC block"** example chip, then click **Check message**.
- **Show:** Verdict strip moves to **Likely a scam**, badge shows **"Checked on your device"**, confidence > 65%, and reasons appear.
- **Action:** Switch language to **हिन्दी** or **Hinglish** to show multilingual UI & localized reasons.

### 0:55 – 1:30 | Scene 2: Cloud Escalation + PII Redaction
- **Action:** Trigger cloud fallback (e.g. ambiguous message below threshold, or a Chrome profile with Nano disabled) using **"Hinglish SMS"** or a message containing a UPI ID, phone number, and OTP.
- **Show:** Badge changes to **"Checked in the cloud"**, and the UI shows the exact escalation reason plus: *"Personal details (UPI IDs, phones, OTPs, IDs, URL paths) were removed on-device first."*
- **Action:** Click **"Share anonymously to warn others"** to show deterministic `/reports/{hash}_{uid}` sharing in Firestore.

### 1:30 – 1:55 | Scene 3: Local-Only Mode
- **Action:** Check **"Keep everything on this device (never use cloud)"**.
- **Show:** Cloud is strictly blocked; either Nano answers locally or ScamSense shows an actionable message explaining that cloud is disabled.

### 1:55 – 2:45 | Scene 4: Enhanced Mode — Gmail Risk Scan
- **Action:** Switch to **"Scan my Gmail"** tab.
- **Action (Optional):** Click **"Enable on-device AI"** first to show the separate Nano download/ready indicator, then click **"Sign in with Google and scan"**.
- **Show:**
  - Read-only consent (`gmail.readonly`), headers + snippets for the last 30 days only.
  - **Account risk score (0–100)** on the signal strip.
  - Flagged emails with rule signals (SPF/DKIM fail, brand spoofing, Reply-To mismatch) **plus** the **"On-device Nano"** second-opinion badge/line (or *"On-device second opinion not used"* if Nano wasn't enabled).
  - Recommended actions and **"Disconnect Gmail"** / revoke-access link.
