/**
 * Keeps speech on the device. By default Chrome sends microphone audio to a
 * server; `processLocally` (Chrome 139+) uses an installed language pack instead.
 */
const Recognition: any =
  (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

export const onDeviceSupported =
  !!Recognition && "processLocally" in Recognition.prototype && typeof Recognition.available === "function";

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

/** A recognizer pinned to on-device processing. Falls back to en-US if `lang` has no pack. */
export function createRecognizer(lang = "en-US"): any {
  const recognizer = new Recognition();
  if (onDeviceSupported) recognizer.processLocally = true;
  recognizer.lang = readyLangs.has(lang) ? lang : "en-US";
  return recognizer;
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
