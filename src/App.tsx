import { useEffect, useState } from "react";
import { loadConfig, type Config } from "./firebase";
import { classify, warmUpOnDevice, type Result } from "./engine/hybrid";
import { fetchRecent, signInWithGmail } from "./engine/gmail";
import { buildReport, type RiskReport } from "./engine/risk";
import { saveRisk, shareReport } from "./engine/store";

const defaults: Config = { threshold: 0.65, cloudEnabled: true, enhancedEnabled: true, cloudModel: "" };
const label = { safe: "Looks safe", suspicious: "Be careful", scam: "Likely a scam" } as const;

export default function App() {
  const [mode, setMode] = useState<"normal" | "enhanced">("normal");
  const [config, setConfig] = useState<Config>(defaults);
  const [localOnly, setLocalOnly] = useState(false);
  useEffect(() => { loadConfig().then(setConfig); }, []);

  return (
    <main>
      <header>
        <h1>ScamSense</h1>
        <p>Check a message in seconds. It stays on your device unless it needs a second opinion.</p>
        <nav role="tablist">
          <button role="tab" aria-selected={mode === "normal"} onClick={() => setMode("normal")}>Check a message</button>
          {config.enhancedEnabled && (
            <button role="tab" aria-selected={mode === "enhanced"} onClick={() => setMode("enhanced")}>Scan my Gmail</button>
          )}
        </nav>
        <label className="toggle">
          <input type="checkbox" checked={localOnly} onChange={(e) => setLocalOnly(e.target.checked)} />
          Keep everything on this device (never use cloud)
        </label>
      </header>
      {mode === "normal" ? <Normal config={config} localOnly={localOnly} /> : <Enhanced />}
    </main>
  );
}

function Normal({ config, localOnly }: { config: Config; localOnly: boolean }) {
  const [text, setText] = useState("");
  const [res, setRes] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [shared, setShared] = useState(false);

  async function check() {
    setBusy(true); setErr(""); setRes(null); setShared(false);
    try {
      await warmUpOnDevice(); // runs inside the click, as Chrome requires
      setRes(await classify(text, { localOnly, config }));
    } catch (e: any) { setErr(e.message ?? "Check failed. Try again."); }
    setBusy(false);
  }

  return (
    <section>
      <textarea value={text} onChange={(e) => setText(e.target.value)} rows={7}
        placeholder="Paste an SMS, WhatsApp message, email or link here" aria-label="Message to check" />
      <button className="primary" disabled={busy || text.trim().length < 5} onClick={check}>
        {busy ? "Checking…" : "Check message"}
      </button>
      {err && <p className="error" role="alert">{err}</p>}
      {res && (
        <article className={`verdict ${res.verdict}`}>
          <div className="strip" style={{ ["--p" as any]: res.verdict === "safe" ? 0.1 : res.verdict === "suspicious" ? 0.55 : 0.92 }} />
          <h2>{label[res.verdict]}</h2>
          <span className="badge">{res.source === "ON_DEVICE" ? "Checked on your device" : "Checked in the cloud"}</span>
          <p className="meta">Confidence {Math.round(res.confidence * 100)}%</p>
          {res.escalatedBecause && <p className="meta">Cloud used because: {res.escalatedBecause}. Personal details were removed first.</p>}
          <ul>{res.reasons.map((r) => <li key={r}>{r}</li>)}</ul>
          {res.verdict !== "safe" && !shared && (
            <button onClick={() => shareReport(text, res.verdict).then(() => setShared(true))}>
              Share anonymously to warn others
            </button>
          )}
          {shared && <p className="meta">Shared. Only a fingerprint of the message was sent.</p>}
        </article>
      )}
    </section>
  );
}

function Enhanced() {
  const [report, setReport] = useState<RiskReport | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function scan() {
    setBusy(true); setErr("");
    try {
      const token = await signInWithGmail();
      const r = buildReport(await fetchRecent(token));
      setReport(r);
      await saveRisk(r);
    } catch (e: any) { setErr(e.message ?? "Could not scan Gmail."); }
    setBusy(false);
  }

  return (
    <section>
      <p className="meta">
        Read-only access. We read sender, subject, headers and a short snippet of your last 30 days of email.
        Analysis happens in your browser. Email text is never stored or sent to our servers.
      </p>
      <button className="primary" disabled={busy} onClick={scan}>{busy ? "Scanning…" : "Sign in with Google and scan"}</button>
      {err && <p className="error" role="alert">{err}</p>}
      {report && (
        <article className={`verdict ${report.score >= 60 ? "scam" : report.score >= 30 ? "suspicious" : "safe"}`}>
          <div className="strip" style={{ ["--p" as any]: report.score / 100 }} />
          <h2>Account risk {report.score}/100</h2>
          <p className="meta">{report.scanned} emails scanned. These are warning signs, not proof of a break-in.</p>
          {report.accountSignals.map((s) => <p key={s}>{s}</p>)}
          <ul>
            {report.flags.map((f) => (
              <li key={f.id}><strong>{f.subject || "(no subject)"}</strong> from {f.from}<br />
                <span className="meta">{f.signals.join(" · ")}</span></li>
            ))}
          </ul>
          {report.actions.length > 0 && <><h3>What to do</h3><ul>{report.actions.map((a) => <li key={a}>{a}</li>)}</ul></>}
        </article>
      )}
    </section>
  );
}
