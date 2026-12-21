import type { Finding, VerifyResult } from "./types";

/**
 * Mandatory quote verifier.
 * Every Confirmed and Unclear finding MUST match the ORIGINAL text exactly:
 *   originalText.slice(start, end) === quote
 *
 * Findings that fail verification are REMOVED (never repaired or altered).
 */
export function verifyFindings(
  originalText: string,
  findings: Finding[],
): VerifyResult {
  const verified: Finding[] = [];
  let removedCount = 0;

  for (const finding of findings) {
    if (finding.label === "missing") {
      if (
        finding.quote === null &&
        finding.start === null &&
        finding.end === null
      ) {
        verified.push(finding);
      } else {
        removedCount += 1;
      }
      continue;
    }

    const { quote, start, end } = finding;
    if (
      quote === null ||
      start === null ||
      end === null ||
      !Number.isInteger(start) ||
      !Number.isInteger(end) ||
      start < 0 ||
      end <= start ||
      end > originalText.length
    ) {
      removedCount += 1;
      continue;
    }

    if (originalText.slice(start, end) !== quote) {
      removedCount += 1;
      continue;
    }

    verified.push(finding);
  }

  return { verified, removedCount };
}
