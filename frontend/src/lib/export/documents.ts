import { Document, HeadingLevel, Packer, Paragraph, TextRun } from "docx";
import { jsPDF } from "jspdf";
import type { MarkdownExportInput } from "@/lib/export/markdown";
import type { FindingLabel } from "@/types";

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Generates and downloads a real Word (.docx) file entirely in the browser.
 */
export async function downloadDocxFile(
  input: MarkdownExportInput,
  filename = "briefready-brief.docx",
): Promise<void> {
  const title = input.title?.trim() || "BriefReady Project Brief";
  const children: Paragraph[] = [
    new Paragraph({ text: title, heading: HeadingLevel.TITLE }),
    new Paragraph({ text: "Original Request", heading: HeadingLevel.HEADING_1 }),
    new Paragraph({
      children: [new TextRun({ text: input.originalText, italics: true })],
      spacing: { after: 200 },
    }),
    new Paragraph({ text: "Findings", heading: HeadingLevel.HEADING_1 }),
  ];

  const groups: Array<{ label: FindingLabel; heading: string }> = [
    { label: "confirmed", heading: "Confirmed" },
    { label: "unclear", heading: "Unclear" },
    { label: "missing", heading: "Missing" },
  ];

  for (const group of groups) {
    const items = input.findings.filter((f) => f.label === group.label);
    children.push(
      new Paragraph({
        text: `${group.heading} (${items.length})`,
        heading: HeadingLevel.HEADING_2,
      }),
    );

    if (items.length === 0) {
      children.push(new Paragraph({ text: "None", bullet: { level: 0 } }));
      continue;
    }

    for (const item of items) {
      if (item.label === "missing") {
        children.push(
          new Paragraph({
            bullet: { level: 0 },
            children: [
              new TextRun({ text: `${item.topic}: `, bold: true }),
              new TextRun({ text: "Not stated in the request." }),
            ],
          }),
        );
      } else {
        children.push(
          new Paragraph({
            bullet: { level: 0 },
            children: [
              new TextRun({ text: `${item.topic}: `, bold: true }),
              new TextRun({
                text: `"${item.quote}" (chars ${item.start}-${item.end}) — ${item.reason}`,
              }),
            ],
          }),
        );
      }
    }
  }

  children.push(
    new Paragraph({ text: "Draft Brief", heading: HeadingLevel.HEADING_1 }),
  );
  for (const line of input.briefText.split(/\r?\n/)) {
    children.push(new Paragraph({ text: line }));
  }

  children.push(
    new Paragraph({
      text: "Deliverables Checklist",
      heading: HeadingLevel.HEADING_1,
    }),
  );
  for (const line of input.checklistText.split(/\r?\n/)) {
    children.push(new Paragraph({ text: line }));
  }

  children.push(
    new Paragraph({
      text: "Clarifying Questions",
      heading: HeadingLevel.HEADING_1,
    }),
  );

  if (input.questions.length === 0) {
    children.push(new Paragraph({ text: "No clarifying questions." }));
  } else {
    input.questions.forEach((question, index) => {
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: `${index + 1}. ${question.topic}: `,
              bold: true,
            }),
            new TextRun({ text: question.prompt }),
          ],
          spacing: { before: 80 },
        }),
      );
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: `Suggested options: ${question.options.join(" / ")}`,
              italics: true,
              size: 20,
            }),
          ],
          indent: { left: 360 },
        }),
      );
    });
  }

  const doc = new Document({
    sections: [{ children }],
  });

  const blob = await Packer.toBlob(doc);
  triggerDownload(blob, filename);
}

/**
 * Generates and downloads a real PDF (.pdf) file entirely in the browser.
 */
export function downloadPdfFile(
  input: MarkdownExportInput,
  filename = "briefready-brief.pdf",
): void {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const marginX = 48;
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const contentWidth = pageWidth - marginX * 2;
  let y = 52;

  function ensureSpace(heightNeeded: number) {
    if (y + heightNeeded > pageHeight - 48) {
      doc.addPage();
      y = 52;
    }
  }

  function addHeading(text: string, size: number, gapBefore = 14) {
    y += gapBefore;
    ensureSpace(size + 12);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(size);
    doc.setTextColor(15, 23, 42);
    doc.text(text, marginX, y);
    y += size * 0.8 + 6;
  }

  function addWrappedText(text: string, size = 10, italic = false, indent = 0) {
    doc.setFont("helvetica", italic ? "italic" : "normal");
    doc.setFontSize(size);
    doc.setTextColor(51, 65, 85);
    const lines = doc.splitTextToSize(text, contentWidth - indent) as string[];
    const lineHeight = size * 1.45;
    for (const line of lines) {
      ensureSpace(lineHeight);
      doc.text(line, marginX + indent, y);
      y += lineHeight;
    }
  }

  const title = input.title?.trim() || "BriefReady Project Brief";
  addHeading(title, 18, 0);

  addHeading("Original Request", 13, 8);
  addWrappedText(input.originalText, 10.5, true);

  addHeading("Findings", 13, 12);
  const groups: Array<{ label: FindingLabel; heading: string }> = [
    { label: "confirmed", heading: "Confirmed" },
    { label: "unclear", heading: "Unclear" },
    { label: "missing", heading: "Missing" },
  ];

  for (const group of groups) {
    const items = input.findings.filter((f) => f.label === group.label);
    addHeading(`${group.heading} (${items.length})`, 11, 6);
    if (items.length === 0) {
      addWrappedText("• None", 10, false, 8);
    } else {
      for (const item of items) {
        if (item.label === "missing") {
          addWrappedText(
            `• ${item.topic}: Not stated in the request.`,
            9.5,
            false,
            8,
          );
        } else {
          addWrappedText(
            `• ${item.topic}: "${item.quote}" (chars ${item.start}-${item.end}) — ${item.reason}`,
            9.5,
            false,
            8,
          );
        }
      }
    }
  }

  addHeading("Draft Brief", 13, 12);
  for (const line of input.briefText.split(/\r?\n/)) {
    addWrappedText(line || " ", 10);
  }

  addHeading("Deliverables Checklist", 13, 12);
  for (const line of input.checklistText.split(/\r?\n/)) {
    addWrappedText(line || " ", 10);
  }

  addHeading("Clarifying Questions", 13, 12);
  if (input.questions.length === 0) {
    addWrappedText("No clarifying questions.", 10);
  } else {
    input.questions.forEach((question, index) => {
      addWrappedText(
        `${index + 1}. ${question.topic}: ${question.prompt}`,
        10,
      );
      addWrappedText(
        `Suggested options: ${question.options.join(" / ")}`,
        9,
        true,
        14,
      );
      y += 4;
    });
  }

  doc.save(filename);
}
