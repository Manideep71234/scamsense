import { initializeApp } from "firebase/app";
import { initializeAppCheck, ReCaptchaV3Provider } from "firebase/app-check";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getAI, GoogleAIBackend } from "firebase/ai";
import { getRemoteConfig, fetchAndActivate, getValue } from "firebase/remote-config";

const env = import.meta.env;
export const app = initializeApp({
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  appId: env.VITE_FIREBASE_APP_ID,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
});

// App Check is required by Firebase AI Logic. Debug token is accepted for the hackathon submission.
if (env.DEV || !env.VITE_APPCHECK_SITE_KEY) {
  (self as any).FIREBASE_APPCHECK_DEBUG_TOKEN = true;
}
initializeAppCheck(app, {
  provider: new ReCaptchaV3Provider(env.VITE_APPCHECK_SITE_KEY || "debug"),
  isTokenAutoRefreshEnabled: true,
});

export const auth = getAuth(app);
export const db = getFirestore(app);
export const ai = getAI(app, { backend: new GoogleAIBackend() });

// Remote Config: tune behaviour without redeploying.
const rc = getRemoteConfig(app);
rc.settings.minimumFetchIntervalMillis = 60_000;
rc.defaultConfig = {
  escalation_threshold: 0.65, // below this confidence, escalate to cloud
  cloud_enabled: true,        // global kill switch for cloud inference
  enhanced_enabled: true,     // toggle Gmail enhanced mode
  cloud_model: "",            // empty = SDK default cloud model
};
export type Config = { threshold: number; cloudEnabled: boolean; enhancedEnabled: boolean; cloudModel: string };
export async function loadConfig(): Promise<Config> {
  try { await fetchAndActivate(rc); } catch { /* use defaults */ }
  return {
    threshold: getValue(rc, "escalation_threshold").asNumber(),
    cloudEnabled: getValue(rc, "cloud_enabled").asBoolean(),
    enhancedEnabled: getValue(rc, "enhanced_enabled").asBoolean(),
    cloudModel: getValue(rc, "cloud_model").asString(),
  };
}
