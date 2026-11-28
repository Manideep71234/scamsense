import { useEffect, useState } from "react";
import { loadConfig, type Config } from "./firebase";
import { classify, warmUpOnDevice, type Result } from "./engine/hybrid";
import { fetchRecent, signInWithGmail } from "./engine/gmail";
import { buildReport, enrichWithOnDeviceOpinion, type RiskReport } from "./engine/risk";
import { saveRisk, shareReport } from "./engine/store";
import { SCAM_EXAMPLES } from "./data/examples";
import { LANG_LABELS, STRINGS, type Lang, type Strings } from "./i18n";

const defaults: Config = { threshold: 0.65, cloudEnabled: true, enhancedEnabled: true, cloudModel: "" };

function formatError(e: unknown, fallback: string): string {
  const msg = e instanceof Error ? e.message : String(e ?? "");
  if (!msg) return fallback;
  if (msg.includes("popup-blocked")) return "Popup was blocked by your browser. Allow popups for this site and try again.";
  if (msg.includes("popup-closed-by-user")) return "Sign-in was cancelled. Click the button again and select your Google account.";
  if (msg.includes("unauthorized-domain")) return "This domain is not authorized in Firebase Auth. Add it under Authentication → Settings → Authorized domains.";
  if (msg.includes("insufficient") || msg.includes("403")) return "Gmail read-only permission was not granted, or your account is not added as an OAuth test user.";
  if (msg.includes("appCheck") || msg.includes("AppCheck")) return "Firebase App Check failed. Verify your debug token or reCAPTCHA site key in .env.";
  if (msg.includes("API key") || msg.includes("projectId")) return "Firebase is not configured. Fill in your VITE_FIREBASE_* values in .env.";
  return msg;
}

export default function App() {
  const [mode, setMode] = useState<"normal" | "enhanced">("normal");
  const [config, setConfig] = useState<Config>(defaults);
  const [localOnly, setLocalOnly] = useState(false);
  const [lang, setLang] = useState<Lang>("en");
  useEffect(() => { loadConfig().then(setConfig); }, []);

  const t = STRINGS[lang];

  return (
    <main>
      <header>
        <div className="header-top">
          <h1>ScamSense</h1>
          <div className="lang-switch" role="group" aria-label={t.langLabel}>
            {(Object.keys(LANG_LABELS) as Lang[]).map((code) => (
              <button
                key={code}
                type="button"
                aria-pressed={lang === code}
                onClick={() => setLang(code)}
              >
                {LANG_LABELS[code]}
              </button>
            ))}
          </div>
        </div>
        <p>{t.tagline}</p>
        <nav role="tablist">
          <button role="tab" aria-selected={mode === "normal"} onClick={() => setMode("normal")}>{t.tabCheck}</button>
          {config.enhancedEnabled && (
            <button role="tab" aria-selected={mode === "enhanced"} onClick={() => setMode("enhanced")}>{t.tabGmail}</button>
          )}
        </nav>
        <label className="toggle">
          <input type="checkbox" checked={localOnly} onChange={(e) => setLocalOnly(e.target.checked)} />
          {t.localOnlyLabel}
        </label>
      </header>

      {mode === "normal" ? <Normal config={config} localOnly={localOnly} t={t} /> : <Enhanced t={t} />}

      <footer className="arch-note">
        <strong>{t.howHybridWorks}:</strong>{" "}
        {t.hybridPipeline} {Math.round(config.threshold * 100)}%
        {localOnly || !config.cloudEnabled ? " (cloud off)" : ""}.
      </footer>
    </main>
  );
}

function Normal({ config, localOnly, t }: { config: Config; localOnly: boolean; t: Strings }) {
  const [text, setText] = useState("");
  const [res, setRes] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [shared, setShared] = useState(false);

  const verdictLabel = { safe: t.verdictSafe, suspicious: t.verdictSuspicious, scam: t.verdictScam } as const;

  async function check() {
    setBusy(true); setErr(""); setRes(null); setShared(false);
    try {
      await warmUpOnDevice(); // runs inside the click, as Chrome requires
      setRes(await classify(text, { localOnly, config }));
    } catch (e) {
      setErr(formatError(e, "Check failed. Check your connection or try local-only mode in desktop Chrome 139+."));
    }
    setBusy(false);
  }

  async function handleShare() {
    if (!res) return;
    try {
      await shareReport(text, res.verdict);
      setShared(true);
    } catch (e) {
      setErr(formatError(e, "Could not share fingerprint. Check Firestore rules and connection."));
    }
  }

  return (
    <section>
      <div className="examples" role="group" aria-label={t.examplesLabel}>
        <span className="meta">{t.examplesLabel}</span>
        {SCAM_EXAMPLES.map((ex) => (
          <button
            key={ex.id}
            type="button"
            className="chip"
            onClick={() => { setText(ex.text); setErr(""); setRes(null); setShared(false); }}
          >
            {t[ex.labelKey]}
          </button>
        ))}
      </div>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={7}
        placeholder={t.placeholder}
        aria-label={t.placeholder}
      />

      <div className="actions-row">
        <button className="primary" disabled={busy || text.trim().length < 5} aria-busy={busy} onClick={check}>
          {busy ? t.checkingBtn : t.checkBtn}
        </button>
        {busy && <span className="meta" role="status" aria-live="polite">{t.checkingHint}</span>}
      </div>

      {err && <p className="error" role="alert">{err}</p>}

      {!res && !busy && !err && (
        <p className="empty-state meta">{t.emptyNormalHint}</p>
      )}

      {res && (
        <article className={`verdict ${res.verdict}`} aria-live="polite">
          <div className="strip" style={{ ["--p" as string]: res.verdict === "safe" ? 0.1 : res.verdict === "suspicious" ? 0.55 : 0.92 }} />
          <h2>{verdictLabel[res.verdict]}</h2>
          <span className="badge">{res.source === "ON_DEVICE" ? t.sourceOnDevice : t.sourceInCloud}</span>
          <p className="meta">{t.confidence} {Math.round(res.confidence * 100)}%</p>
          {res.escalatedBecause && (
            <p className="meta">{t.cloudUsedBecause} {res.escalatedBecause}. {t.redactedNote}</p>
          )}
          <ul>{res.reasons.map((r) => <li key={r}>{r}</li>)}</ul>
          {res.verdict !== "safe" && !shared && (
            <button type="button" onClick={handleShare}>{t.shareBtn}</button>
          )}
          {shared && <p className="meta">{t.sharedDone}</p>}
        </article>
      )}
    </section>
  );
}

function Enhanced({ t }: { t: Strings }) {
  const [report, setReport] = useState<RiskReport | null>(null);
  const [busy, setBusy] = useState(false);
  const [stage, setStage] = useState("");
  const [err, setErr] = useState("");

  async function scan() {
    setBusy(true); setErr(""); setStage("Signing in with Google…");
    try {
      await warmUpOnDevice();
      const token = await signInWithGmail();
      setStage("Fetching last 30 days of headers & snippets…");
      const mails = await fetchRecent(token);
      const baseReport = buildReport(mails);
      setStage(baseReport.flags.length ? "Running on-device Nano second opinion on flagged emails…" : "Finalizing risk report…");
      const enriched = await enrichWithOnDeviceOpinion(baseReport, mails);
      setReport(enriched);
      try { await saveRisk(enriched); } catch { /* risk history save is best-effort */ }
    } catch (e) {
      setErr(formatError(e, "Could not scan Gmail. Ensure popups are allowed and you granted read-only Gmail access."));
    }
    setStage("");
    setBusy(false);
  }

  return (
    <section>
      <p className="meta">{t.gmailPrivacyNote}</p>
      <div className="actions-row">
        <button className="primary" disabled={busy} aria-busy={busy} onClick={scan}>
          {busy ? t.gmailScanningBtn : t.gmailScanBtn}
        </button>
        {busy && stage && <span className="meta" role="status" aria-live="polite">{stage}</span>}
      </div>

      {err && <p className="error" role="alert">{err}</p>}

      {!report && !busy && !err && (
        <div className="empty-state">
          <h3>{t.gmailEmptyTitle}</h3>
          <p className="meta">{t.gmailEmptyBody}</p>
        </div>
      )}

      {report && (
        <article className={`verdict ${report.score >= 60 ? "scam" : report.score >= 30 ? "suspicious" : "safe"}`} aria-live="polite">
          <div className="strip" style={{ ["--p" as string]: report.score / 100 }} />
          <h2>{t.accountRisk} {report.score}/100</h2>
          <p className="meta">{report.scanned} {t.scannedSummary}</p>
          {report.nanoUsed && <span className="badge">{t.nanoOpinionActive}</span>}
          {report.accountSignals.map((s) => <p key={s}>{s}</p>)}
          {report.flags.length === 0 ? (
            <div className="empty-state">
              <h3>{t.gmailCleanTitle}</h3>
              <p className="meta">{t.gmailCleanBody}</p>
            </div>
          ) : (
            <ul>
              {report.flags.map((f) => (
                <li key={f.id}>
                  <strong>{f.subject || "(no subject)"}</strong> from {f.from} <span className="meta">({f.points}/100)</span>
                  <br />
                  <span className="meta">{f.signals.join(" · ")}</span>
                  {f.aiReason && <><br /><span className="nano-note">{f.aiReason}</span></>}
                </li>
              ))}
            </ul>
          )}
          {report.actions.length > 0 && <><h3>{t.whatToDo}</h3><ul>{report.actions.map((a) => <li key={a}>{a}</li>)}</ul></>}
        </article>
      )}
    </section>
  );
}
