/**
 * Speech recognition wrapper that prefers on-device processing (Chrome 139+)
 * whenever an offline language pack is genuinely installed, and falls back
 * gracefully to standard browser SpeechRecognition otherwise.
 */
const Recognition: any =
  typeof window !== "undefined"
    ? (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    : undefined;

export const onDeviceSupported =
  !!Recognition &&
  "processLocally" in Recognition.prototype &&
  typeof Recognition.available === "function";

export type SpeechStatus = "ready" | "downloadable" | "downloading" | "unavailable" | "unsupported";

const readyLangs = new Set<string>();

export async function getSpeechStatus(lang = "en-US"): Promise<SpeechStatus> {
  if (!onDeviceSupported) return "unsupported";
  try {
    const result = await Recognition.available({ langs: [lang], processLocally: true });
    if (result === "available") {
      readyLangs.add(lang);
      return "ready";
    }
    return result as SpeechStatus;
  } catch {
    return "unavailable";
  }
}

/** One-time download of the language pack. Needs internet and a user click. */
export async function installSpeechPack(lang = "en-US"): Promise<boolean> {
  if (!onDeviceSupported) return false;
  try {
    return await Recognition.install({ langs: [lang], processLocally: true });
  } catch (err) {
    console.error("Speech pack install failed:", err);
    return false;
  }
}

/** Creates a recognizer using on-device processing only when the pack is actually installed. */
export function createRecognizer(lang = "en-IN"): any {
  const recognizer = new Recognition();
  if (onDeviceSupported && (readyLangs.has(lang) || readyLangs.has("en-US"))) {
    recognizer.processLocally = true;
    recognizer.lang = readyLangs.has(lang) ? lang : "en-US";
  } else {
    recognizer.lang = lang || "en-IN";
  }
  return recognizer;
}

export function isPermissionPolicyError(err: unknown): boolean {
  const msg = String((err as any)?.message || err || "").toLowerCase();
  return (
    msg.includes("permission policy") ||
    msg.includes("permissions policy") ||
    msg.includes("not allowed") ||
    msg.includes("securityerror") ||
    msg.includes("access denied")
  );
}

export function formatSpeechErrorMessage(err: unknown): string {
  if (isPermissionPolicyError(err)) {
    return "Browser or preview frame blocked live SpeechRecognition permission. Use Chrome/Edge with microphone allowed (or open in a dedicated tab). You can still calibrate audio levels, test TTS, and use clickable voice commands below.";
  }
  const msg = String((err as any)?.message || err || "");
  return msg || "Could not start speech recognition.";
}

/** Errors after which restarting the microphone would only loop. */
export const FATAL_SPEECH_ERRORS = new Set([
  "not-allowed",
  "service-not-allowed",
  "language-not-supported",
  "audio-capture",
]);

/** Make spoken feedback use a voice installed on this computer rather than an online one. */
export function preferLocalVoices(): void {
  const synth = window.speechSynthesis;
  if (!synth) return;
  synth.getVoices();
  const speak = synth.speak.bind(synth);
  synth.speak = (utterance: SpeechSynthesisUtterance) => {
    if (!utterance.voice) {
      const local = synth.getVoices().find((v) => v.localService && v.lang.startsWith("en"));
      if (local) utterance.voice = local;
    }
    speak(utterance);
  };
}
