import type { Finding, FindingLabel, Question } from "@/types";

export interface MarkdownExportInput {
  title?: string | null;
  originalText: string;
  findings: Finding[];
  briefText: string;
  checklistText: string;
  questions: Question[];
}

function formatBlockquote(text: string): string {
  return text
    .split(/\r?\n/)
    .map((line) => (line.length > 0 ? `> ${line}` : ">"))
    .join("\n");
}

function formatFindingsGroup(
  label: FindingLabel,
  heading: string,
  findings: Finding[],
): string {
  const items = findings.filter((f) => f.label === label);
  const lines: string[] = [`### ${heading} (${items.length})`];

  if (items.length === 0) {
    lines.push("- None");
    return lines.join("\n");
  }

  for (const item of items) {
    if (item.label === "missing") {
      lines.push(`- **${item.topic}**: Not stated in the request.`);
    } else {
      lines.push(
        `- **${item.topic}**: "${item.quote}" (chars ${item.start}-${item.end}) — ${item.reason}`,
      );
    }
  }

  return lines.join("\n");
}

/**
 * Pure Markdown exporter for BriefReady.
 * Produces deterministic, plain Markdown with zero HTML.
 */
export function exportToMarkdown(input: MarkdownExportInput): string {
  const headingTitle = input.title?.trim() || "BriefReady Project Brief";

  const sections: string[] = [
    `# ${headingTitle}`,
    "",
    "## Original Request",
    "",
    formatBlockquote(input.originalText),
    "",
    "## Findings",
    "",
    formatFindingsGroup("confirmed", "Confirmed", input.findings),
    "",
    formatFindingsGroup("unclear", "Unclear", input.findings),
    "",
    formatFindingsGroup("missing", "Missing", input.findings),
    "",
    "## Draft Brief",
    "",
    input.briefText.trim(),
    "",
    "## Deliverables Checklist",
    "",
    input.checklistText.trim(),
    "",
    "## Clarifying Questions",
    "",
  ];

  if (input.questions.length === 0) {
    sections.push("No clarifying questions.");
  } else {
    input.questions.forEach((question, index) => {
      sections.push(`${index + 1}. **${question.topic}**: ${question.prompt}`);
      sections.push(
        `   - Suggested options: ${question.options.join(" / ")}`,
      );
    });
  }

  sections.push("");
  return sections.join("\n");
}

export function downloadMarkdownFile(
  markdown: string,
  filename = "briefready-brief.md",
): void {
  const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
