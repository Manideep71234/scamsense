import { addDoc, collection, doc, serverTimestamp, setDoc } from "firebase/firestore";
import { signInAnonymously } from "firebase/auth";
import { auth, db } from "../firebase";
import { redact, sha256 } from "./redact";
import type { Verdict } from "./hybrid";
import type { RiskReport } from "./risk";

/** Opt-in: shares only a hash of the redacted text plus the verdict. Deterministic ID prevents duplicate spam. */
export async function shareReport(text: string, verdict: Verdict) {
  if (!auth || !db) throw new Error("Firebase is not configured.");
  const user = auth.currentUser ?? (await signInAnonymously(auth)).user;
  const hash = await sha256(redact(text));
  await setDoc(doc(db, "reports", `${hash}_${user.uid}`), {
    hash,
    verdict,
    uid: user.uid,
    ts: serverTimestamp(),
  });
}

export async function saveRisk(r: RiskReport) {
  if (!auth || !db) return;
  const u = auth.currentUser;
  if (!u) return;
  await addDoc(collection(db, "users", u.uid, "riskHistory"), {
    score: r.score, flagged: r.flags.length, scanned: r.scanned, ts: serverTimestamp(),
  });
}
