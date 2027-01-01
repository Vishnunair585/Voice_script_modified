import { useEffect, useState } from "react";
import { getSpeechStatus, installSpeechPack, SpeechStatus } from "../lib/offlineSpeech";

/** Shown only while offline voice input is not yet usable on this computer. */
export function OfflineSpeechBanner() {
  const [status, setStatus] = useState<SpeechStatus | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    getSpeechStatus("en-US").then(setStatus);
    getSpeechStatus("en-IN"); // remembers whether the Indian English pack is present
  }, []);

  if (!status || status === "ready") return null;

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

  return (
    <div role="alert" className="mb-3 p-3 rounded-xl border-2 border-amber-500 bg-amber-50 text-amber-950 text-sm flex flex-wrap items-center justify-between gap-3">
      <span>
        {status === "unsupported"
          ? "This browser cannot recognise speech offline. Use an up-to-date Google Chrome (version 139 or newer)."
          : status === "unavailable"
          ? "Offline speech recognition is not available on this computer."
          : failed
          ? "Download failed. Check the internet connection and try again."
          : "Before the first exam, download the offline speech pack once (needs internet)."}
      </span>
      {(status === "downloadable" || status === "downloading") && (
        <button type="button" onClick={download} disabled={busy} className="px-3 py-1.5 rounded-lg bg-amber-600 text-white font-bold text-xs cursor-pointer disabled:opacity-60">
          {busy ? "Downloading…" : "Download speech pack"}
        </button>
      )}
    </div>
  );
}
