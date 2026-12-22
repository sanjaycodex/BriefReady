import * as chrono from "chrono-node";
import { TOPIC_LEXICONS, type PatternRule } from "./lexicons";
import { TOPICS, type CandidateMatch, type Topic } from "./types";

function toGlobalRegex(pattern: RegExp): RegExp {
  const flags = pattern.flags.includes("g") ? pattern.flags : `${pattern.flags}g`;
  return new RegExp(pattern.source, flags);
}

function runRules(
  text: string,
  topic: Topic,
  kind: CandidateMatch["kind"],
  rules: PatternRule[],
): CandidateMatch[] {
  const matches: CandidateMatch[] = [];

  for (const rule of rules) {
    const regex = toGlobalRegex(rule.pattern);
    let m: RegExpExecArray | null;

    while ((m = regex.exec(text)) !== null) {
      const groupIndex = rule.group ?? 0;
      const quote = m[groupIndex];
      if (!quote || quote.length === 0) {
        if (m[0].length === 0) regex.lastIndex += 1;
        continue;
      }

      const start =
        groupIndex === 0 ? m.index : text.indexOf(quote, m.index);
      if (start < 0) continue;

      const end = start + quote.length;
      matches.push({
        topic,
        kind,
        quote,
        start,
        end,
        reason: rule.reason,
        specificity: rule.specificity ?? 1,
      });

      if (m[0].length === 0) {
        regex.lastIndex += 1;
      }
    }
  }

  return matches;
}

const EXPLICIT_CALENDAR_DATE_PATTERN =
  /\b(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\b|\b\d{1,4}[/-]\d{1,2}(?:[/-]\d{1,4})?\b/i;

/**
 * Uses chrono-node to detect dates in the ORIGINAL text without altering offsets.
 * Only dates with an explicit calendar month name or numeric date (e.g. "January 15, 2027"
 * or "15/01/2027") are considered absolute (specific/Confirmed). Relative dates such as
 * "next week", "this month", "by the weekend", or "tomorrow" are treated as vague (Unclear)
 * so we never guess a deadline.
 */
function extractDatesWithChrono(text: string): CandidateMatch[] {
  const results = chrono.parse(text);
  const matches: CandidateMatch[] = [];

  for (const parsed of results) {
    const quote = parsed.text;
    if (/^24\s*[\/x]\s*7$/i.test(quote.trim())) {
      continue;
    }
    const start = parsed.index;
    const end = start + quote.length;

    const hasExplicitCalendarFormat = EXPLICIT_CALENDAR_DATE_PATTERN.test(quote);
    const hasExplicitCalendarDate =
      parsed.start.isCertain("day") && parsed.start.isCertain("month");
    const hasExplicitYearOnly =
      parsed.start.isCertain("year") && parsed.start.isCertain("month");

    if (
      hasExplicitCalendarFormat &&
      (hasExplicitCalendarDate || hasExplicitYearOnly)
    ) {
      matches.push({
        topic: "deadline",
        kind: "specific",
        quote,
        start,
        end,
        reason: "Explicit calendar date detected.",
        specificity: 4,
      });
    } else {
      matches.push({
        topic: "deadline",
        kind: "vague",
        quote,
        start,
        end,
        reason: "Relative date expression needs a confirmed calendar date.",
        specificity: 2,
      });
    }
  }

  return matches;
}

/**
 * Removes duplicate or strictly contained matches of the same kind within a topic,
 * preferring higher specificity and longer spans.
 */
function deduplicateMatches(matches: CandidateMatch[]): CandidateMatch[] {
  const sorted = [...matches].sort((a, b) => {
    const specDiff = (b.specificity ?? 1) - (a.specificity ?? 1);
    if (specDiff !== 0) return specDiff;
    const lenDiff = b.end - b.start - (a.end - a.start);
    if (lenDiff !== 0) return lenDiff;
    return a.start - b.start;
  });

  const kept: CandidateMatch[] = [];
  for (const candidate of sorted) {
    const overlaps = kept.some(
      (existing) =>
        candidate.start < existing.end && candidate.end > existing.start,
    );
    if (!overlaps) {
      kept.push(candidate);
    }
  }

  return kept.sort((a, b) => a.start - b.start);
}

/**
 * Runs all rule extractors and chrono-node date extraction against the ORIGINAL text.
 */
export function extractCandidates(text: string): Record<Topic, CandidateMatch[]> {
  const byTopic = {} as Record<Topic, CandidateMatch[]>;

  for (const topic of TOPICS) {
    const lexicon = TOPIC_LEXICONS[topic];
    const raw: CandidateMatch[] = [
      ...runRules(text, topic, "specific", lexicon.specific),
      ...runRules(text, topic, "vague", lexicon.vague),
      ...runRules(text, topic, "mention", lexicon.mentions),
    ];

    if (topic === "deadline") {
      raw.push(...extractDatesWithChrono(text));
    }

    byTopic[topic] = deduplicateMatches(raw);
  }

  return byTopic;
}
