import { initializeApp, type FirebaseApp } from "firebase/app";
import { initializeAppCheck, ReCaptchaV3Provider } from "firebase/app-check";
import { getAuth, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";
import { getAI, GoogleAIBackend, type AI } from "firebase/ai";
import { getRemoteConfig, fetchAndActivate, getValue, type RemoteConfig } from "firebase/remote-config";

const env = import.meta.env;
export const isFirebaseConfigured = Boolean(
  env.VITE_FIREBASE_API_KEY && env.VITE_FIREBASE_PROJECT_ID && env.VITE_FIREBASE_APP_ID
);
export const isAppCheckMissingInProd = !env.DEV && !env.VITE_APPCHECK_SITE_KEY;

export let app: FirebaseApp = undefined as unknown as FirebaseApp;
export let auth: Auth = undefined as unknown as Auth;
export let db: Firestore = undefined as unknown as Firestore;
export let ai: AI = undefined as unknown as AI;
let rc: RemoteConfig | null = null;

if (isFirebaseConfigured) {
  try {
    app = initializeApp({
      apiKey: env.VITE_FIREBASE_API_KEY,
      authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
      projectId: env.VITE_FIREBASE_PROJECT_ID,
      appId: env.VITE_FIREBASE_APP_ID,
      messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    });

    // App Check is required by Firebase AI Logic.
    // Debug token is enabled ONLY in dev; production requires VITE_APPCHECK_SITE_KEY.
    if (env.DEV) {
      (globalThis as unknown as { FIREBASE_APPCHECK_DEBUG_TOKEN?: boolean }).FIREBASE_APPCHECK_DEBUG_TOKEN = true;
    }
    if (env.DEV || env.VITE_APPCHECK_SITE_KEY) {
      initializeAppCheck(app, {
        provider: new ReCaptchaV3Provider(env.VITE_APPCHECK_SITE_KEY || "debug"),
        isTokenAutoRefreshEnabled: true,
      });
    }

    auth = getAuth(app);
    db = getFirestore(app);
    ai = getAI(app, { backend: new GoogleAIBackend() });

    // Remote Config: tune behaviour without redeploying.
    rc = getRemoteConfig(app);
    rc.settings.minimumFetchIntervalMillis = 60_000;
    rc.defaultConfig = {
      escalation_threshold: 0.65, // below this confidence, escalate to cloud
      cloud_enabled: true,        // global kill switch for cloud inference
      enhanced_enabled: true,     // toggle Gmail enhanced mode
      cloud_model: "",            // empty = SDK default cloud model
    };
  } catch (err) {
    console.warn("Firebase initialization failed:", err);
  }
}

export type Config = { threshold: number; cloudEnabled: boolean; enhancedEnabled: boolean; cloudModel: string };
const DEFAULT_CONFIG: Config = { threshold: 0.65, cloudEnabled: true, enhancedEnabled: true, cloudModel: "" };

export async function loadConfig(): Promise<Config> {
  if (!rc) return DEFAULT_CONFIG;
  try { await fetchAndActivate(rc); } catch { /* use defaults */ }
  return {
    threshold: getValue(rc, "escalation_threshold").asNumber(),
    cloudEnabled: getValue(rc, "cloud_enabled").asBoolean(),
    enhancedEnabled: getValue(rc, "enhanced_enabled").asBoolean(),
    cloudModel: getValue(rc, "cloud_model").asString(),
  };
}
