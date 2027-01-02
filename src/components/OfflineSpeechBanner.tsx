import { useEffect, useState } from "react";
import { Info, X, Download } from "lucide-react";
import { getSpeechStatus, installSpeechPack, SpeechStatus } from "../lib/offlineSpeech";

/** Compact, dismissible notice for offline voice pack status. */
export function OfflineSpeechBanner() {
  const [status, setStatus] = useState<SpeechStatus | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    getSpeechStatus("en-US").then(setStatus);
    getSpeechStatus("en-IN");
  }, []);

  if (dismissed || !status || status === "ready") return null;

  const download = async () => {
    setBusy(true);
    setFailed(false);
    const ok = await installSpeechPack("en-US");
    await installSpeechPack("en-IN").catch(() => false);
    await getSpeechStatus("en-IN");
    setStatus(await getSpeechStatus("en-US"));
    setFailed(!ok);
    setBusy(false);
  };

  const isDownloadable = status === "downloadable" || status === "downloading";

  return (
    <div
      role="status"
      className="mb-3 px-3.5 py-2 rounded-xl border border-amber-400/70 bg-amber-50/90 dark:bg-amber-950/30 text-amber-950 dark:text-amber-200 text-xs flex flex-wrap items-center justify-between gap-2"
    >
      <div className="flex items-center gap-2 min-w-0">
        <Info className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
        <span>
          {status === "unsupported"
            ? "On-device offline speech pack requires Chrome 139+. Standard browser speech recognition will be used when permitted."
            : status === "unavailable"
            ? "On-device offline speech pack isn't installed on this device. Standard browser microphone speech recognition will be used when available."
            : failed
            ? "Offline speech pack download failed. Check your connection and try again."
            : "Optional: Download the offline speech pack once to run voice recognition completely offline."}
        </span>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        {isDownloadable && (
          <button
            type="button"
            onClick={download}
            disabled={busy}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs cursor-pointer disabled:opacity-60"
          >
            <Download className="w-3.5 h-3.5" />
            {busy ? "Downloading…" : "Download pack"}
          </button>
        )}
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss speech notice"
          className="p-1 rounded-lg hover:bg-amber-200/60 dark:hover:bg-amber-900/50 text-amber-800 dark:text-amber-300 cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
