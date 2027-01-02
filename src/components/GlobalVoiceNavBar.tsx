import React, { useState } from "react";
import {
  Home,
  ArrowLeft,
  ShieldCheck,
  FileText,
  Mic,
  ChevronDown,
  ChevronUp,
  Volume2,
  VolumeX,
  Flag,
  Calculator,
  Compass,
  Navigation,
} from "lucide-react";
import { ScreenState } from "../types";

interface GlobalVoiceNavBarProps {
  screen: ScreenState;
  canGoBack: boolean;
  highContrast: boolean;
  micActive?: boolean;
  onNavigateHome: () => void;
  onNavigateBack: () => void;
  onOpenExam: () => void;
  onOpenDocuments: () => void;
  onOpenShortcuts?: () => void;
  onVoiceHintClick?: (phrase: string) => void;
}

const SCREEN_LABELS: Record<ScreenState, string> = {
  SETUP_VIEW: "Home Setup",
  WORKSPACE_VIEW: "Scribe Workspace",
  PDF_SUCCESS: "Export Complete",
  DOCUMENTS_VIEW: "Saved Documents",
  EXAM_LOGIN: "Exam Login",
  EXAM_INSTRUCTIONS: "System Check",
  EXAM_WORKSPACE: "Active Exam",
  EXAM_REVIEW: "Exam Review",
  EXAM_SUBMITTED: "Receipt",
};

export function GlobalVoiceNavBar({
  screen,
  canGoBack,
  highContrast,
  micActive = false,
  onNavigateHome,
  onNavigateBack,
  onOpenExam,
  onOpenDocuments,
  onVoiceHintClick,
}: GlobalVoiceNavBarProps) {
  const [collapsed, setCollapsed] = useState(false);

  if (collapsed) {
    return (
      <div className="fixed bottom-3 right-3 z-40">
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-full border shadow-lg text-xs font-bold cursor-pointer transition-all ${
            highContrast
              ? "bg-black border-2 border-yellow-400 text-yellow-300"
              : "bg-[#3d5b59] text-white border-[#3d5b59] hover:bg-[#273b3a]"
          }`}
          aria-label="Show page navigation command bar"
        >
          <Navigation className="w-3.5 h-3.5" />
          <span>Voice Nav</span>
          <ChevronUp className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }

  return (
    <nav
      aria-label="Persistent Page & Voice Navigation Commands"
      className={`fixed bottom-2.5 left-1/2 -translate-x-1/2 z-40 max-w-[96vw] rounded-2xl border shadow-xl px-2.5 py-1.5 flex items-center gap-1.5 transition-all ${
        highContrast
          ? "bg-black border-2 border-yellow-400 text-yellow-300"
          : "bg-white/95 dark:bg-[#1a2b29]/95 backdrop-blur-md border-[#d8e2e1] dark:border-[#2d4341] text-[#192726] dark:text-[#edf5f4]"
      }`}
    >
      {/* Current location badge */}
      <div
        className={`hidden md:flex items-center gap-1.5 px-2 py-1 rounded-xl text-[10px] font-black uppercase tracking-wider shrink-0 ${
          highContrast
            ? "bg-yellow-400 text-black"
            : "bg-[#e8f1f0] dark:bg-[#253b3a] text-[#3d5b59] dark:text-[#a5cfcc]"
        }`}
      >
        <span
          className={`w-2 h-2 rounded-full ${
            micActive ? "bg-red-500 animate-pulse" : "bg-[#e07a5f]"
          }`}
        />
        <span>{SCREEN_LABELS[screen]}</span>
      </div>

      {/* Direct Page Buttons */}
      <div className="flex items-center gap-1 shrink-0">
        <button
          type="button"
          onClick={onNavigateHome}
          disabled={screen === "SETUP_VIEW"}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-bold border border-transparent hover:bg-[#e8f1f0] dark:hover:bg-[#253b3a] disabled:opacity-40 cursor-pointer disabled:cursor-default"
          title="Go to Home Setup"
        >
          <Home className="w-3.5 h-3.5 text-[#e07a5f]" />
          <span className="hidden sm:inline">Home</span>
        </button>

        {canGoBack && (
          <button
            type="button"
            onClick={onNavigateBack}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-bold border border-transparent hover:bg-[#e8f1f0] dark:hover:bg-[#253b3a] cursor-pointer"
            title="Go Back (Alt + Left)"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#3d5b59] dark:text-[#a5cfcc]" />
            <span className="hidden sm:inline">Back</span>
          </button>
        )}

        <button
          type="button"
          onClick={onOpenExam}
          disabled={screen === "EXAM_LOGIN" || screen === "EXAM_WORKSPACE"}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-bold border border-transparent hover:bg-[#fbeee9] dark:hover:bg-[#382320] disabled:opacity-40 cursor-pointer disabled:cursor-default"
          title="Open Hands-Free Exam Mode"
        >
          <ShieldCheck className="w-3.5 h-3.5 text-[#e07a5f]" />
          <span className="hidden sm:inline">Exam</span>
        </button>

        <button
          type="button"
          onClick={onOpenDocuments}
          disabled={screen === "DOCUMENTS_VIEW"}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-bold border border-transparent hover:bg-[#e8f1f0] dark:hover:bg-[#253b3a] disabled:opacity-40 cursor-pointer disabled:cursor-default"
          title="Open Saved Documents"
        >
          <FileText className="w-3.5 h-3.5 text-[#3d5b59] dark:text-[#a5cfcc]" />
          <span className="hidden sm:inline">Docs</span>
        </button>
      </div>

      {/* Divider */}
      <div className={`w-px h-5 shrink-0 ${highContrast ? "bg-yellow-400" : "bg-[#d8e2e1] dark:bg-[#2d4341]"}`} />

      {/* Contextual Voice Command Chips */}
      <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
        {screen === "EXAM_INSTRUCTIONS" && (
          <button
            type="button"
            onClick={() => onVoiceHintClick?.("begin exam")}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-mono font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 whitespace-nowrap cursor-pointer"
          >
            <Mic className="w-3 h-3" />
            "begin exam"
          </button>
        )}

        {screen === "EXAM_WORKSPACE" ? (
          <>
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-mono font-bold bg-[#f4efe6] dark:bg-[#253b3a] whitespace-nowrap">
              <Volume2 className="w-3 h-3 text-[#e07a5f]" />
              "read question"
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-mono font-bold bg-[#f4efe6] dark:bg-[#253b3a] whitespace-nowrap">
              <VolumeX className="w-3 h-3 text-[#e07a5f]" />
              "stop"
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-mono font-bold bg-[#f4efe6] dark:bg-[#253b3a] whitespace-nowrap">
              <Flag className="w-3 h-3 text-[#e07a5f]" />
              "flag"
            </span>
            <span className="hidden lg:inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-mono font-bold bg-[#f4efe6] dark:bg-[#253b3a] whitespace-nowrap">
              "next / prev"
            </span>
            <span className="hidden xl:inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-mono font-bold bg-[#f4efe6] dark:bg-[#253b3a] whitespace-nowrap">
              <Calculator className="w-3 h-3 text-[#e07a5f]" />
              "go to maths / signs / science / diagrams"
            </span>
            <span className="hidden 2xl:inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-mono font-bold bg-[#f4efe6] dark:bg-[#253b3a] whitespace-nowrap">
              <Compass className="w-3 h-3 text-[#e07a5f]" />
              "draw circle"
            </span>
          </>
        ) : (
          <span className="hidden sm:inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-mono font-semibold text-[#5e7775] dark:text-stone-400 whitespace-nowrap">
            <Mic className="w-3 h-3 text-[#e07a5f]" />
            Say "previous page" • "next page" • "read question" • "stop"
          </span>
        )}
      </div>

      {/* Collapse button */}
      <button
        type="button"
        onClick={() => setCollapsed(true)}
        className="p-1 rounded-lg hover:bg-[#f4efe6] dark:hover:bg-[#253b3a] text-[#5e7775] dark:text-stone-400 cursor-pointer shrink-0"
        title="Minimize navigation bar"
        aria-label="Minimize navigation bar"
      >
        <ChevronDown className="w-3.5 h-3.5" />
      </button>
    </nav>
  );
}
