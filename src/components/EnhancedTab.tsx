import { useState } from "react";
import { disconnectGmail, fetchRecent, signInWithGmail } from "../engine/gmail";
import { warmUpOnDevice } from "../engine/hybrid";
import { buildReport, enrichWithOnDeviceOpinion, type RiskReport } from "../engine/risk";
import { saveRisk } from "../engine/store";
import type { Lang, Strings } from "../i18n";
import { formatError } from "../utils/errors";

export type NanoStatus = "idle" | "downloading" | "ready" | "unavailable";

interface Props {
  t: Strings;
  lang: Lang;
  nanoStatus: NanoStatus;
  nanoProgress: number;
  onNanoStatusChange: (status: NanoStatus, progress?: number) => void;
}

export default function EnhancedTab({ t, lang, nanoStatus, nanoProgress, onNanoStatusChange }: Props) {
  const [report, setReport] = useState<RiskReport | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [stage, setStage] = useState("");
  const [err, setErr] = useState("");

  async function enableNano() {
    onNanoStatusChange("downloading", 0);
    const ok = await warmUpOnDevice((p) => onNanoStatusChange("downloading", Math.round(p * 100)));
    onNanoStatusChange(ok ? "ready" : "unavailable", ok ? 100 : 0);
  }

  async function scan() {
    setBusy(true);
    setErr("");
    setStage(t.stageSigningIn);
    try {
      // Call signInWithGmail() FIRST directly inside the user click so Chrome preserves transient user activation.
      const accessToken = await signInWithGmail();
      setToken(accessToken);
      setStage(t.stageFetching);
      const mails = await fetchRecent(accessToken);
      const baseReport = buildReport(mails, lang);

      let finalReport = baseReport;
      if (nanoStatus === "ready") {
        setStage(baseReport.flags.length ? t.stageNano : t.stageFinalizing);
        finalReport = await enrichWithOnDeviceOpinion(baseReport, mails, lang);
      }
      setReport(finalReport);
      try { await saveRisk(finalReport); } catch { /* risk history save is best-effort */ }
    } catch (e) {
      setErr(formatError(e, t, t.errGenericGmail));
    }
    setStage("");
    setBusy(false);
  }

  async function disconnect() {
    await disconnectGmail();
    setToken(null);
    setReport(null);
    setErr("");
  }

  const nanoLabel =
    nanoStatus === "ready" ? t.nanoStatusReady
      : nanoStatus === "downloading" ? `${t.nanoStatusDownloading} ${nanoProgress}%`
        : nanoStatus === "unavailable" ? t.nanoStatusUnavailable
          : t.nanoStatusIdle;

  return (
    <section>
      <p className="meta">{t.gmailPrivacyNote}</p>

      <div className="nano-bar">
        <button
          type="button"
          className="chip"
          disabled={nanoStatus === "downloading" || nanoStatus === "ready"}
          onClick={enableNano}
        >
          {t.nanoEnableBtn}
        </button>
        <span className="meta" role="status" aria-live="polite">{nanoLabel}</span>
      </div>

      <div className="actions-row">
        <button className="primary" disabled={busy} aria-busy={busy} onClick={scan}>
          {busy ? t.gmailScanningBtn : t.gmailScanBtn}
        </button>
        {(token || report) && (
          <button type="button" className="chip" onClick={disconnect}>
            {t.disconnectGmail}
          </button>
        )}
        {busy && stage && <span className="meta" role="status" aria-live="polite">{stage}</span>}
      </div>

      {(token || report) && (
        <p className="meta">
          <a href="https://myaccount.google.com/permissions" target="_blank" rel="noreferrer">
            {t.revokeAccessLink}
          </a>
        </p>
      )}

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
          <span className="badge">{report.nanoUsed ? t.nanoOpinionActive : t.nanoNotUsed}</span>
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
                  <strong>{f.subject || t.noSubject}</strong> — {f.from} <span className="meta">({f.points}/100)</span>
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
