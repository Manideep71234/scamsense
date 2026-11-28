# ScamSense — #BuildHybridAI 2026

Scam and phishing shield for Indian users (**English / हिन्दी / Hinglish**) built on **Firebase AI Logic hybrid inference** (Gemini Nano on-device + Gemini cloud fallback).

## Architecture

```mermaid
flowchart TD
    U["User pastes SMS / WhatsApp / URL"] --> W["warmUpOnDevice() on user click"]
    W --> N["Gemini Nano (ONLY_ON_DEVICE)"]
    N -->|"Confidence >= threshold OR Local-only ON"| R1["Verdict + 'Checked on your device' badge"]
    N -->|"Unavailable OR Confidence < threshold"| P["On-device PII Redaction (UPI, Phone, OTP, IDs, URL paths)"]
    P --> C["Gemini Cloud via Firebase AI Logic (ONLY_IN_CLOUD)"]
    C --> R2["Verdict + 'Checked in the cloud' badge + escalation reason"]
    R1 --> F["Opt-in: SHA-256(redacted) + verdict -> Firestore /reports"]
    R2 --> F
```

## Why hybrid?
1. **Privacy & zero cost by default:** Every message check tries **Gemini Nano on-device** (`ONLY_ON_DEVICE`) first—fast, free, and works offline.
2. **High accuracy when needed:** Only if Nano is unavailable or its confidence falls below the **Remote Config** `escalation_threshold` (default `0.65`) does ScamSense escalate to **cloud inference** (`ONLY_IN_CLOUD`).
3. **Redaction before cloud:** Before any text leaves the device, `redact()` strips UPI IDs, phone numbers, emails, Aadhaar-like numbers, cards, PANs, OTPs, and URL paths.
4. **User control:** Enabling **"Keep everything on this device"** makes cloud calls impossible. Every result displays its source badge (`Checked on your device` / `Checked in the cloud`) and escalation reason.

## Privacy model
- **Check a message:** Raw text never touches our servers. Cloud escalation only receives redacted text. Opt-in community sharing writes only `sha256(redact(text))` + `verdict` to Firestore `/reports`.
- **Scan my Gmail (enhanced):** Uses Google Sign-In with `gmail.readonly`. Fetches only metadata (`From`, `Subject`, `Date`, `Reply-To`, `Authentication-Results`, `Received-SPF`) and `snippet` for the last 30 days. Email bodies are never fetched or stored. Rule-based signals + an on-device Nano second opinion run in the browser; only the numeric score and counts are saved to `/users/{uid}/riskHistory`.

## Firebase products used
- **Firebase AI Logic** (`GoogleAIBackend`, `InferenceMode.ONLY_ON_DEVICE` / `ONLY_IN_CLOUD`)
- **Firebase App Check** (reCAPTCHA v3 + debug token in dev)
- **Firebase Authentication** (Google + Anonymous)
- **Cloud Firestore** (locked-down `firestore.rules` for `/reports` and `/users/{uid}/riskHistory`)
- **Firebase Remote Config** (`escalation_threshold`, `cloud_enabled`, `enhanced_enabled`, `cloud_model`)
- **Firebase Hosting**

## Setup
1. **Firebase Console:** Create a project, enable **AI Logic** (Gemini Developer API), **Authentication** (Google + Anonymous), **Firestore**, **Remote Config**, and **App Check** (reCAPTCHA v3 or debug token).
2. **Environment:**
   ```bash
   cp .env.example .env
   # Fill in VITE_FIREBASE_* values from Firebase Project Settings
   ```
3. **Install & run locally** (use desktop Chrome 139+ for Gemini Nano):
   ```bash
   npm install
   npm run dev
   ```
   > **Note (Windows):** Avoid `#` in the parent folder path, as Vite/Vitest cannot resolve URLs when `#` appears in the project root path.
4. **Remote Config keys:**
   - `escalation_threshold`: `0.65`
   - `cloud_enabled`: `true`
   - `enhanced_enabled`: `true`
   - `cloud_model`: `""` (empty = SDK default)
5. **Deploy:**
   ```bash
   npm run build
   firebase deploy --only hosting,firestore:rules
   ```
6. **OAuth Testing:** Keep the Google OAuth consent screen in **Testing** and add hackathon judges as test users.

## Limitations & production path
- `gmail.readonly` is a **restricted scope**: public launch requires Google OAuth verification and a CASA security assessment.
- **On-device inference** requires desktop Chrome (139+) with Gemini Nano; other browsers automatically use the redacted cloud path (unless local-only mode is enabled).
- **Gmail risk score** reflects **risk signals only** (SPF/DKIM/DMARC failures, brand spoofing, Reply-To mismatches, OTP/security-mail bursts) and is not proof that an account is compromised.

## Tests
```bash
npm test
```
Covers PII redaction, hybrid on-device/cloud escalation & local-only enforcement (mocked `firebase/ai`), Remote Config defaults, and Gmail risk scoring + Nano second opinion.

## License
MIT — see [LICENSE](LICENSE).
