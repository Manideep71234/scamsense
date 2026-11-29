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
  disconnectGmail: string;
  revokeAccessLink: string;
  nanoEnableBtn: string;
  nanoStatusIdle: string;
  nanoStatusDownloading: string;
  nanoStatusReady: string;
  nanoStatusUnavailable: string;
  nanoOpinionActive: string;
  nanoNotUsed: string;
  stageSigningIn: string;
  stageFetching: string;
  stageNano: string;
  stageFinalizing: string;
  gmailEmptyTitle: string;
  gmailEmptyBody: string;
  gmailCleanTitle: string;
  gmailCleanBody: string;
  accountRisk: string;
  scannedSummary: string;
  noSubject: string;
  whatToDo: string;
  howHybridWorks: string;
  hybridPipeline: string;
  cloudOff: string;
  firebaseUnconfigured: string;
  appCheckMissing: string;
  errPopupBlocked: string;
  errPopupClosed: string;
  errUnauthorizedDomain: string;
  errGmailPermission: string;
  errTokenExpired: string;
  errRateLimit: string;
  errAppCheck: string;
  errFirebaseConfig: string;
  errGenericCheck: string;
  errGenericGmail: string;
  errShareFailed: string;
  riskAuthFail: string;
  riskReplyToMismatch: string;
  riskBrandSpoof: (brand: string, domain: string) => string;
  riskUrgency: string;
  riskShortLink: string;
  riskSecurityBurst: (count: number) => string;
  riskOtpBurst: (count: number) => string;
  actionPhishing: string;
  action2FA: string;
  actionPassword: string;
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
    disconnectGmail: "Disconnect Gmail",
    revokeAccessLink: "Revoke access in Google Account",
    nanoEnableBtn: "Enable on-device AI",
    nanoStatusIdle: "On-device AI: not downloaded",
    nanoStatusDownloading: "Downloading Gemini Nano",
    nanoStatusReady: "On-device AI: ready",
    nanoStatusUnavailable: "On-device AI: unavailable in this browser",
    nanoOpinionActive: "Includes on-device Gemini Nano second opinion on flagged emails.",
    nanoNotUsed: "On-device second opinion not used (rule-based signals only).",
    stageSigningIn: "Signing in with Google…",
    stageFetching: "Fetching last 30 days of headers & snippets…",
    stageNano: "Running on-device Nano second opinion on flagged emails…",
    stageFinalizing: "Finalizing risk report…",
    gmailEmptyTitle: "Check your inbox for phishing & account risk signals",
    gmailEmptyBody: "ScamSense checks SPF/DKIM/DMARC failures, brand spoofing, Reply-To mismatches, and OTP/security-mail bursts—plus an optional on-device Gemini Nano second opinion on flagged items.",
    gmailCleanTitle: "No high-risk emails flagged in the last 30 days",
    gmailCleanBody: "We still recommend enabling 2-Step Verification and never sharing OTPs.",
    accountRisk: "Account risk",
    scannedSummary: "emails scanned. These are risk signals, not proof of a break-in.",
    noSubject: "(no subject)",
    whatToDo: "What to do",
    howHybridWorks: "Hybrid AI Architecture",
    hybridPipeline: "1. On-device Gemini Nano first → 2. Redact PII on-device → 3. Cloud fallback only if Nano is unavailable or confidence <",
    cloudOff: "(cloud off)",
    firebaseUnconfigured: "Firebase is not configured yet. Fill in .env (VITE_FIREBASE_API_KEY, VITE_FIREBASE_PROJECT_ID, VITE_FIREBASE_APP_ID) and restart.",
    appCheckMissing: "Firebase App Check site key (VITE_APPCHECK_SITE_KEY) is missing in production. Add your reCAPTCHA key and redeploy.",
    errPopupBlocked: "Popup was blocked by your browser. Allow popups for this site and try again.",
    errPopupClosed: "Sign-in was cancelled. Click the button again and select your Google account.",
    errUnauthorizedDomain: "This domain is not authorized in Firebase Auth. Add it under Authentication → Settings → Authorized domains.",
    errGmailPermission: "Gmail read-only permission was not granted, or your account is not added as an OAuth test user.",
    errTokenExpired: "Your Gmail session expired. Please sign in again.",
    errRateLimit: "Gmail API rate limit reached. Please wait a minute and try again.",
    errAppCheck: "Firebase App Check failed. Verify your reCAPTCHA site key or dev debug token.",
    errFirebaseConfig: "Firebase is not configured. Fill in your VITE_FIREBASE_* values in .env.",
    errGenericCheck: "Check failed. Check your connection or try local-only mode in desktop Chrome 139+.",
    errGenericGmail: "Could not scan Gmail. Ensure popups are allowed and you granted read-only Gmail access.",
    errShareFailed: "Could not share fingerprint. Check Firestore rules and connection.",
    riskAuthFail: "Failed sender authentication (SPF/DKIM/DMARC)",
    riskReplyToMismatch: "Reply-To domain differs from sender",
    riskBrandSpoof: (brand, domain) => `Claims to be ${brand} but sent from ${domain}`,
    riskUrgency: "Urgent or threatening language",
    riskShortLink: "Shortened link in message",
    riskSecurityBurst: (count) => `${count} security or sign-in emails in 30 days. Check they were you.`,
    riskOtpBurst: (count) => `${count} OTP emails in 30 days. Possible credential-stuffing or reset attempts.`,
    actionPhishing: "Do not click links in flagged emails. Report them as phishing in Gmail.",
    action2FA: "Review recent activity at myaccount.google.com/notifications and enable 2-Step Verification.",
    actionPassword: "Change your password and revoke unknown apps at myaccount.google.com/permissions.",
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
    disconnectGmail: "Gmail डिस्कनेक्ट करें",
    revokeAccessLink: "Google खाते में अनुमति हटाएं",
    nanoEnableBtn: "ऑन-डिवाइस AI चालू करें",
    nanoStatusIdle: "ऑन-डिवाइस AI: डाउनलोड नहीं हुआ",
    nanoStatusDownloading: "Gemini Nano डाउनलोड हो रहा है",
    nanoStatusReady: "ऑन-डिवाइस AI: तैयार",
    nanoStatusUnavailable: "ऑन-डिवाइस AI: इस ब्राउज़र में उपलब्ध नहीं",
    nanoOpinionActive: "फ़्लैग किए गए ईमेल पर डिवाइस के Gemini Nano की दूसरी राय शामिल है।",
    nanoNotUsed: "ऑन-डिवाइस दूसरी राय उपयोग नहीं हुई (केवल नियम-आधारित संकेत)।",
    stageSigningIn: "Google से साइन इन हो रहा है…",
    stageFetching: "पिछले 30 दिनों के हेडर और स्निपेट लाए जा रहे हैं…",
    stageNano: "फ़्लैग किए गए ईमेल पर Gemini Nano जांच चल रही है…",
    stageFinalizing: "जोखिम रिपोर्ट तैयार हो रही है…",
    gmailEmptyTitle: "फ़िशिंग और अकाउंट जोखिम संकेतों के लिए इनबॉक्स जांचें",
    gmailEmptyBody: "ScamSense SPF/DKIM/DMARC त्रुटियां, नकली ब्रांड, Reply-To अंतर और OTP/सुरक्षा ईमेल की अधिकता जांचता है।",
    gmailCleanTitle: "पिछले 30 दिनों में कोई उच्च-जोखिम ईमेल नहीं मिला",
    gmailCleanBody: "फिर भी 2-Step Verification चालू रखें और OTP कभी साझा न करें।",
    accountRisk: "अकाउंट जोखिम",
    scannedSummary: "ईमेल स्कैन किए गए। ये केवल जोखिम संकेत हैं, हैक होने का प्रमाण नहीं।",
    noSubject: "(कोई विषय नहीं)",
    whatToDo: "क्या करें",
    howHybridWorks: "हाइब्रिड AI आर्किटेक्चर",
    hybridPipeline: "1. पहले डिवाइस पर Gemini Nano → 2. डिवाइस पर PII हटाएं → 3. क्लाउड केवल तभी जब Nano उपलब्ध न हो या विश्वास <",
    cloudOff: "(क्लाउड बंद)",
    firebaseUnconfigured: "Firebase कॉन्फ़िगर नहीं है। .env में मान भरें और सर्वर पुनः प्रारंभ करें।",
    appCheckMissing: "प्रोडक्शन में VITE_APPCHECK_SITE_KEY अनुपलब्ध है। reCAPTCHA कुंजी जोड़ें और पुनः डिप्लॉय करें।",
    errPopupBlocked: "ब्राउज़र ने पॉपअप ब्लॉक कर दिया। इस साइट के लिए पॉपअप की अनुमति दें।",
    errPopupClosed: "साइन-इन रद्द कर दिया गया। कृपया पुनः प्रयास करें।",
    errUnauthorizedDomain: "यह डोमेन Firebase Auth में अधिकृत नहीं है।",
    errGmailPermission: "Gmail पढ़ने की अनुमति नहीं मिली, या आपका खाता OAuth टेस्ट यूज़र में नहीं है।",
    errTokenExpired: "Gmail सत्र समाप्त हो गया। कृपया फिर से साइन इन करें।",
    errRateLimit: "Gmail API सीमा पार हो गई। कृपया एक मिनट बाद प्रयास करें।",
    errAppCheck: "Firebase App Check विफल रहा। अपनी reCAPTCHA कुंजी या डिबग टोकन जांचें।",
    errFirebaseConfig: "Firebase कॉन्फ़िगर नहीं है। .env में VITE_FIREBASE_* मान भरें।",
    errGenericCheck: "जांच विफल रही। इंटरनेट जांचें या डेस्कटॉप Chrome 139+ में लोकल-ओनली मोड आज़माएं।",
    errGenericGmail: "Gmail स्कैन नहीं हो सका। पॉपअप की अनुमति दें और रीड-ओनली एक्सेस स्वीकार करें।",
    errShareFailed: "फ़िंगरप्रिंट साझा नहीं हो सका। Firestore नियम और कनेक्शन जांचें।",
    riskAuthFail: "प्रेषक प्रमाणीकरण विफल (SPF/DKIM/DMARC)",
    riskReplyToMismatch: "Reply-To डोमेन प्रेषक से अलग है",
    riskBrandSpoof: (brand, domain) => `${brand} होने का दावा, लेकिन ${domain} से भेजा गया`,
    riskUrgency: "तत्काल या धमकी भरी भाषा",
    riskShortLink: "संदेश में छोटा किया गया लिंक",
    riskSecurityBurst: (count) => `30 दिनों में ${count} सुरक्षा या साइन-इन ईमेल। जांचें कि वे आप ही थे।`,
    riskOtpBurst: (count) => `30 दिनों में ${count} OTP ईमेल। पासवर्ड रीसेट या क्रेडेंशियल-स्टफिंग का प्रयास संभव।`,
    actionPhishing: "फ़्लैग किए गए ईमेल में लिंक पर क्लिक न करें। Gmail में फ़िशिंग के रूप में रिपोर्ट करें।",
    action2FA: "myaccount.google.com/notifications पर गतिविधि देखें और 2-Step Verification चालू करें।",
    actionPassword: "अपना पासवर्ड बदलें और myaccount.google.com/permissions पर अज्ञात ऐप्स हटाएं।",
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
    disconnectGmail: "Gmail disconnect karein",
    revokeAccessLink: "Google Account mein access hatayein",
    nanoEnableBtn: "On-device AI enable karein",
    nanoStatusIdle: "On-device AI: download nahi hua",
    nanoStatusDownloading: "Gemini Nano download ho raha hai",
    nanoStatusReady: "On-device AI: ready",
    nanoStatusUnavailable: "On-device AI: is browser mein available nahi",
    nanoOpinionActive: "Flagged emails par on-device Gemini Nano ki second opinion shamil hai.",
    nanoNotUsed: "On-device second opinion use nahi hui (sirf rule-based signals).",
    stageSigningIn: "Google se sign in ho raha hai…",
    stageFetching: "Pichle 30 din ke headers aur snippets fetch ho rahe hain…",
    stageNano: "Flagged emails par on-device Nano check chal raha hai…",
    stageFinalizing: "Risk report taiyaar ho rahi hai…",
    gmailEmptyTitle: "Phishing aur account risk signals ke liye inbox check karein",
    gmailEmptyBody: "ScamSense SPF/DKIM/DMARC fails, fake brands, Reply-To mismatch aur OTP bursts check karta hai—aur optional on-device Nano second opinion deta hai.",
    gmailCleanTitle: "Pichle 30 din mein koi high-risk email flag nahi hua",
    gmailCleanBody: "Phir bhi 2-Step Verification on rakhein aur OTP kabhi share na karein.",
    accountRisk: "Account risk",
    scannedSummary: "emails scan hue. Yeh sirf risk signals hain, account hack hone ka proof nahi.",
    noSubject: "(koi subject nahi)",
    whatToDo: "Kya karein",
    howHybridWorks: "Hybrid AI Architecture",
    hybridPipeline: "1. Pehle on-device Gemini Nano → 2. Device par PII redact → 3. Cloud fallback sirf jab Nano na ho ya confidence <",
    cloudOff: "(cloud band)",
    firebaseUnconfigured: "Firebase configured nahi hai. .env mein values bharein aur restart karein.",
    appCheckMissing: "Production mein VITE_APPCHECK_SITE_KEY missing hai. reCAPTCHA key add karke redeploy karein.",
    errPopupBlocked: "Browser ne popup block kar diya. Is site ke liye popups allow karein.",
    errPopupClosed: "Sign-in cancel ho gaya. Dobara click karke Google account select karein.",
    errUnauthorizedDomain: "Yeh domain Firebase Auth mein authorized nahi hai.",
    errGmailPermission: "Gmail read-only permission nahi mili, ya account OAuth test user mein nahi hai.",
    errTokenExpired: "Gmail session expire ho gaya. Kripya dobara sign in karein.",
    errRateLimit: "Gmail API rate limit ho gayi. Ek minute baad try karein.",
    errAppCheck: "Firebase App Check fail hua. reCAPTCHA key ya debug token check karein.",
    errFirebaseConfig: "Firebase configured nahi hai. .env mein VITE_FIREBASE_* values bharein.",
    errGenericCheck: "Check fail hua. Connection check karein ya desktop Chrome 139+ mein local-only mode try karein.",
    errGenericGmail: "Gmail scan nahi ho paya. Popups allow karein aur read-only Gmail access dein.",
    errShareFailed: "Fingerprint share nahi ho paya. Firestore rules aur connection check karein.",
    riskAuthFail: "Sender authentication fail hua (SPF/DKIM/DMARC)",
    riskReplyToMismatch: "Reply-To domain sender se alag hai",
    riskBrandSpoof: (brand, domain) => `${brand} hone ka daava, par ${domain} se bheja gaya`,
    riskUrgency: "Urgent ya dhamki bhari language",
    riskShortLink: "Message mein shortened link hai",
    riskSecurityBurst: (count) => `30 din mein ${count} security ya sign-in emails. Check karein yeh aap hi the.`,
    riskOtpBurst: (count) => `30 din mein ${count} OTP emails. Credential-stuffing ya reset attempt ho sakta hai.`,
    actionPhishing: "Flagged emails ke links par click na karein. Gmail mein phishing report karein.",
    action2FA: "myaccount.google.com/notifications par activity check karein aur 2-Step Verification on karein.",
    actionPassword: "Apna password badlein aur myaccount.google.com/permissions par unknown apps hatayein.",
  },
};
