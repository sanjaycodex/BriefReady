import type { Finding, Question, Topic } from "./types";

/**
 * Priority order puts scoping & pricing blockers first.
 * Note: pages/screens precedes main features so requests with a confirmed
 * deliverable (e.g. "Build a modern website quickly.") ask about pages first.
 */
const QUESTION_PRIORITY_ORDER: Topic[] = [
  "deliverable",
  "pages/screens",
  "main features",
  "platform",
  "deadline",
  "budget",
  "content owner",
  "design style",
  "definition of done",
  "number of revisions",
  "technical constraints",
];

interface QuestionTemplate {
  prompt: string;
  options: string[];
}

const QUESTION_TEMPLATES: Record<Topic, QuestionTemplate> = {
  deliverable: {
    prompt: "What exact deliverable do you need me to create?",
    options: ["Website", "Mobile app", "Logo / brand kit", "Web app", "Not decided"],
  },
  "pages/screens": {
    prompt: "Which pages do you need, and what should each one do?",
    options: ["One page", "Two to five pages", "More than five pages", "Not decided"],
  },
  "main features": {
    prompt: "Which specific features must be included in the first version?",
    options: [
      "Contact form / lead capture",
      "Login & user accounts",
      "Payments / checkout",
      "Admin dashboard",
      "Not decided",
    ],
  },
  platform: {
    prompt: "Which platform(s) should this be built for?",
    options: ["Web only", "Android only", "iOS only", "Android and iOS", "Not decided"],
  },
  deadline: {
    prompt: "What exact calendar date do you need the final delivery by?",
    options: [
      "Within 1 week",
      "Within 2–4 weeks",
      "Within 1–2 months",
      "Flexible / no hard date",
      "Not decided",
    ],
  },
  budget: {
    prompt: "What budget range (with currency) have you set aside for this project?",
    options: ["Under $500", "$500 – $2,000", "$2,000 – $5,000", "Over $5,000", "Not decided"],
  },
  "content owner": {
    prompt: "Who will provide the text, images, and brand assets, and when will they be ready?",
    options: [
      "Client provides before kickoff",
      "Client provides during the project",
      "Freelancer creates the content",
      "Not decided",
    ],
  },
  "design style": {
    prompt: "Do you have reference links, brand colours, or a style guide we should follow?",
    options: [
      "Share 2–3 reference links",
      "Use existing brand guidelines",
      "Freelancer proposes options",
      "Not decided",
    ],
  },
  "definition of done": {
    prompt: "What specific condition will confirm the project is complete and ready for sign-off?",
    options: [
      "Live deployment completed",
      "Final design files delivered",
      "All agreed features tested",
      "Not decided",
    ],
  },
  "number of revisions": {
    prompt: "How many rounds of revisions should be included in the scope?",
    options: ["1 round", "2 rounds", "3 rounds", "Not decided"],
  },
  "technical constraints": {
    prompt: "Are there any required tools, frameworks, hosting services, or compliance standards?",
    options: [
      "No specific constraint",
      "Must use existing stack",
      "Specific CMS / platform",
      "Accessibility / compliance needed",
      "Not decided",
    ],
  },
};

/**
 * Generates one prioritised clarification question for every topic that is
 * Missing or Unclear. Suggested options are display-only and NEVER enter the brief.
 */
export function generateQuestions(findings: Finding[]): Question[] {
  const unresolvedByTopic = new Map<Topic, "missing" | "unclear">();

  for (const finding of findings) {
    if (finding.label === "confirmed") continue;

    const current = unresolvedByTopic.get(finding.topic);
    if (!current || finding.label === "unclear") {
      unresolvedByTopic.set(finding.topic, finding.label);
    }
  }

  const questions: Question[] = [];
  let priority = 1;

  for (const topic of QUESTION_PRIORITY_ORDER) {
    const status = unresolvedByTopic.get(topic);
    if (!status) continue;

    const template = QUESTION_TEMPLATES[topic];
    questions.push({
      id: `q-${topic.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}`,
      topic,
      prompt: template.prompt,
      options: [...template.options],
      status,
      priority: priority++,
    });
  }

  return questions;
}
