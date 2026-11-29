# ScamSense — #BuildHybridAI 2026

- **Repository:** https://github.com/Manideep71234/scamsense
- **Live Demo:** _(add deployed Firebase Hosting URL after `firebase deploy`)_

Scam and phishing shield for Indian users (**English / हिन्दी / Hinglish**) built on **Firebase AI Logic hybrid inference** (Gemini Nano on-device + Gemini cloud fallback).

## Architecture

```mermaid
flowchart TD
    U["User pastes SMS / WhatsApp / URL"] --> W["warmUpOnDevice() on user click"]
    W --> N["Gemini Nano (ONLY_ON_DEVICE)"]
    N -->|"Confidence >= threshold OR Local-only ON"| R1["Verdict + 'Checked on your device' badge"]
    N -->|"Unavailable / Unreadable / Confidence < threshold"| P["On-device PII Redaction (UPI, Phone, OTP, IDs, URL paths)"]
    P --> C["Gemini Cloud via Firebase AI Logic (ONLY_IN_CLOUD)"]
    C --> R2["Verdict + 'Checked in the cloud' badge + escalation reason"]
    R1 --> F["Opt-in: /reports/{hash}_{uid} -> Firestore"]
    R2 --> F
```

## Why hybrid?
1. **Privacy & zero cost by default:** Every message check tries **Gemini Nano on-device** (`ONLY_ON_DEVICE`) first—fast, free, and works offline.
2. **High accuracy when needed:** Only if Nano is unavailable, returns unreadable output, or its confidence falls below the **Remote Config** `escalation_threshold` (default `0.65`) does ScamSense escalate to **cloud inference** (`ONLY_IN_CLOUD`).
3. **Redaction & injection hardening:** Before any cloud call, `redact()` strips UPI IDs, phone numbers, emails, Aadhaar-like numbers, cards, PANs, OTPs, and URL paths. Messages are wrapped in `<UNTRUSTED_MESSAGE>` delimiters and checked by deterministic guards so prompt injection cannot force high-risk scams to `"safe"`.
4. **User control:** Enabling **"Keep everything on this device"** makes cloud calls impossible. Every result displays its source badge (`Checked on your device` / `Checked in the cloud`) and escalation reason.

## Privacy model
- **Check a message:** Raw text never touches our servers. Cloud escalation only receives redacted text. Opt-in community sharing writes only `sha256(redact(text))` + `verdict` to `/reports/{hash}_{uid}` (deterministic ID prevents duplicate spam).
- **Scan my Gmail (enhanced):** Uses Google Sign-In with `gmail.readonly`. Fetches only metadata (`From`, `Subject`, `Date`, `Reply-To`, `Authentication-Results`, `Received-SPF`) and `snippet` for the last 30 days. Email bodies are never fetched or stored. Rule-based signals + an optional on-device Nano second opinion run in the browser; only the numeric score and counts are saved to `/users/{uid}/riskHistory`.

## Remote Config keys

| Key | Type | Default | Purpose |
| --- | --- | --- | --- |
| `escalation_threshold` | Number | `0.65` | Minimum on-device confidence before escalating to cloud |
| `cloud_enabled` | Boolean | `true` | Global kill switch for cloud inference |
| `enhanced_enabled` | Boolean | `true` | Toggle the "Scan my Gmail" tab |
| `cloud_model` | String | `""` | Optional cloud model override (empty = SDK default) |

## App Check & Firestore Enforcement
1. Register your site in **Google reCAPTCHA** (v3 or Enterprise) and copy the site key into `.env` as `VITE_APPCHECK_SITE_KEY`.
2. In **Firebase Console → App Check**, register your web app with the reCAPTCHA provider and add your deployed Hosting domain to **Authentication → Settings → Authorized domains**.
3. In development (`import.meta.env.DEV`), `FIREBASE_APPCHECK_DEBUG_TOKEN` is enabled automatically. In production builds, `VITE_APPCHECK_SITE_KEY` is required.
4. **Important:** Enable App Check enforcement for **Firebase AI Logic** and **Cloud Firestore** **only after** verifying the deployed URL in an incognito browser window.

## Setup
1. **Firebase Console:** Create a project, enable **AI Logic** (Gemini Developer API), **Authentication** (Google + Anonymous), **Firestore**, **Remote Config**, and **App Check**.
2. **Environment:**
   ```bash
   cp .env.example .env
   # Fill in VITE_FIREBASE_* and VITE_APPCHECK_SITE_KEY
   ```
3. **Install & run locally** (desktop Chrome 139+ for Gemini Nano):
   ```bash
   npm install
   npm run dev
   ```
4. **Deploy:**
   ```bash
   npx tsc --noEmit && npm test && npm run build
   firebase deploy --only hosting,firestore:rules
   ```
5. **OAuth Testing:** Keep the Google OAuth consent screen in **Testing** and add hackathon judges as test users.

## Screenshots
_(Add 2 screenshots before submission: Normal mode result with source badge, and Gmail risk report.)_

## Limitations & production path
- `gmail.readonly` is a **restricted scope**: public launch requires Google OAuth verification and a CASA security assessment.
- **On-device inference** requires desktop Chrome (139+) with Gemini Nano; other browsers automatically use the redacted cloud path (unless local-only mode is enabled).
- **Gmail risk score** reflects **risk signals only** (SPF/DKIM/DMARC failures, brand spoofing, Reply-To mismatches, OTP/security-mail bursts) and is not proof that an account is compromised.

## Tests
```bash
npx tsc --noEmit && npm test && npm run build
```

## License
MIT — see [LICENSE](LICENSE).
