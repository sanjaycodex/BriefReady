import type { SentenceSpan, TokenSpan } from "./types";

/**
 * Pure regex-based segmenter that preserves exact zero-indexed character
 * offsets into the ORIGINAL text. Never trims, normalises, or mutates input.
 */
export function segmentSentences(text: string): SentenceSpan[] {
  const spans: SentenceSpan[] = [];
  if (text.length === 0) return spans;

  const boundaryRegex = /[.!?]+(?=\s|$)|[\r\n]+/g;
  let cursor = 0;

  let match: RegExpExecArray | null;
  while ((match = boundaryRegex.exec(text)) !== null) {
    const rawEnd = match.index + match[0].length;
    pushTrimmedSpan(spans, text, cursor, rawEnd);
    cursor = rawEnd;
  }

  if (cursor < text.length) {
    pushTrimmedSpan(spans, text, cursor, text.length);
  }

  return spans;
}

function pushTrimmedSpan(
  target: SentenceSpan[],
  original: string,
  rawStart: number,
  rawEnd: number,
): void {
  let start = rawStart;
  let end = rawEnd;

  while (start < end && /\s/.test(original[start] ?? "")) {
    start += 1;
  }
  while (end > start && /\s/.test(original[end - 1] ?? "")) {
    end -= 1;
  }

  if (end > start) {
    target.push({
      text: original.slice(start, end),
      start,
      end,
    });
  }
}

/**
 * Splits text into word/number tokens while preserving exact character offsets.
 */
export function segmentTokens(text: string): TokenSpan[] {
  const tokens: TokenSpan[] = [];
  const tokenRegex = /[\p{L}\p{N}]+(?:[-'’][\p{L}\p{N}]+)*/gu;

  let match: RegExpExecArray | null;
  while ((match = tokenRegex.exec(text)) !== null) {
    const value = match[0];
    tokens.push({
      text: value,
      start: match.index,
      end: match.index + value.length,
    });
  }

  return tokens;
}
