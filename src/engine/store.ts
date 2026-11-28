import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { signInAnonymously } from "firebase/auth";
import { auth, db } from "../firebase";
import { redact, sha256 } from "./redact";
import type { Verdict } from "./hybrid";
import type { RiskReport } from "./risk";

/** Opt-in: shares only a hash of the redacted text plus the verdict. Raw text never leaves the device. */
export async function shareReport(text: string, verdict: Verdict) {
  const user = auth.currentUser ?? (await signInAnonymously(auth)).user;
  await addDoc(collection(db, "reports"), {
    hash: await sha256(redact(text)), verdict, uid: user.uid, ts: serverTimestamp(),
  });
}

export async function saveRisk(r: RiskReport) {
  const u = auth.currentUser;
  if (!u) return;
  await addDoc(collection(db, "users", u.uid, "riskHistory"), {
    score: r.score, flagged: r.flags.length, scanned: r.scanned, ts: serverTimestamp(),
  });
}
