import { DiagramShape, DocumentPage, ExamSessionState, SheetOrientation, SheetSize, Subject } from "../types";
import { loadDurable, saveDurable } from "./persist";

const SESSION_KEY = "exam_session";
const DOCUMENTS_KEY = "documents";
const SCRIBE_KEY = "scribe_draft";

const LEGACY_SESSION_KEY = "voicescript_active_exam_session";
const DOCUMENTS_LS_KEY = "voice_saved_documents";

export function saveExamSession(state: ExamSessionState): Promise<boolean> {
  return saveDurable(SESSION_KEY, state);
}

export async function loadExamSession(): Promise<ExamSessionState | null> {
  const saved = await loadDurable<ExamSessionState>(SESSION_KEY);
  if (saved !== undefined) return saved;
  // Session written by the previous version of the app.
  try {
    const old = JSON.parse(localStorage.getItem(LEGACY_SESSION_KEY) || "null");
    return old?.isExamActive ? { ...old, phase: "EXAM_WORKSPACE" } : null;
  } catch {
    return null;
  }
}

export function clearExamSession(): Promise<boolean> {
  localStorage.removeItem(LEGACY_SESSION_KEY);
  return saveDurable(SESSION_KEY, null);
}

/** All writes to the saved-documents list must go through here. */
export function saveDocuments(list: unknown[]): Promise<boolean> {
  try {
    localStorage.setItem(DOCUMENTS_LS_KEY, JSON.stringify(list));
  } catch (err) {
    console.warn("Could not save documents to localStorage:", err);
  }
  return saveDurable(DOCUMENTS_KEY, list);
}

/** Run once at start-up: brings localStorage back in line with the disk copy. */
export async function restoreDocuments(): Promise<void> {
  const onDisk = await loadDurable<unknown[]>(DOCUMENTS_KEY);
  if (onDisk) {
    localStorage.setItem(DOCUMENTS_LS_KEY, JSON.stringify(onDisk));
    return;
  }
  const existing = localStorage.getItem(DOCUMENTS_LS_KEY);
  if (existing) await saveDurable(DOCUMENTS_KEY, JSON.parse(existing));
}

export interface ScribeDraft {
  documentPages: DocumentPage[];
  currentPageIndex: number;
  transcript: string;
  formattedAnswer: string;
  pendingSpeech: string;
  diagramShapes: DiagramShape[];
  showDiagram: boolean;
  studentName: string;
  examinerName: string;
  subject: Subject;
  sheetSize: SheetSize;
  sheetOrientation: SheetOrientation;
  inWorkspace: boolean;
  micOn: boolean;
}

export function saveScribeDraft(draft: ScribeDraft): Promise<boolean> {
  return saveDurable(SCRIBE_KEY, draft);
}

export async function loadScribeDraft(): Promise<ScribeDraft | null> {
  return (await loadDurable<ScribeDraft>(SCRIBE_KEY)) ?? null;
}
