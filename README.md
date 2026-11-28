# ScamSense — #BuildHybridAI 2026

Scam and phishing shield for Indian users (English / Hindi / Hinglish) built on **Firebase AI Logic hybrid inference**.

## How hybrid inference is used (and why)
1. Every check runs **on-device first** (Gemini Nano via Chrome, `ONLY_ON_DEVICE`): private, free, works offline.
2. Escalates to **cloud** only if Nano is unavailable or confidence is below a Remote Config threshold.
3. Before any cloud call, text is **redacted on-device** (phones, UPI IDs, emails, IDs, cards, OTPs, URL paths).
4. "Keep everything on this device" switch makes cloud impossible. UI shows an On-device / Cloud badge and why escalation happened.

## Modes
- **Check a message:** paste suspicious text, get a verdict.
- **Scan my Gmail (enhanced):** Google sign-in with `gmail.readonly`; reads headers + snippet of the last 30 days only; rule-based signals (SPF/DKIM/DMARC fail, brand spoof, Reply-To mismatch, urgency, OTP/security-mail bursts) produce an **account risk score**. Nothing but score and counts is stored. These are warning signs, not proof of compromise.

## Firebase products
AI Logic (+ App Check, required), Authentication (Google + anonymous), Firestore (opt-in anonymized report hashes, per-user risk history), Remote Config (threshold, cloud kill switch, enhanced toggle), Hosting.

## Setup
1. Firebase console: create project, enable **AI Logic** (Gemini Developer API), Auth (Google + Anonymous), Firestore, Remote Config, App Check (reCAPTCHA v3 or debug token).
2. `cp .env.example .env` and fill values.
3. `npm install && npm run dev` (desktop Chrome 139+ for Gemini Nano; enable the Prompt API flags if needed).
4. Remote Config keys: `escalation_threshold` (0.65), `cloud_enabled`, `enhanced_enabled`, `cloud_model`.
5. Deploy: `npm run build && firebase deploy --only hosting,firestore:rules`.
6. For the demo, keep the Google OAuth consent screen in **Testing** and add judges as test users.

## Production path / limitations
- `gmail.readonly` is a restricted scope: public launch needs Google OAuth verification and a security assessment.
- On-device inference needs desktop Chrome; other browsers use the cloud path (redacted).
- Gmail cannot prove an account is hacked; the score is risk signals only.
- Verify `initializeDeviceModel` usage against your installed `firebase` SDK version (`src/engine/hybrid.ts`).

## Tests
`npm test` covers redaction and risk scoring.
