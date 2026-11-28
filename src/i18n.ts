export type Lang = "en" | "hi" | "hinglish";

export const LANG_LABELS: Record<Lang, string> = {
  en: "English",
  hi: "हिन्दी",
  hinglish: "Hinglish",
};

export interface Strings {
  tagline: string;
  tabCheck: string;
  tabGmail: string;
  localOnlyLabel: string;
  langLabel: string;
  placeholder: string;
  examplesLabel: string;
  exUpi: string;
  exKyc: string;
  exElectricity: string;
  exJob: string;
  exCourier: string;
  exHinglish: string;
  checkBtn: string;
  checkingBtn: string;
  checkingHint: string;
  emptyNormalHint: string;
  verdictSafe: string;
  verdictSuspicious: string;
  verdictScam: string;
  sourceOnDevice: string;
  sourceInCloud: string;
  confidence: string;
  cloudUsedBecause: string;
  redactedNote: string;
  shareBtn: string;
  sharedDone: string;
  gmailPrivacyNote: string;
  gmailScanBtn: string;
  gmailScanningBtn: string;
  gmailEmptyTitle: string;
  gmailEmptyBody: string;
  gmailCleanTitle: string;
  gmailCleanBody: string;
  accountRisk: string;
  scannedSummary: string;
  nanoOpinionActive: string;
  whatToDo: string;
  howHybridWorks: string;
  hybridPipeline: string;
}

export const STRINGS: Record<Lang, Strings> = {
  en: {
    tagline: "Check a message in seconds. It stays on your device unless it needs a second opinion.",
    tabCheck: "Check a message",
    tabGmail: "Scan my Gmail",
    localOnlyLabel: "Keep everything on this device (never use cloud)",
    langLabel: "Language",
    placeholder: "Paste an SMS, WhatsApp message, email or link here…",
    examplesLabel: "Try a scam example:",
    exUpi: "UPI refund",
    exKyc: "KYC block",
    exElectricity: "Electricity bill",
    exJob: "Job offer",
    exCourier: "Courier fee",
    exHinglish: "Hinglish SMS",
    checkBtn: "Check message",
    checkingBtn: "Checking…",
    checkingHint: "Running on-device Gemini Nano first…",
    emptyNormalHint: "Tip: Paste any suspicious SMS, WhatsApp forward, or link—or pick an example above to see on-device vs. cloud hybrid inference in action.",
    verdictSafe: "Looks safe",
    verdictSuspicious: "Be careful",
    verdictScam: "Likely a scam",
    sourceOnDevice: "Checked on your device",
    sourceInCloud: "Checked in the cloud",
    confidence: "Confidence",
    cloudUsedBecause: "Cloud used because:",
    redactedNote: "Personal details (UPI IDs, phones, OTPs, IDs, URL paths) were removed on-device first.",
    shareBtn: "Share anonymously to warn others",
    sharedDone: "Shared. Only a SHA-256 fingerprint of the redacted message was sent.",
    gmailPrivacyNote: "Read-only access. We inspect sender, subject, headers, and a short snippet of your last 30 days of email. Analysis runs in your browser—email content is never stored or sent to our servers.",
    gmailScanBtn: "Sign in with Google and scan",
    gmailScanningBtn: "Scanning…",
    gmailEmptyTitle: "Check your inbox for phishing & account risk signals",
    gmailEmptyBody: "ScamSense checks SPF/DKIM/DMARC failures, brand spoofing, Reply-To mismatches, and OTP/security-mail bursts—plus an on-device Gemini Nano second opinion on flagged items.",
    gmailCleanTitle: "No high-risk emails flagged in the last 30 days",
    gmailCleanBody: "We still recommend enabling 2-Step Verification and never sharing OTPs.",
    accountRisk: "Account risk",
    scannedSummary: "emails scanned. These are risk signals, not proof of a break-in.",
    nanoOpinionActive: "Includes on-device Gemini Nano second opinion on flagged emails.",
    whatToDo: "What to do",
    howHybridWorks: "Hybrid AI Architecture",
    hybridPipeline: "1. On-device Gemini Nano first → 2. Redact PII on-device → 3. Cloud fallback only if Nano is unavailable or confidence <",
  },
  hi: {
    tagline: "कुछ ही सेकंड में संदेश जांचें। यह आपके डिवाइस पर ही रहता है, जब तक दूसरी राय की ज़रूरत न हो।",
    tabCheck: "संदेश जांचें",
    tabGmail: "मेरा Gmail स्कैन करें",
    localOnlyLabel: "सब कुछ इसी डिवाइस पर रखें (क्लाउड का उपयोग न करें)",
    langLabel: "भाषा",
    placeholder: "यहाँ SMS, WhatsApp संदेश, ईमेल या लिंक पेस्ट करें…",
    examplesLabel: "स्कैम उदाहरण आज़माएं:",
    exUpi: "UPI रिफंड",
    exKyc: "KYC ब्लॉक",
    exElectricity: "बिजली बिल",
    exJob: "नौकरी ऑफर",
    exCourier: "कूरियर शुल्क",
    exHinglish: "Hinglish SMS",
    checkBtn: "संदेश जांचें",
    checkingBtn: "जांच हो रही है…",
    checkingHint: "पहले डिवाइस पर Gemini Nano से जांच हो रही है…",
    emptyNormalHint: "सुझाव: कोई भी संदिग्ध SMS, WhatsApp संदेश या लिंक पेस्ट करें—या ऊपर दिए उदाहरण चुनें।",
    verdictSafe: "सुरक्षित लगता है",
    verdictSuspicious: "सावधान रहें",
    verdictScam: "स्कैम होने की संभावना",
    sourceOnDevice: "आपके डिवाइस पर जांचा गया",
    sourceInCloud: "क्लाउड में जांचा गया",
    confidence: "विश्वास स्तर",
    cloudUsedBecause: "क्लाउड का उपयोग इसलिए हुआ:",
    redactedNote: "व्यक्तिगत जानकारी (UPI ID, फ़ोन, OTP, पैन/आधार, URL पथ) पहले डिवाइस पर हटा दी गई।",
    shareBtn: "दूसरों को सतर्क करने के लिए गुमनाम रूप से साझा करें",
    sharedDone: "साझा किया गया। केवल संदेश का SHA-256 फ़िंगरप्रिंट भेजा गया।",
    gmailPrivacyNote: "केवल पढ़ने की अनुमति। हम पिछले 30 दिनों के ईमेल के प्रेषक, विषय, हेडर और छोटे स्निपेट पढ़ते हैं। विश्लेषण आपके ब्राउज़र में होता है—ईमेल सामग्री कभी सर्वर पर नहीं भेजी जाती।",
    gmailScanBtn: "Google से साइन इन करें और स्कैन करें",
    gmailScanningBtn: "स्कैन हो रहा है…",
    gmailEmptyTitle: "फ़िशिंग और अकाउंट जोखिम संकेतों के लिए इनबॉक्स जांचें",
    gmailEmptyBody: "ScamSense SPF/DKIM/DMARC त्रुटियां, नकली ब्रांड, Reply-To अंतर और OTP/सुरक्षा ईमेल की अधिकता जांचता है।",
    gmailCleanTitle: "पिछले 30 दिनों में कोई उच्च-जोखिम ईमेल नहीं मिला",
    gmailCleanBody: "फिर भी 2-Step Verification चालू रखें और OTP कभी साझा न करें।",
    accountRisk: "अकाउंट जोखिम",
    scannedSummary: "ईमेल स्कैन किए गए। ये केवल जोखिम संकेत हैं, हैक होने का प्रमाण नहीं।",
    nanoOpinionActive: "फ़्लैग किए गए ईमेल पर डिवाइस के Gemini Nano की दूसरी राय शामिल है।",
    whatToDo: "क्या करें",
    howHybridWorks: "हाइब्रिड AI आर्किटेक्चर",
    hybridPipeline: "1. पहले डिवाइस पर Gemini Nano → 2. डिवाइस पर PII हटाएं → 3. क्लाउड केवल तभी जब Nano उपलब्ध न हो या विश्वास <",
  },
  hinglish: {
    tagline: "Seconds mein message check karein. Yeh aapke device par rehta hai jab tak second opinion ki zaroorat na ho.",
    tabCheck: "Message check karein",
    tabGmail: "Mera Gmail scan karein",
    localOnlyLabel: "Sab kuch is device par rakhein (cloud kabhi use na karein)",
    langLabel: "Bhasha",
    placeholder: "Yahan SMS, WhatsApp message, email ya link paste karein…",
    examplesLabel: "Scam example try karein:",
    exUpi: "UPI refund",
    exKyc: "KYC block",
    exElectricity: "Bijli bill",
    exJob: "Job offer",
    exCourier: "Courier fee",
    exHinglish: "Hinglish SMS",
    checkBtn: "Message check karein",
    checkingBtn: "Check ho raha hai…",
    checkingHint: "Pehle device par Gemini Nano run ho raha hai…",
    emptyNormalHint: "Tip: Koi bhi suspicious SMS, WhatsApp forward ya link paste karein—ya upar se ek example choose karein.",
    verdictSafe: "Safe lagta hai",
    verdictSuspicious: "Savdhaan rahein",
    verdictScam: "Scam hone ka khatra",
    sourceOnDevice: "Aapke device par check hua",
    sourceInCloud: "Cloud mein check hua",
    confidence: "Confidence",
    cloudUsedBecause: "Cloud isliye use hua:",
    redactedNote: "Personal details (UPI ID, phone, OTP, ID, URL path) pehle device par hi remove kar diye gaye.",
    shareBtn: "Doosron ko alert karne ke liye anonymously share karein",
    sharedDone: "Share ho gaya. Sirf redacted message ka SHA-256 fingerprint bheja gaya.",
    gmailPrivacyNote: "Read-only access. Hum pichle 30 din ke emails ka sender, subject, headers aur chota snippet dekhte hain. Analysis browser mein hota hai—email content kabhi store ya server par send nahi hota.",
    gmailScanBtn: "Google se sign in aur scan karein",
    gmailScanningBtn: "Scan ho raha hai…",
    gmailEmptyTitle: "Phishing aur account risk signals ke liye inbox check karein",
    gmailEmptyBody: "ScamSense SPF/DKIM/DMARC fails, fake brands, Reply-To mismatch aur OTP bursts check karta hai—aur flagged emails par on-device Nano ki second opinion deta hai.",
    gmailCleanTitle: "Pichle 30 din mein koi high-risk email flag nahi hua",
    gmailCleanBody: "Phir bhi 2-Step Verification on rakhein aur OTP kabhi share na karein.",
    accountRisk: "Account risk",
    scannedSummary: "emails scan hue. Yeh sirf risk signals hain, account hack hone ka proof nahi.",
    nanoOpinionActive: "Flagged emails par on-device Gemini Nano ki second opinion shamil hai.",
    whatToDo: "Kya karein",
    howHybridWorks: "Hybrid AI Architecture",
    hybridPipeline: "1. Pehle on-device Gemini Nano → 2. Device par PII redact → 3. Cloud fallback sirf jab Nano na ho ya confidence <",
  },
};
