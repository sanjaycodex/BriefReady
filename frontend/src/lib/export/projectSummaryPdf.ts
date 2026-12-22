import { jsPDF } from "jspdf";

/**
 * Generates and downloads a comprehensive, judge-ready Project Summary PDF
 * explaining BriefReady's architecture, end-to-end workflow, core rule,
 * and every button/control in the UI.
 */
export function downloadProjectSummaryPdf(
  filename = "briefready-project-summary.pdf",
): void {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const marginX = 44;
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const contentWidth = pageWidth - marginX * 2;
  let y = 48;

  function ensureSpace(heightNeeded: number) {
    if (y + heightNeeded > pageHeight - 44) {
      doc.addPage();
      y = 48;
    }
  }

  function addTitle(title: string, subtitle: string) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.setTextColor(13, 148, 136); // Teal brand
    doc.text(title, marginX, y);
    y += 20;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10.5);
    doc.setTextColor(71, 85, 105);
    const subLines = doc.splitTextToSize(subtitle, contentWidth) as string[];
    for (const line of subLines) {
      doc.text(line, marginX, y);
      y += 14;
    }
    y += 6;
    doc.setDrawColor(203, 213, 225);
    doc.line(marginX, y, pageWidth - marginX, y);
    y += 14;
  }

  function addSection(heading: string) {
    y += 8;
    ensureSpace(28);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.setTextColor(15, 23, 42);
    doc.text(heading, marginX, y);
    y += 16;
  }

  function addParagraph(text: string, indent = 0) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.8);
    doc.setTextColor(51, 65, 85);
    const lines = doc.splitTextToSize(text, contentWidth - indent) as string[];
    for (const line of lines) {
      ensureSpace(14);
      doc.text(line, marginX + indent, y);
      y += 13.5;
    }
    y += 3;
  }

  function addBullet(label: string, description: string) {
    ensureSpace(24);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.8);
    doc.setTextColor(15, 23, 42);
    const prefix = `• ${label}: `;
    doc.text(prefix, marginX + 8, y);

    const prefixWidth = doc.getTextWidth(prefix);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(51, 65, 85);

    const firstLineWidth = contentWidth - 12 - prefixWidth;
    const wrapped = doc.splitTextToSize(description, contentWidth - 20) as string[];
    if (wrapped.length > 0 && doc.getTextWidth(wrapped[0]!) <= firstLineWidth) {
      doc.text(wrapped[0]!, marginX + 8 + prefixWidth, y);
      y += 13.5;
      for (let i = 1; i < wrapped.length; i++) {
        ensureSpace(14);
        doc.text(wrapped[i]!, marginX + 18, y);
        y += 13.5;
      }
    } else {
      y += 13.5;
      for (const line of wrapped) {
        ensureSpace(14);
        doc.text(line, marginX + 18, y);
        y += 13.5;
      }
    }
    y += 2;
  }

  addTitle(
    "BriefReady — Project Summary for Judges",
    "CodeWarriors India 2026 (Round 2) | Built by Team SoloX | Evidence-Backed Client Scope Review",
  );

  addSection("1. What BriefReady Is & Core Rule");
  addParagraph(
    "Freelancers often receive vague, informal client messages (e.g. 'Build a modern website quickly'). BriefReady turns those messages into a structured, evidence-backed project brief without guessing or inventing requirements.",
  );
  addParagraph(
    "CORE RULE: Never turn an assumption into a Confirmed requirement. When in doubt, BriefReady labels a detail as Unclear. Unresolved fields in the Brief and Checklist always read 'To be confirmed'.",
  );

  addSection("2. End-to-End Working (Start to Finish)");
  addBullet(
    "Step 1 — Input & Validation",
    "The user pastes a raw client message (15 to 5,000 characters). BriefReady never trims, normalises, or alters the pasted text so every character offset stays exact.",
  );
  addBullet(
    "Step 2 — API Request with Cold-Start Handling",
    "The Next.js frontend sends POST /analyze to the Express backend with Zod validation, a 15-second timeout, and up to 3 automatic retries with backoff. On page load, a silent GET /health warms up the backend.",
  );
  addBullet(
    "Step 3 — Rule-Based Analysis Engine",
    "The pure TypeScript engine evaluates 11 scoping topics (deliverable, main features, pages/screens, platform, design style, content owner, deadline, budget, definition of done, number of revisions, technical constraints) using maintained lexicons and chrono-node date parsing.",
  );
  addBullet(
    "Step 4 — Mandatory Quote Verification",
    "Before returning results, verifyFindings() checks originalText.slice(start, end) === quote for every Confirmed and Unclear finding. Any mismatch is removed rather than guessed.",
  );
  addBullet(
    "Step 5 — Interactive Review & Export",
    "Results render in a 3-column dashboard: Original Request (left), Findings (middle), and Editable Workspace (right). Users can highlight exact quotes, edit outputs, copy, or export as .md, .docx, or .pdf.",
  );

  addSection("3. Every Button & Control Explained");
  addBullet(
    "Project Summary PDF (Navbar)",
    "Highlighted button in the top navigation bar that generates and downloads this judge evaluation PDF directly in the browser.",
  );
  addBullet(
    "Sun / Moon Theme Toggle (Navbar)",
    "Switches smoothly between Light Mode and Dark Mode, saving the preference in localStorage and respecting system prefers-color-scheme.",
  );
  addBullet(
    "GitHub (Navbar)",
    "Opens the project's GitHub repository in a new tab.",
  );
  addBullet(
    "Analyse request (Hero Input Card)",
    "Validates the textarea (15–5000 chars) and calls POST /analyze. Also triggered via Ctrl+Enter (or Cmd+Enter). Shows a loading spinner and skeleton loaders while running.",
  );
  addBullet(
    "Clear (Hero Input Card)",
    "Resets the textarea, clears validation/API errors, and returns to the initial 'How it works' view.",
  );
  addBullet(
    "Try an example chips (Vague website / Startup logo / Zomato-like app)",
    "Fills the textarea with a realistic client request and immediately runs the analysis so judges can test in one click.",
  );
  addBullet(
    "Filter Tabs (All / Confirmed / Unclear / Missing)",
    "Filters the Findings list by status while showing live counts for each category.",
  );
  addBullet(
    "Finding Cards (Confirmed / Unclear)",
    "Clicking (or pressing Enter/Space on) a Confirmed or Unclear card highlights its exact quoted phrase in the Original Request panel with background, underline, and a single pulse animation. Clicking again clears it.",
  );
  addBullet(
    "Clear highlight (Original Request Panel)",
    "Removes the active highlight from the original text.",
  );
  addBullet(
    "Workspace Tabs (Brief / Checklist / Questions)",
    "Switches between the editable Draft Brief, Deliverables Checklist, and Prioritised Clarifying Questions (ranked so pricing/scoping blockers come first, with read-only suggested options).",
  );
  addBullet(
    "Copy & Reset (Workspace Header)",
    "Copy copies the active tab's text to the clipboard with a toast confirmation. Reset restores the active tab back to the engine's originally generated text.",
  );
  addBullet(
    "Copy Markdown / .md / .docx / .pdf (Action Toolbar)",
    "Exports the complete report (original request, grouped findings with character offsets, brief, checklist, and questions) as clipboard Markdown, a .md file, a Word .docx file, or a .pdf document.",
  );

  addSection("4. Tech Stack, Security & Accessibility");
  addBullet(
    "Frontend",
    "Next.js (App Router), TypeScript (strict), Tailwind CSS v4, Zod, lucide-react, docx, jsPDF. Deployed on Vercel.",
  );
  addBullet(
    "Backend",
    "Node.js, Express, TypeScript, Zod, chrono-node, Helmet, strict CORS, express-rate-limit, and Supabase PostgreSQL (RLS enabled). Deployed on Render.",
  );
  addBullet(
    "Privacy & Accessibility",
    "All user text is rendered as plain React text nodes (no dangerouslySetInnerHTML). Statuses always use both icons and words (Confirmed/Unclear/Missing), visible focus rings, aria-live announcements, and prefers-reduced-motion support.",
  );

  doc.save(filename);
}
