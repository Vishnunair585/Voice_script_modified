import React, { useState, useEffect, useRef } from "react";
import { ExamCandidate, ExamPaper, SheetSize, SheetOrientation } from "../../types";
import {
  Mic,
  Volume2,
  Play,
  ArrowLeft,
  CheckCircle2,
  Shield,
  Clock,
  Award,
  FileText,
  AlertCircle,
} from "lucide-react";
import {
  createRecognizer,
  FATAL_SPEECH_ERRORS,
  formatSpeechErrorMessage,
} from "../../lib/offlineSpeech";
import { stripFillerWords } from "../../lib/voiceCommands";
import { getSheetDimensions } from "../../lib/sheetDimensions";
import { soundFeedback } from "../../lib/speechAccuracy";

interface ExamInstructionsProps {
  candidate: ExamCandidate;
  paper: ExamPaper;
  onBeginExam: () => void;
  onBackToLogin: () => void;
  selectedDialect?: string;
  sheetSize?: SheetSize;
  sheetOrientation?: SheetOrientation;
}

export function ExamInstructions({
  candidate,
  paper,
  onBeginExam,
  onBackToLogin,
  selectedDialect = "en-IN",
  sheetSize = "A4",
  sheetOrientation = "Portrait",
}: ExamInstructionsProps) {
  const [micTested, setMicTested] = useState(false);
  const [micVolume, setMicVolume] = useState(0);
  const [micError, setMicError] = useState<string | null>(null);
  const [ttsTested, setTtsTested] = useState(false);
  const [activeTab, setActiveTab] = useState<"cheatsheet" | "rules" | "security">("cheatsheet");
  const [spokenVoiceNotice, setSpokenVoiceNotice] = useState<string | null>(null);
  const [voiceTriggerActive, setVoiceTriggerActive] = useState(false);
  const [voiceTriggerError, setVoiceTriggerError] = useState<string | null>(null);
  const [lastHeard, setLastHeard] = useState("");
  const highContrast = candidate.accommodations.highContrast;

  const sheetSpec = getSheetDimensions(sheetSize, sheetOrientation);

  const onBeginExamRef = useRef(onBeginExam);
  onBeginExamRef.current = onBeginExam;
  const triggeredRef = useRef(false);

  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const multiplier =
    candidate.accommodations.extraTime === "2x"
      ? 2.0
      : candidate.accommodations.extraTime === "1.5x"
      ? 1.5
      : candidate.accommodations.extraTime === "1.25x"
      ? 1.25
      : 1.0;
  const effectiveMinutes = Math.round(paper.totalMinutes * multiplier);

  const startMicTest = async () => {
    try {
      setMicError(null);
      if (!navigator.mediaDevices?.getUserMedia) {
        setMicError("Microphone API is unavailable in this browser.");
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      audioContextRef.current = ctx;
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      analyserRef.current = analyser;

      const source = ctx.createMediaStreamSource(stream);
      source.connect(analyser);

      const buffer = new Uint8Array(analyser.frequencyBinCount);
      const checkVolume = () => {
        analyser.getByteFrequencyData(buffer);
        let sum = 0;
        for (let i = 0; i < buffer.length; i++) sum += buffer[i];
        const avg = sum / buffer.length;
        setMicVolume(Math.min(100, Math.round((avg / 128) * 100)));
        if (avg > 12) {
          setMicTested(true);
        }
        animFrameRef.current = requestAnimationFrame(checkVolume);
      };
      checkVolume();
    } catch (err) {
      setMicError(formatSpeechErrorMessage(err));
    }
  };

  const stopMicTest = () => {
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop());
    if (audioContextRef.current && audioContextRef.current.state !== "closed") {
      audioContextRef.current.close().catch(() => {});
    }
  };

  useEffect(() => {
    startMicTest();
    return () => stopMicTest();
  }, []);

  const testTtsSpeech = () => {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(
      `Audio test confirmed for candidate ${candidate.candidateName}. VoiceScript is ready for your ${paper.title} examination.`
    );
    utterance.rate = candidate.accommodations.speechRate || 1.0;
    utterance.onend = () => setTtsTested(true);
    window.speechSynthesis.speak(utterance);
    setTtsTested(true);
  };

  // Continuous, filler-tolerant voice trigger for "begin exam" / "start exam" / "begin examination"
  useEffect(() => {
    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) {
      setVoiceTriggerError("Speech recognition is not supported in this browser.");
      return;
    }

    let mounted = true;
    let shouldRestart = true;
    let recognizer: any = null;

    const triggerStart = (phrase: string) => {
      if (triggeredRef.current) return;
      triggeredRef.current = true;
      shouldRestart = false;
      soundFeedback.play("command_success");
      setSpokenVoiceNotice(`Command recognized: "${phrase}" — Starting exam…`);
      try {
        recognizer?.stop();
      } catch {}
      setTimeout(() => {
        if (mounted) onBeginExamRef.current();
      }, 350);
    };

    const matchesBeginCommand = (raw: string): boolean => {
      const cleaned = stripFillerWords(raw);
      if (!cleaned) return false;
      return (
        /\b(?:begin|start|commence|launch|open)\s+(?:the\s+|my\s+)?(?:exam|examination|test|paper|session)(?:\s+now)?\b/i.test(cleaned) ||
        /\b(?:begin|start|commence)\s+now\b/i.test(cleaned) ||
        /^(?:begin|start|commence|let'?s\s+(?:begin|start))$/i.test(cleaned)
      );
    };

    const init = () => {
      if (!mounted || triggeredRef.current) return;
      try {
        recognizer = createRecognizer(selectedDialect || "en-IN");
        recognizer.continuous = true;
        recognizer.interimResults = true;
        recognizer.maxAlternatives = 3;

        recognizer.onstart = () => {
          if (!mounted) return;
          setVoiceTriggerActive(true);
          setVoiceTriggerError(null);
        };

        recognizer.onresult = (event: any) => {
          if (!mounted || triggeredRef.current) return;
          for (let i = event.resultIndex; i < event.results.length; i++) {
            const result = event.results[i];
            for (let a = 0; a < result.length; a++) {
              const phrase = result[a]?.transcript?.trim() || "";
              if (!phrase) continue;
              setLastHeard(phrase);
              if (matchesBeginCommand(phrase)) {
                triggerStart(phrase);
                return;
              }
            }
          }
        };

        recognizer.onerror = (event: any) => {
          if (!mounted) return;
          if (event.error === "no-speech" || event.error === "aborted") return;
          if (FATAL_SPEECH_ERRORS.has(event.error)) {
            shouldRestart = false;
            setVoiceTriggerActive(false);
            setVoiceTriggerError(formatSpeechErrorMessage(event.error));
          }
        };

        recognizer.onend = () => {
          if (!mounted || !shouldRestart || triggeredRef.current) {
            setVoiceTriggerActive(false);
            return;
          }
          setTimeout(() => {
            if (mounted && shouldRestart && !triggeredRef.current) {
              try {
                recognizer.start();
              } catch {
                init();
              }
            }
          }, 250);
        };

        recognizer.start();
      } catch (err) {
        shouldRestart = false;
        setVoiceTriggerActive(false);
        setVoiceTriggerError(formatSpeechErrorMessage(err));
      }
    };

    init();

    return () => {
      mounted = false;
      shouldRestart = false;
      try {
        recognizer?.stop();
      } catch {}
    };
  }, [selectedDialect]);

  return (
    <div
      className={`min-h-[80vh] py-6 px-2 sm:px-6 transition-colors ${
        highContrast
          ? "bg-black text-yellow-300 font-bold"
          : "text-stone-900 dark:text-stone-100"
      }`}
    >
      <div className="max-w-5xl mx-auto">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
          <button
            type="button"
            onClick={onBackToLogin}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border font-semibold text-xs transition-colors cursor-pointer ${
              highContrast
                ? "border-yellow-400 bg-black text-yellow-300 hover:bg-yellow-950/40"
                : "border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800"
            }`}
          >
            <ArrowLeft className={`w-4 h-4 ${highContrast ? "text-yellow-400" : "text-stone-600 dark:text-stone-300"}`} />
            <span>Previous Page (Candidate Login)</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`text-xs font-mono font-bold px-3 py-1 rounded-full inline-flex items-center gap-1.5 border ${
                highContrast
                  ? "bg-black border-yellow-400 text-yellow-300"
                  : "bg-[#fbeee9] dark:bg-[#382320] border-[#e07a5f]/40 text-[#b44c33] dark:text-[#f4978e]"
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              {sheetSpec.label} • {sheetSpec.orientation}
            </span>

            <span
              className={`text-xs font-mono font-bold px-3 py-1 rounded-full ${
                highContrast
                  ? "bg-yellow-950 border border-yellow-400 text-yellow-300"
                  : "bg-stone-200 dark:bg-stone-800 text-stone-700 dark:text-stone-300"
              }`}
            >
              Candidate: {candidate.candidateName} ({candidate.candidateId})
            </span>
          </div>
        </div>

        {/* Header summary */}
        <div
          className={`${
            highContrast
              ? "bg-black border-2 border-yellow-400 text-yellow-300"
              : "bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800"
          } rounded-2xl p-6 shadow-sm mb-5`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className={`text-xs font-mono font-bold tracking-wider uppercase ${highContrast ? "text-yellow-400" : "text-blue-600 dark:text-blue-400"}`}>
                Official Examination Brief
              </span>
              <h1 className="text-2xl sm:text-3xl font-black mt-1">{paper.title}</h1>
              <p className={`text-sm mt-1 ${highContrast ? "text-yellow-200" : "text-stone-500 dark:text-stone-400"}`}>
                Code: <span className="font-mono font-bold">{paper.code}</span> • Subject:{" "}
                <span className="font-semibold">{paper.subject}</span> • Questions:{" "}
                <span className="font-semibold">{paper.questions.length}</span> • Total Marks:{" "}
                <span className="font-semibold">{paper.totalMarks}</span>
              </p>
            </div>

            <div
              className={`flex sm:flex-col items-end justify-between sm:justify-center p-3 rounded-xl border ${
                highContrast
                  ? "bg-yellow-950/60 border-yellow-400"
                  : "bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-900"
              }`}
            >
              <span className={`text-xs font-bold flex items-center gap-1.5 uppercase tracking-wider ${highContrast ? "text-yellow-300" : "text-blue-800 dark:text-blue-300"}`}>
                <Clock className="w-4 h-4" />
                Effective Time
              </span>
              <span className={`text-2xl font-black font-mono ${highContrast ? "text-yellow-300" : "text-blue-700 dark:text-blue-300"}`}>
                {effectiveMinutes} mins
              </span>
              {candidate.accommodations.extraTime !== "none" && (
                <span className={`text-xs font-medium ${highContrast ? "text-yellow-400" : "text-blue-600 dark:text-blue-400"}`}>
                  Includes {candidate.accommodations.extraTime} accommodation
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Audio / Hardware Readiness Check */}
        <div
          className={`rounded-2xl p-6 border shadow-sm mb-5 ${
            highContrast
              ? "bg-black border-2 border-yellow-400"
              : "bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-800"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Shield className="w-5 h-5 text-blue-600" />
              Hardware & Audio Readiness Verification
            </h2>

            {voiceTriggerActive ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                Listening for "Begin exam"
              </span>
            ) : voiceTriggerError ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-300">
                <AlertCircle className="w-3.5 h-3.5" />
                Voice trigger unavailable — use button
              </span>
            ) : null}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/30 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-bold flex items-center gap-2">
                    <Mic className="w-4 h-4 text-blue-600" />
                    Microphone Input Check
                  </span>
                  {micTested ? (
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 bg-emerald-50 dark:bg-emerald-950 px-2 py-0.5 rounded">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Detected
                    </span>
                  ) : micError ? (
                    <span className="text-xs text-amber-700 bg-amber-50 px-2 py-0.5 rounded font-medium">
                      Permission needed
                    </span>
                  ) : (
                    <span className="text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded font-medium">
                      Speak into mic
                    </span>
                  )}
                </div>
                <p className="text-xs text-stone-500 dark:text-stone-400 mb-3">
                  {micError
                    ? micError
                    : lastHeard
                    ? `Heard: "${lastHeard}"`
                    : 'Say "Begin exam" or speak a few words to test levels.'}
                </p>
              </div>

              <div>
                <div className="h-2.5 w-full bg-stone-200 dark:bg-stone-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 transition-all duration-75"
                    style={{ width: `${micVolume}%` }}
                  />
                </div>
                <span className="text-xs text-stone-500 dark:text-stone-400 mt-1 block text-right font-mono">
                  Input Level: {micVolume}%
                </span>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/30 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-bold flex items-center gap-2">
                    <Volume2 className="w-4 h-4 text-blue-600" />
                    Text-To-Speech Reader Test
                  </span>
                  {ttsTested && (
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 bg-emerald-50 dark:bg-emerald-950 px-2 py-0.5 rounded">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Confirmed
                    </span>
                  )}
                </div>
                <p className="text-xs text-stone-500 dark:text-stone-400 mb-3">
                  Click to play sample speech verifying speaker / headphone clarity.
                </p>
              </div>

              <button
                type="button"
                onClick={testTtsSpeech}
                className="w-full py-2 px-3 rounded-lg bg-white dark:bg-stone-800 border border-stone-300 dark:border-stone-700 hover:border-blue-500 text-stone-800 dark:text-stone-200 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <Play className="w-3.5 h-3.5 text-blue-600" />
                Play Audio Check Sample
              </button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div
          className={`rounded-2xl border shadow-sm overflow-hidden mb-6 ${
            highContrast
              ? "bg-black border-2 border-yellow-400"
              : "bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-800"
          }`}
        >
          <div className="flex border-b border-stone-200 dark:border-stone-800">
            <button
              type="button"
              onClick={() => setActiveTab("cheatsheet")}
              className={`flex-1 py-3 px-4 text-sm font-bold border-b-2 transition-colors cursor-pointer ${
                activeTab === "cheatsheet"
                  ? "border-blue-600 text-blue-600 dark:text-blue-400 bg-blue-50/30 dark:bg-blue-950/20"
                  : "border-transparent text-stone-600 dark:text-stone-400 hover:text-stone-900"
              }`}
            >
              Voice Commands Cheatsheet
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("rules")}
              className={`flex-1 py-3 px-4 text-sm font-bold border-b-2 transition-colors cursor-pointer ${
                activeTab === "rules"
                  ? "border-blue-600 text-blue-600 dark:text-blue-400 bg-blue-50/30 dark:bg-blue-950/20"
                  : "border-transparent text-stone-600 dark:text-stone-400 hover:text-stone-900"
              }`}
            >
              Exam Rules & Answering
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("security")}
              className={`flex-1 py-3 px-4 text-sm font-bold border-b-2 transition-colors cursor-pointer ${
                activeTab === "security"
                  ? "border-blue-600 text-blue-600 dark:text-blue-400 bg-blue-50/30 dark:bg-blue-950/20"
                  : "border-transparent text-stone-600 dark:text-stone-400 hover:text-stone-900"
              }`}
            >
              Tamper-Evident Security & Audit
            </button>
          </div>

          <div className="p-6">
            {activeTab === "cheatsheet" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-3.5 rounded-xl bg-stone-50 dark:bg-stone-800/40 border border-stone-200 dark:border-stone-800">
                  <span className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider block mb-2">
                    Navigation & Audio
                  </span>
                  <ul className="text-xs space-y-1.5 text-stone-700 dark:text-stone-300">
                    <li><strong className="font-mono">"Next question"</strong> / <strong className="font-mono">"Previous question"</strong></li>
                    <li><strong className="font-mono">"Question 3"</strong> / <strong className="font-mono">"Go to question 4"</strong></li>
                    <li><strong className="font-mono">"Read question"</strong> — Reads prompt aloud</li>
                    <li><strong className="font-mono">"Stop"</strong> / <strong className="font-mono">"Stop reading"</strong> — Interrupts audio</li>
                    <li><strong className="font-mono">"Flag question"</strong> — Marks for review</li>
                    <li><strong className="font-mono">"Go to maths / signs / science / diagrams"</strong> — Switches panel</li>
                  </ul>
                </div>

                <div className="p-3.5 rounded-xl bg-stone-50 dark:bg-stone-800/40 border border-stone-200 dark:border-stone-800">
                  <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider block mb-2">
                    Answering, Math & Editing
                  </span>
                  <ul className="text-xs space-y-1.5 text-stone-700 dark:text-stone-300">
                    <li><strong className="font-mono">"Select option A / B / C / D"</strong> — Answers MCQ</li>
                    <li><strong className="font-mono">"Math mode [formula]"</strong> — Formats LaTeX</li>
                    <li><strong className="font-mono">"Draw [shape]"</strong> — Adds SVG diagram</li>
                    <li><strong className="font-mono">"Scratch that"</strong> / <strong className="font-mono">"Undo"</strong> — Deletes last word</li>
                    <li><strong className="font-mono">"Clear answer"</strong> — Erases answer</li>
                    <li><strong className="font-mono">"Time remaining"</strong> — Announces remaining clock</li>
                  </ul>
                </div>
              </div>
            )}

            {activeTab === "rules" && (
              <div className="space-y-3 text-sm text-stone-700 dark:text-stone-300">
                <p className="font-medium">
                  Please read the instructions carefully before initiating your timed session:
                </p>
                <ol className="list-decimal pl-5 space-y-2">
                  {paper.instructions.map((inst, i) => (
                    <li key={`inst-${i}`}>{inst}</li>
                  ))}
                  <li>Answers are continuously autosaved locally. Your session restores automatically after any interruption.</li>
                  <li>Your selected sheet format ({sheetSpec.label}, {sheetSpec.orientation}) is applied throughout the exam and PDF receipt export.</li>
                </ol>
              </div>
            )}

            {activeTab === "security" && (
              <div className="space-y-4 text-sm text-stone-700 dark:text-stone-300">
                <div className="flex items-start gap-3 p-4 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900">
                  <Shield className="w-6 h-6 text-blue-600 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-bold text-sm">Tamper-Evident SHA-256 Digital Seal</h3>
                    <p className="text-xs text-stone-600 dark:text-stone-400 mt-1">
                      Upon final submission, a cryptographic SHA-256 hash digest is generated over your responses, timestamps, and audit log.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 rounded-xl bg-stone-50 dark:bg-stone-800/40 border border-stone-200 dark:border-stone-800">
                  <Award className="w-6 h-6 text-amber-500 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-bold text-sm">Immutable Chronological Audit Log</h3>
                    <p className="text-xs text-stone-600 dark:text-stone-400 mt-1">
                      Every voice navigation, dictation event, editing command, and time query is logged with millisecond precision.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {spokenVoiceNotice && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-900 dark:text-emerald-200 text-sm font-bold text-center border border-emerald-400">
            {spokenVoiceNotice}
          </div>
        )}

        {/* Start Button */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="text-xs text-stone-500 dark:text-stone-400">
            Tip: Say <strong className="font-mono text-stone-800 dark:text-stone-200">"Begin exam"</strong> into your microphone or press the button.
          </span>

          <button
            type="button"
            onClick={onBeginExam}
            className="w-full sm:w-auto px-10 py-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-black text-lg shadow-xl shadow-emerald-600/20 flex items-center justify-center gap-3 transition-all cursor-pointer"
          >
            <Play className="w-5 h-5 fill-current" />
            Begin Examination Now
          </button>
        </div>
      </div>
    </div>
  );
}
