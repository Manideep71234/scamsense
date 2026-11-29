import { lazy, Suspense, useEffect, useState } from "react";
import { isAppCheckMissingInProd, isFirebaseConfigured, loadConfig, type Config } from "./firebase";
import { classify, warmUpOnDevice, type Result } from "./engine/hybrid";
import { shareReport } from "./engine/store";
import { SCAM_EXAMPLES } from "./data/examples";
import { LANG_LABELS, STRINGS, type Lang, type Strings } from "./i18n";
import { formatError } from "./utils/errors";
import type { NanoStatus } from "./components/EnhancedTab";

const EnhancedTab = lazy(() => import("./components/EnhancedTab"));
const defaults: Config = { threshold: 0.65, cloudEnabled: true, enhancedEnabled: true, cloudModel: "" };

export default function App() {
  const [mode, setMode] = useState<"normal" | "enhanced">("normal");
  const [config, setConfig] = useState<Config>(defaults);
  const [localOnly, setLocalOnly] = useState(false);
  const [lang, setLang] = useState<Lang>("en");
  const [nanoStatus, setNanoStatus] = useState<NanoStatus>("idle");
  const [nanoProgress, setNanoProgress] = useState(0);

  useEffect(() => { loadConfig().then(setConfig); }, []);

  const t = STRINGS[lang];
  const handleNanoStatus = (status: NanoStatus, progress = 0) => {
    setNanoStatus(status);
    setNanoProgress(progress);
  };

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
        {!isFirebaseConfigured && (
          <p className="error" role="alert">{t.firebaseUnconfigured}</p>
        )}
        {isFirebaseConfigured && isAppCheckMissingInProd && (
          <p className="error" role="alert">{t.appCheckMissing}</p>
        )}
      </header>

      {mode === "normal" ? (
        <Normal
          config={config}
          localOnly={localOnly}
          lang={lang}
          t={t}
          onNanoReady={(ok) => handleNanoStatus(ok ? "ready" : "unavailable", ok ? 100 : 0)}
        />
      ) : (
        <Suspense fallback={<p className="meta" role="status">{t.checkingBtn}</p>}>
          <EnhancedTab
            t={t}
            lang={lang}
            nanoStatus={nanoStatus}
            nanoProgress={nanoProgress}
            onNanoStatusChange={handleNanoStatus}
          />
        </Suspense>
      )}

      <footer className="arch-note">
        <strong>{t.howHybridWorks}:</strong>{" "}
        {t.hybridPipeline} {Math.round(config.threshold * 100)}%
        {localOnly || !config.cloudEnabled ? ` ${t.cloudOff}` : ""}.
      </footer>
    </main>
  );
}

function Normal({
  config,
  localOnly,
  lang,
  t,
  onNanoReady,
}: {
  config: Config;
  localOnly: boolean;
  lang: Lang;
  t: Strings;
  onNanoReady: (ok: boolean) => void;
}) {
  const [text, setText] = useState("");
  const [res, setRes] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [shared, setShared] = useState(false);

  const verdictLabel = { safe: t.verdictSafe, suspicious: t.verdictSuspicious, scam: t.verdictScam } as const;

  async function check() {
    setBusy(true); setErr(""); setRes(null); setShared(false);
    try {
      const ok = await warmUpOnDevice(); // runs inside user click, as Chrome requires
      onNanoReady(ok);
      setRes(await classify(text, { localOnly, config, lang }));
    } catch (e) {
      setErr(formatError(e, t, t.errGenericCheck));
    }
    setBusy(false);
  }

  async function handleShare() {
    if (!res) return;
    try {
      await shareReport(text, res.verdict);
      setShared(true);
    } catch (e) {
      setErr(formatError(e, t, t.errShareFailed));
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
