import { TOPICS, type CandidateMatch, type Finding, type Topic } from "./types";

function makeId(topic: Topic, index: number): string {
  const slug = topic.replace(/[^a-z0-9]+/gi, "-").toLowerCase();
  return `${slug}-${index}`;
}

/**
 * Classifies every checklist topic using the strict three-step rule:
 * 1. Topic mentioned in the request? If no -> Missing.
 * 2. Vague word present for that topic? If yes -> Unclear, quoting the vague phrase.
 * 3. Specific value stated? If yes -> Confirmed, quoting the value. If no -> Unclear.
 *
 * Exception for multi-item topics (`main features`):
 * Every explicitly named concrete feature is emitted as Confirmed, and any
 * vague phrase is emitted alongside it as Unclear so nothing is silently dropped.
 *
 * Core rule: when in doubt, label Unclear. Never turn an assumption into Confirmed.
 */
export function classifyTopics(
  candidatesByTopic: Record<Topic, CandidateMatch[]>,
): Finding[] {
  const findings: Finding[] = [];

  for (const topic of TOPICS) {
    const candidates = candidatesByTopic[topic] ?? [];

    // 1. Not mentioned -> Missing
    if (candidates.length === 0) {
      findings.push({
        id: makeId(topic, 0),
        label: "missing",
        topic,
        quote: null,
        start: null,
        end: null,
        reason: "Not stated in the request.",
      });
      continue;
    }

    const vague = candidates.filter((c) => c.kind === "vague");
    const specific = candidates.filter((c) => c.kind === "specific");
    const mentions = candidates.filter((c) => c.kind === "mention");

    if (topic === "main features") {
      let idx = 0;
      for (const item of vague) {
        findings.push({
          id: makeId(topic, idx++),
          label: "unclear",
          topic,
          quote: item.quote,
          start: item.start,
          end: item.end,
          reason: item.reason,
        });
      }
      for (const item of specific) {
        findings.push({
          id: makeId(topic, idx++),
          label: "confirmed",
          topic,
          quote: item.quote,
          start: item.start,
          end: item.end,
          reason: item.reason,
        });
      }
      if (vague.length === 0 && specific.length === 0) {
        const firstMention = mentions[0]!;
        findings.push({
          id: makeId(topic, idx++),
          label: "unclear",
          topic,
          quote: firstMention.quote,
          start: firstMention.start,
          end: firstMention.end,
          reason: firstMention.reason,
        });
      }
      continue;
    }

    // 2. Vague word present -> Unclear (never override ambiguity with assumption)
    if (vague.length > 0) {
      const firstVague = vague[0]!;
      findings.push({
        id: makeId(topic, 0),
        label: "unclear",
        topic,
        quote: firstVague.quote,
        start: firstVague.start,
        end: firstVague.end,
        reason: firstVague.reason,
      });
      continue;
    }

    // 3. Specific value stated -> Confirmed
    if (specific.length > 0) {
      const firstSpecific = specific[0]!;
      findings.push({
        id: makeId(topic, 0),
        label: "confirmed",
        topic,
        quote: firstSpecific.quote,
        start: firstSpecific.start,
        end: firstSpecific.end,
        reason: firstSpecific.reason,
      });
      continue;
    }

    // Mentioned without a specific value -> Unclear
    const firstMention = mentions[0]!;
    findings.push({
      id: makeId(topic, 0),
      label: "unclear",
      topic,
      quote: firstMention.quote,
      start: firstMention.start,
      end: firstMention.end,
      reason: firstMention.reason,
    });
  }

  return findings;
}
