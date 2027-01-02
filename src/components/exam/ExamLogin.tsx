import React, { useState } from "react";
import {
  ExamCandidate,
  ExamPaper,
  CandidateAccommodations,
  AccommodationExtraTime,
  SheetSize,
  SheetOrientation,
} from "../../types";
import { SAMPLE_EXAM_PAPERS } from "../../lib/sampleQuestions";
import { getSheetDimensions } from "../../lib/sheetDimensions";
import { soundFeedback } from "../../lib/speechAccuracy";
import {
  ShieldCheck,
  Clock,
  Volume2,
  Eye,
  Type,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  BookOpen,
  UserCheck,
  FileText,
} from "lucide-react";

interface ExamLoginProps {
  onLoginSuccess: (candidate: ExamCandidate, paper: ExamPaper, examinerName: string) => void;
  onSwitchToScribe: () => void;
  onBackToPreviousPage?: () => void;
  initialStudentName?: string;
  initialExaminerName?: string;
  sheetSize: SheetSize;
  sheetOrientation: SheetOrientation;
  highContrast: boolean;
  onHighContrastChange: (val: boolean) => void;
  dyslexiaFont: boolean;
  onDyslexiaFontChange: (val: boolean) => void;
  fontSize: "normal" | "large" | "x-large";
  onFontSizeChange: (val: "normal" | "large" | "x-large") => void;
  audioCuesEnabled: boolean;
  onAudioCuesChange: (val: boolean) => void;
}

export function ExamLogin({
  onLoginSuccess,
  onSwitchToScribe,
  onBackToPreviousPage,
  initialStudentName = "",
  initialExaminerName = "",
  sheetSize,
  sheetOrientation,
  highContrast,
  onHighContrastChange,
  dyslexiaFont,
  onDyslexiaFontChange,
  fontSize,
  onFontSizeChange,
  audioCuesEnabled,
  onAudioCuesChange,
}: ExamLoginProps) {
  const [candidateName, setCandidateName] = useState(initialStudentName || "");
  const [candidateId, setCandidateId] = useState("CAND-8942");
  const [examinerName, setExaminerName] = useState(initialExaminerName || "");
  const [selectedPaperId, setSelectedPaperId] = useState<string>(SAMPLE_EXAM_PAPERS[0].id);

  // Exam-specific accommodations
  const [extraTime, setExtraTime] = useState<AccommodationExtraTime>("1.5x");
  const [voiceFeedback, setVoiceFeedback] = useState(true);
  const [autoReadQuestions, setAutoReadQuestions] = useState(true);
  const [activePreset, setActivePreset] = useState<"adhd" | "low_vision" | "standard" | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  const sheetSpec = getSheetDimensions(sheetSize, sheetOrientation);

  const handleStartLogin = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!candidateName.trim() || !candidateId.trim() || !examinerName.trim()) {
      setValidationError(
        "Please enter Candidate Full Name, Candidate Exam ID, and Authorized Room Invigilator Name."
      );
      soundFeedback.play("warning");
      return;
    }

    const paper = SAMPLE_EXAM_PAPERS.find((p) => p.id === selectedPaperId) || SAMPLE_EXAM_PAPERS[0];

    const accommodations: CandidateAccommodations = {
      extraTime,
      highContrast,
      dyslexiaFont,
      fontSize,
      speechRate: 1.0,
      voiceFeedback,
      autoReadQuestions,
      soundEffects: audioCuesEnabled,
    };

    const candidate: ExamCandidate = {
      candidateId: candidateId.trim().toUpperCase(),
      candidateName: candidateName.trim(),
      examPin: "EXAM-SECURE",
      seatNumber: "A-14",
      accommodations,
    };

    soundFeedback.play("command_success");
    onLoginSuccess(candidate, paper, examinerName.trim());
  };

  const loadPreset = (preset: "adhd" | "low_vision" | "standard") => {
    setActivePreset(preset);
    if (preset === "adhd") {
      setExtraTime("1.5x");
      onDyslexiaFontChange(true);
      onFontSizeChange("large");
      onHighContrastChange(false);
      onAudioCuesChange(true);
      setVoiceFeedback(true);
      setAutoReadQuestions(true);
    } else if (preset === "low_vision") {
      setExtraTime("2x");
      onFontSizeChange("x-large");
      onHighContrastChange(true);
      onAudioCuesChange(true);
      setVoiceFeedback(true);
      setAutoReadQuestions(true);
    } else {
      setExtraTime("none");
      onDyslexiaFontChange(false);
      onFontSizeChange("normal");
      onHighContrastChange(false);
      setVoiceFeedback(false);
      setAutoReadQuestions(false);
    }
    soundFeedback.play("command_success");
  };

  return (
    <div
      className={`w-full py-4 px-1 sm:px-3 transition-colors ${
        highContrast
          ? "bg-black text-amber-300 font-bold"
          : "text-[#192726] dark:text-[#edf5f4]"
      }`}
    >
      <div className="w-full max-w-7xl mx-auto flex flex-col gap-5">
        {/* Top bar */}
        <div
          className={`flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl border shadow-xs ${
            highContrast
              ? "bg-black border-2 border-yellow-400"
              : "bg-white dark:bg-[#1a2b29] border-[#d8e2e1] dark:border-[#2d4341]"
          }`}
        >
          <button
            type="button"
            onClick={onBackToPreviousPage || onSwitchToScribe}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border font-bold text-xs transition-colors cursor-pointer ${
              highContrast
                ? "border-yellow-400 bg-black text-yellow-300 hover:bg-yellow-950/40"
                : "border-[#d8e2e1] dark:border-[#2d4341] bg-[#fbf9f5] dark:bg-[#253b3a] text-[#192726] dark:text-stone-200 hover:bg-[#e8f1f0] dark:hover:bg-[#2e4745]"
            }`}
            title="Navigate to Home Setup (Alt + Left Arrow)"
            aria-label="Previous Page"
          >
            <ArrowLeft className={`w-4 h-4 ${highContrast ? "text-yellow-400" : "text-[#3d5b59] dark:text-[#a5cfcc]"}`} />
            <span>Back to Setup</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {/* Active Sheet Dimension Badge carried from Home Screen */}
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold border ${
                highContrast
                  ? "bg-black border-yellow-400 text-yellow-300"
                  : "bg-[#fbeee9] dark:bg-[#382320] text-[#b44c33] dark:text-[#f4978e] border-[#e07a5f]/40"
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              {sheetSpec.label} • {sheetSpec.orientation} ({sheetSpec.dimensionsLabel})
            </span>

            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold tracking-wide uppercase border ${
                highContrast
                  ? "bg-yellow-950 border-yellow-400 text-yellow-300"
                  : "bg-[#e8f1f0] dark:bg-[#253b3a] text-[#3d5b59] dark:text-[#a5cfcc] border-[#3d5b59]/20"
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#e07a5f]" />
              Secure Examination Portal
            </span>
          </div>
        </div>

        {/* Hero Banner */}
        <div
          className={`w-full rounded-3xl p-5 sm:p-7 shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4 ${
            highContrast
              ? "bg-black border-2 border-yellow-400 text-yellow-300"
              : "bg-[#3d5b59] text-white shadow-[#3d5b59]/15"
          }`}
        >
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span
                className={`text-xs font-mono font-black uppercase px-2.5 py-0.5 rounded-md ${
                  highContrast ? "bg-yellow-400 text-black" : "bg-[#e07a5f] text-white"
                }`}
              >
                Official Candidate Portal
              </span>
              <span className="text-xs font-mono font-bold uppercase opacity-90">
                Universal Accessibility Enabled
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight">
              VoiceScript Accessible Examination Entry
            </h1>
            <p className="mt-1 text-sm opacity-90 max-w-3xl leading-relaxed">
              Enter your candidate and room invigilator details, choose your examination paper, and customize your accessibility accommodations below.
            </p>
          </div>
        </div>

        {validationError && (
          <div
            role="alert"
            className="p-4 rounded-2xl bg-red-50 dark:bg-red-950/50 border-2 border-red-400 text-red-800 dark:text-red-200 text-sm font-semibold flex items-center justify-between gap-3"
          >
            <span>{validationError}</span>
            <button
              type="button"
              onClick={() => setValidationError(null)}
              className="text-red-700 dark:text-red-200 font-bold underline text-xs uppercase cursor-pointer shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* 2-Column Responsive Layout */}
        <form onSubmit={handleStartLogin} className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* COLUMN 1: Candidate & Invigilator Identification + Exam Paper */}
          <div className="lg:col-span-6 flex flex-col gap-5">
            <div
              className={`rounded-3xl p-5 sm:p-6 shadow-xs border ${
                highContrast
                  ? "bg-black border-2 border-yellow-400"
                  : "bg-white dark:bg-[#1a2b29] border-[#d8e2e1] dark:border-[#2d4341]"
              }`}
            >
              <div className="pb-3 border-b border-[#d8e2e1] dark:border-[#2d4341] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <UserCheck className="w-5 h-5 text-[#e07a5f]" />
                  <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#3d5b59] dark:text-[#a5cfcc]">
                    1. Candidate & Invigilator Identification
                  </h2>
                </div>
                <span className="text-xs font-mono font-bold bg-[#e8f1f0] dark:bg-[#253b3a] text-[#3d5b59] dark:text-[#a5cfcc] px-2 py-0.5 rounded-md">
                  Required
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                <div>
                  <label
                    htmlFor="exam-candidate-name"
                    className="block text-xs font-bold uppercase tracking-wider mb-1 text-[#192726] dark:text-stone-300"
                  >
                    Student Candidate Name <span className="text-[#e07a5f] font-bold">*</span>
                  </label>
                  <input
                    id="exam-candidate-name"
                    type="text"
                    value={candidateName}
                    onChange={(e) => {
                      setCandidateName(e.target.value);
                      if (validationError) setValidationError(null);
                    }}
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border text-sm font-semibold border-[#d8e2e1] dark:border-[#2d4341] bg-[#fbf9f5] dark:bg-[#203331] text-[#192726] dark:text-white focus:ring-2 focus:ring-[#3d5b59] focus:outline-hidden"
                    placeholder="e.g. Alex Rivera"
                  />
                  <p className="text-xs text-[#5e7775] dark:text-stone-400 mt-1">
                    Official candidate name on your hall ticket.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="exam-candidate-id"
                    className="block text-xs font-bold uppercase tracking-wider mb-1 text-[#192726] dark:text-stone-300"
                  >
                    Candidate Exam ID <span className="text-[#e07a5f] font-bold">*</span>
                  </label>
                  <input
                    id="exam-candidate-id"
                    type="text"
                    value={candidateId}
                    onChange={(e) => {
                      setCandidateId(e.target.value);
                      if (validationError) setValidationError(null);
                    }}
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border font-mono text-sm font-bold uppercase border-[#d8e2e1] dark:border-[#2d4341] bg-[#fbf9f5] dark:bg-[#203331] text-[#192726] dark:text-white focus:ring-2 focus:ring-[#3d5b59] focus:outline-hidden"
                    placeholder="CAND-8942"
                  />
                  <p className="text-xs text-[#5e7775] dark:text-stone-400 mt-1">
                    Roll number or session registration ID.
                  </p>
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="exam-invigilator-name"
                    className="block text-xs font-bold uppercase tracking-wider mb-1 text-[#192726] dark:text-stone-300"
                  >
                    Authorized Room Invigilator Name <span className="text-[#e07a5f] font-bold">*</span>
                  </label>
                  <input
                    id="exam-invigilator-name"
                    type="text"
                    value={examinerName}
                    onChange={(e) => {
                      setExaminerName(e.target.value);
                      if (validationError) setValidationError(null);
                    }}
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border text-sm font-semibold border-[#d8e2e1] dark:border-[#2d4341] bg-[#fbf9f5] dark:bg-[#203331] text-[#192726] dark:text-white focus:ring-2 focus:ring-[#3d5b59] focus:outline-hidden"
                    placeholder="e.g. Prof. K. Raghavan"
                  />
                  <p className="text-xs text-[#5e7775] dark:text-stone-400 mt-1">
                    Recorded on the tamper-evident SHA-256 submission certificate.
                  </p>
                </div>
              </div>
            </div>

            {/* Exam Paper Selection Card */}
            <div
              className={`rounded-3xl p-5 sm:p-6 shadow-xs border ${
                highContrast
                  ? "bg-black border-2 border-yellow-400"
                  : "bg-white dark:bg-[#1a2b29] border-[#d8e2e1] dark:border-[#2d4341]"
              }`}
            >
              <div className="pb-3 border-b border-[#d8e2e1] dark:border-[#2d4341] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-[#e07a5f]" />
                  <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#3d5b59] dark:text-[#a5cfcc]">
                    2. Select Examination Paper
                  </h2>
                </div>
                <span className="text-xs font-mono font-bold bg-[#e8f1f0] dark:bg-[#253b3a] text-[#3d5b59] dark:text-[#a5cfcc] px-2 py-0.5 rounded-md">
                  Curriculum
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4">
                {SAMPLE_EXAM_PAPERS.map((paper) => {
                  const isSelected = selectedPaperId === paper.id;
                  return (
                    <button
                      key={paper.id}
                      type="button"
                      onClick={() => {
                        setSelectedPaperId(paper.id);
                        soundFeedback.play("command_success");
                      }}
                      className={`text-left p-3.5 rounded-2xl border transition-all cursor-pointer ${
                        isSelected
                          ? highContrast
                            ? "border-2 border-yellow-300 bg-yellow-950/60 ring-2 ring-yellow-400"
                            : "border-2 border-[#3d5b59] bg-[#e8f1f0] dark:bg-[#253b3a] shadow-xs"
                          : highContrast
                          ? "border border-yellow-600 bg-black text-yellow-200 hover:border-yellow-400"
                          : "border-[#d8e2e1] dark:border-[#2d4341] hover:border-[#3d5b59]/50 bg-[#fbf9f5] dark:bg-[#203331]"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-mono text-xs font-extrabold text-[#3d5b59] dark:text-[#a5cfcc]">
                          {paper.code}
                        </span>
                        <span className="text-xs text-[#5e7775] dark:text-stone-400 flex items-center gap-1 font-semibold">
                          <Clock className="w-3.5 h-3.5 text-[#e07a5f]" />
                          {paper.totalMinutes}m
                        </span>
                      </div>
                      <div className="font-extrabold text-sm line-clamp-2 text-[#192726] dark:text-white">
                        {paper.title}
                      </div>
                      <div className="mt-2 text-xs text-[#5e7775] dark:text-stone-400">
                        {paper.questions.length} questions • {paper.totalMarks} marks
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* COLUMN 2: Accessibility Accommodations & Submit */}
          <div className="lg:col-span-6 flex flex-col gap-5">
            <div
              className={`rounded-3xl p-5 sm:p-6 shadow-xs border ${
                highContrast
                  ? "bg-black border-2 border-yellow-400"
                  : "bg-white dark:bg-[#1a2b29] border-[#d8e2e1] dark:border-[#2d4341]"
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-[#d8e2e1] dark:border-[#2d4341] gap-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-[#e07a5f]" />
                  <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#3d5b59] dark:text-[#a5cfcc]">
                    3. Accessibility Accommodations
                  </h2>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  <span className="text-[#5e7775] dark:text-stone-400 font-semibold">Presets:</span>
                  <button
                    type="button"
                    onClick={() => loadPreset("adhd")}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer border transition-colors ${
                      activePreset === "adhd"
                        ? "bg-[#3d5b59] text-white border-[#3d5b59]"
                        : "bg-[#e8f1f0] dark:bg-[#253b3a] text-[#3d5b59] dark:text-[#a5cfcc] border-transparent hover:border-[#3d5b59]/40"
                    }`}
                  >
                    Dyslexia/ADHD
                  </button>
                  <button
                    type="button"
                    onClick={() => loadPreset("low_vision")}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer border transition-colors ${
                      activePreset === "low_vision"
                        ? "bg-[#e07a5f] text-white border-[#e07a5f]"
                        : "bg-[#fbeee9] dark:bg-[#382320] text-[#e07a5f] border-transparent hover:border-[#e07a5f]/50"
                    }`}
                  >
                    Low Vision
                  </button>
                  <button
                    type="button"
                    onClick={() => loadPreset("standard")}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer border transition-colors ${
                      activePreset === "standard"
                        ? "bg-stone-700 text-white border-stone-700"
                        : "bg-stone-100 dark:bg-[#203331] text-[#5e7775] dark:text-stone-300 border-transparent hover:border-stone-400"
                    }`}
                  >
                    Standard
                  </button>
                </div>
              </div>

              {/* Time extension & font scaling */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                <div className="p-3.5 rounded-2xl border border-[#d8e2e1] dark:border-[#2d4341] bg-[#fbf9f5] dark:bg-[#203331]">
                  <label className="text-xs font-bold uppercase tracking-wider mb-1 flex items-center gap-1.5 text-[#192726] dark:text-stone-200">
                    <Clock className="w-3.5 h-3.5 text-[#e07a5f]" />
                    Time Extension
                  </label>
                  <p className="text-xs text-[#5e7775] dark:text-stone-400 mb-2 leading-relaxed">
                    Compensatory pacing for voice dictation & review.
                  </p>
                  <div className="grid grid-cols-4 gap-1.5">
                    {(["none", "1.25x", "1.5x", "2x"] as AccommodationExtraTime[]).map((val) => (
                      <button
                        key={`time-ext-${val}`}
                        type="button"
                        onClick={() => {
                          setExtraTime(val);
                          soundFeedback.play("command_success");
                        }}
                        className={`py-1.5 text-xs font-extrabold rounded-xl border transition-colors cursor-pointer ${
                          extraTime === val
                            ? "bg-[#3d5b59] text-white border-[#3d5b59]"
                            : "bg-white dark:bg-[#1a2b29] text-[#5e7775] dark:text-stone-300 border-[#d8e2e1] dark:border-[#2d4341] hover:border-[#3d5b59]/50"
                        }`}
                      >
                        {val === "none" ? "1.0x" : val}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl border border-[#d8e2e1] dark:border-[#2d4341] bg-[#fbf9f5] dark:bg-[#203331]">
                  <label className="text-xs font-bold uppercase tracking-wider mb-1 flex items-center gap-1.5 text-[#192726] dark:text-stone-200">
                    <Type className="w-3.5 h-3.5 text-[#e07a5f]" />
                    Text Scaling
                  </label>
                  <p className="text-xs text-[#5e7775] dark:text-stone-400 mb-2 leading-relaxed">
                    Adjusts font magnification across the entire app.
                  </p>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(["normal", "large", "x-large"] as const).map((val) => (
                      <button
                        key={`font-size-${val}`}
                        type="button"
                        onClick={() => {
                          onFontSizeChange(val);
                          soundFeedback.play("command_success");
                        }}
                        className={`py-1.5 text-xs font-extrabold rounded-xl border transition-colors capitalize cursor-pointer ${
                          fontSize === val
                            ? "bg-[#3d5b59] text-white border-[#3d5b59]"
                            : "bg-white dark:bg-[#1a2b29] text-[#5e7775] dark:text-stone-300 border-[#d8e2e1] dark:border-[#2d4341] hover:border-[#3d5b59]/50"
                        }`}
                      >
                        {val === "normal" ? "A (Normal)" : val === "large" ? "A+ (Large)" : "A++ (XL)"}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Toggles */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
                <label
                  className={`flex items-start gap-3 p-3 rounded-2xl border cursor-pointer transition-colors ${
                    highContrast
                      ? "border-2 border-yellow-400 bg-black"
                      : "border-[#d8e2e1] dark:border-[#2d4341] bg-[#fbf9f5] dark:bg-[#203331] hover:border-[#3d5b59]/50"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={highContrast}
                    onChange={(e) => {
                      onHighContrastChange(e.target.checked);
                      soundFeedback.play("command_success");
                    }}
                    className="w-4 h-4 mt-0.5 accent-[#3d5b59] cursor-pointer"
                  />
                  <div>
                    <span className="text-xs font-bold text-[#192726] dark:text-stone-200 flex items-center gap-1">
                      <Eye className="w-3.5 h-3.5 text-[#e07a5f]" /> High-Contrast Mode
                    </span>
                    <span className="text-xs text-[#5e7775] dark:text-stone-400 block mt-0.5">
                      Black background with bright yellow highlights.
                    </span>
                  </div>
                </label>

                <label
                  className={`flex items-start gap-3 p-3 rounded-2xl border cursor-pointer transition-colors ${
                    dyslexiaFont
                      ? "border-2 border-[#3d5b59] bg-[#e8f1f0] dark:bg-[#253b3a]"
                      : "border-[#d8e2e1] dark:border-[#2d4341] bg-[#fbf9f5] dark:bg-[#203331] hover:border-[#3d5b59]/50"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={dyslexiaFont}
                    onChange={(e) => {
                      onDyslexiaFontChange(e.target.checked);
                      soundFeedback.play("command_success");
                    }}
                    className="w-4 h-4 mt-0.5 accent-[#3d5b59] cursor-pointer"
                  />
                  <div>
                    <span className="text-xs font-bold text-[#192726] dark:text-stone-200">
                      Dyslexia-Friendly Typography
                    </span>
                    <span className="text-xs text-[#5e7775] dark:text-stone-400 block mt-0.5">
                      Lexend font with wider spacing & line height.
                    </span>
                  </div>
                </label>

                <label
                  className={`flex items-start gap-3 p-3 rounded-2xl border cursor-pointer transition-colors ${
                    audioCuesEnabled
                      ? "border-2 border-[#3d5b59]/60 bg-[#e8f1f0]/60 dark:bg-[#253b3a]/60"
                      : "border-[#d8e2e1] dark:border-[#2d4341] bg-[#fbf9f5] dark:bg-[#203331] hover:border-[#3d5b59]/50"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={audioCuesEnabled}
                    onChange={(e) => {
                      onAudioCuesChange(e.target.checked);
                      if (e.target.checked) {
                        soundFeedback.setEnabled(true);
                        soundFeedback.play("command_success");
                      }
                    }}
                    className="w-4 h-4 mt-0.5 accent-[#3d5b59] cursor-pointer"
                  />
                  <div>
                    <span className="text-xs font-bold text-[#192726] dark:text-stone-200 flex items-center gap-1">
                      <Volume2 className="w-3.5 h-3.5 text-[#e07a5f]" /> Auditory Chime Cues
                    </span>
                    <span className="text-xs text-[#5e7775] dark:text-stone-400 block mt-0.5">
                      Immediate chime cues on commands and toggles.
                    </span>
                  </div>
                </label>

                <label
                  className={`flex items-start gap-3 p-3 rounded-2xl border cursor-pointer transition-colors ${
                    autoReadQuestions
                      ? "border-2 border-[#3d5b59]/60 bg-[#e8f1f0]/60 dark:bg-[#253b3a]/60"
                      : "border-[#d8e2e1] dark:border-[#2d4341] bg-[#fbf9f5] dark:bg-[#203331] hover:border-[#3d5b59]/50"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={autoReadQuestions}
                    onChange={(e) => {
                      setAutoReadQuestions(e.target.checked);
                      setVoiceFeedback(e.target.checked);
                      soundFeedback.play("command_success");
                    }}
                    className="w-4 h-4 mt-0.5 accent-[#3d5b59] cursor-pointer"
                  />
                  <div>
                    <span className="text-xs font-bold text-[#192726] dark:text-stone-200">
                      Auto-Read Prompts Aloud
                    </span>
                    <span className="text-xs text-[#5e7775] dark:text-stone-400 block mt-0.5">
                      TTS reads questions aloud on each page.
                    </span>
                  </div>
                </label>
              </div>

              {/* Submit Button */}
              <div className="pt-5 border-t border-[#d8e2e1] dark:border-[#2d4341] mt-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={onBackToPreviousPage || onSwitchToScribe}
                  className="text-xs font-bold text-[#5e7775] dark:text-stone-300 hover:text-[#3d5b59] underline underline-offset-4 cursor-pointer"
                >
                  Back to Home Setup
                </button>

                <button
                  type="submit"
                  className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-[#e07a5f] hover:bg-[#cc674e] active:scale-95 text-white font-black text-xs uppercase tracking-wider shadow-lg shadow-[#e07a5f]/25 flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <span>Continue to System Check</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
