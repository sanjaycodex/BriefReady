import { buildBrief, buildChecklist } from "./brief";
import { classifyTopics } from "./classify";
import { extractCandidates } from "./extract";
import { generateQuestions } from "./questions";
import {
  AnalysisResultSchema,
  InputValidationError,
  RequestInputSchema,
  type AnalysisResult,
} from "./types";
import { verifyFindings } from "./verify";

export interface AnalyzeDebugInfo {
  removedUnverifiedCount: number;
}

/**
 * Validates raw request text without modifying, trimming, or normalising it.
 */
export function validateRequestText(text: string): {
  ok: boolean;
  error?: string;
} {
  const parsed = RequestInputSchema.safeParse(text);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid request text.",
    };
  }
  return { ok: true };
}

/**
 * Orchestrates the pure BriefReady analysis pipeline:
 * 1. Validate raw input without modifying it.
 * 2. Extract candidate spans against the original text.
 * 3. Classify each checklist topic (Confirmed / Unclear / Missing).
 * 4. Verify every Confirmed/Unclear quote against originalText.slice(start, end).
 * 5. Generate prioritised questions, Confirmed-only brief, and checklist.
 */
export function analyzeWithDebug(text: string): {
  result: AnalysisResult;
  debug: AnalyzeDebugInfo;
} {
  const validation = validateRequestText(text);
  if (!validation.ok) {
    throw new InputValidationError(validation.error ?? "Invalid request text.");
  }

  const candidates = extractCandidates(text);
  const rawFindings = classifyTopics(candidates);
  const { verified, removedCount } = verifyFindings(text, rawFindings);

  const questions = generateQuestions(verified);
  const brief = buildBrief(verified);
  const checklist = buildChecklist(verified);

  const result = AnalysisResultSchema.parse({
    originalText: text,
    findings: verified,
    questions,
    brief,
    checklist,
  });

  return {
    result,
    debug: {
      removedUnverifiedCount: removedCount,
    },
  };
}

/**
 * Public entry point callable with or without the UI.
 */
export function analyze(text: string): AnalysisResult {
  return analyzeWithDebug(text).result;
}
