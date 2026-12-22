import type { Topic } from "./types";

/**
 * Maintained rule lexicons for BriefReady.
 * Every Confirmed or Unclear label in the engine traces directly to a pattern
 * in this file so judges and maintainers can audit and extend rules easily.
 *
 * Guidelines when adding new rules:
 * - Never use the `g` flag lightly inside shared objects without resetting
 *   or cloning in extract.ts (extract.ts clones with `gi` safely).
 * - Prefer word boundaries (`\b`) to avoid partial-word false positives.
 * - Put vague/ambiguous terms in `vague` — when in doubt, label Unclear.
 */

export interface PatternRule {
  /** Human-readable description explaining why the match received its label */
  reason: string;
  /** Regex pattern matched case-insensitively against the ORIGINAL text */
  pattern: RegExp;
  /** Optional capture group index to quote instead of the full match (default 0) */
  group?: number;
  /** Tie-breaker when multiple patterns overlap (higher wins) */
  specificity?: number;
}

export interface TopicLexicon {
  /** Concrete, unambiguous values that justify a Confirmed label */
  specific: PatternRule[];
  /** Vague, relative, or subjective terms that MUST be labelled Unclear */
  vague: PatternRule[];
  /** Weak mentions of a topic without a clear value (fallback -> Unclear) */
  mentions: PatternRule[];
}

export const TOPIC_LEXICONS: Record<Topic, TopicLexicon> = {
  /**
   * Deliverable:
   * Confirmed when a concrete deliverable noun is named.
   * Missing when no deliverable is stated.
   */
  deliverable: {
    specific: [
      {
        pattern:
          /\b(?:e-?commerce\s+(?:store|site|website|app)|online\s+store|landing\s+page|web\s+app(?:lication)?|mobile\s+app(?:lication)?|brand\s+identity|pitch\s+deck|design\s+system|admin\s+panel|REST\s+API|GraphQL\s+API)\b/i,
        reason: "Concrete deliverable explicitly named.",
        specificity: 3,
      },
      {
        pattern:
          /\b(?:website|web\s*site|webpage|logo|portfolio|dashboard|marketplace|blog|newsletter|brochure|flyer|poster|banner|video|presentation|prototype|wireframe|mockups?|chatbot|extension|plugin|API|app|application|store|portal)\b/i,
        reason: "Concrete deliverable explicitly named.",
        specificity: 2,
      },
    ],
    vague: [
      {
        pattern: /\b(?:something\s+online|digital\s+presence|online\s+thing|some\s+design\s+work)\b/i,
        reason: "Deliverable is described too vaguely to scope.",
        specificity: 2,
      },
    ],
    mentions: [],
  },

  /**
   * Main features:
   * Named concrete features -> each is Confirmed with its exact quote.
   * Vague catch-alls ("all features", "everything", "like <brand>") -> Unclear.
   */
  "main features": {
    specific: [
      {
        pattern:
          /\b(?:admin\s+dashboard|user\s+authentication|order\s+tracking|live\s+tracking|push\s+notifications?|shopping\s+cart|payment\s+gateway|contact\s+form|lead\s+form|file\s+upload|social\s+login|password\s+reset|role-?based\s+access)\b/i,
        reason: "Specific feature explicitly requested.",
        specificity: 3,
      },
      {
        pattern:
          /\b(?:login|sign\s*-?\s*up|authentication|payments?|checkout|search|filters?|chat|messaging|booking|reservations?|calendar|cart|notifications?|reviews?|ratings?|analytics|reports?|profiles?|dashboard|comments?|map|geolocation|subscription|invoicing)\b/i,
        reason: "Specific feature explicitly requested.",
        specificity: 2,
      },
    ],
    vague: [
      {
        pattern: /\b(?:like\s+[A-Z][\w.&-]+)\b/,
        reason: "Reference to another brand does not specify which exact features to build.",
        specificity: 3,
      },
      {
        pattern: /\b(?:simple\s+but\s+powerful|all\s+(?:the\s+)?features|everything\s+(?:it\s+needs|needed|else)|standard\s+features|usual\s+features|basic\s+features|full\s+functionality|etc\.?)\b/i,
        reason: "Phrase does not list concrete, testable features.",
        specificity: 2,
      },
    ],
    mentions: [
      {
        pattern: /\b(?:features?|functionality|capabilities)\b/i,
        reason: "Features are mentioned, but specific features are not listed.",
        specificity: 1,
      },
    ],
  },

  /**
   * Pages / screens:
   * Number next to page(s)/screen(s) -> Confirmed.
   * "few pages", "some pages", "multiple" -> Unclear.
   */
  "pages/screens": {
    specific: [
      {
        pattern:
          /\b(?:\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\s+(?:main\s+)?(?:pages?|screens?|views?|tabs?)\b/i,
        reason: "Specific number of pages or screens stated.",
        specificity: 3,
      },
      {
        pattern: /\b(?:single[- ]page|one[- ]pager)\b/i,
        reason: "Single-page scope explicitly stated.",
        specificity: 3,
      },
    ],
    vague: [
      {
        pattern:
          /\b(?:(?:a\s+)?few|some|several|multiple|many|handful\s+of|couple\s+of)\s+(?:pages?|screens?|views?|sections?|tabs?)\b/i,
        reason: "Page or screen count is vague and needs an exact number.",
        specificity: 2,
      },
      {
        pattern: /\b(?:multi[- ]page|multiple)\b/i,
        reason: "Indicates more than one page/screen without specifying how many.",
        specificity: 1,
      },
    ],
    mentions: [
      {
        pattern: /\b(?:pages?|screens?)\b/i,
        reason: "Pages or screens are mentioned without an exact count or list.",
        specificity: 1,
      },
    ],
  },

  /**
   * Platform:
   * Explicit android / ios / web / desktop -> Confirmed.
   * "app" alone with no platform stated -> Missing (never guess).
   */
  platform: {
    specific: [
      {
        pattern:
          /\b(?:android|ios|iphone|ipad|web\s+browser|cross[- ]platform|windows|macos|linux|desktop|web[- ]based|responsive\s+web)\b/i,
        reason: "Target platform explicitly specified.",
        specificity: 3,
      },
      {
        pattern: /\bweb\b/i,
        reason: "Web platform explicitly specified.",
        specificity: 2,
      },
    ],
    vague: [
      {
        pattern: /\b(?:all\s+platforms?|every\s+device|both\s+platforms?|mobile\s+and\s+everything|everywhere)\b/i,
        reason: "Target platform is too broad and needs explicit confirmation.",
        specificity: 2,
      },
      {
        pattern: /\bmobile\b/i,
        reason: "Mobile is mentioned without specifying Android, iOS, or both.",
        specificity: 1,
      },
    ],
    mentions: [],
  },

  /**
   * Design style:
   * Vague adjectives or "like <brand>" -> Unclear.
   * Named colours, reference URLs, or named style guide -> Confirmed.
   */
  "design style": {
    specific: [
      {
        pattern: /https?:\/\/[^\s,)]+/i,
        reason: "Concrete reference URL provided for design style.",
        specificity: 4,
      },
      {
        pattern: /#[0-9a-f]{3,8}\b/i,
        reason: "Explicit hex colour code specified.",
        specificity: 4,
      },
      {
        pattern:
          /\b(?:material\s+design(?:\s+3)?|brand\s+guidelines?|style\s+guide|figma\s+(?:file|kit|link)|tailwind\s+ui|apple\s+hig)\b/i,
        reason: "Named design system or style guide referenced.",
        specificity: 3,
      },
      {
        pattern:
          /\b(?:navy\s+blue|forest\s+green|royal\s+blue|black\s+and\s+white|dark\s+blue|light\s+blue|pastel\s+\w+|crimson|maroon|teal|purple|indigo|orange|yellow|green|blue|red|gold|silver|charcoal|beige|cream|white|black)\s+(?:and|&|with|\+|palette|theme|colou?rs?)\b/i,
        reason: "Explicit colour palette stated.",
        specificity: 3,
      },
    ],
    vague: [
      {
        pattern: /\b(?:like\s+[A-Z][\w.&-]+)\b/,
        reason: "Comparing style to another brand is subjective without concrete visual specifics.",
        specificity: 3,
      },
      {
        pattern:
          /\b(?:modern|clean|simple|simpler|sleek|professional|nice|attractive|minimal|minimalist|catchy|cool|fresh|bold|aesthetic|trendy|elegant|fancy|stylish|beautiful|premium|classy|eye[- ]catching|user[- ]friendly|vibrant)\b/i,
        reason: "Subjective style adjective needs concrete references or colour/typography direction.",
        specificity: 2,
      },
    ],
    mentions: [
      {
        pattern: /\b(?:design\s+style|look\s+and\s+feel|branding|aesthetic)\b/i,
        reason: "Design style is mentioned without concrete references.",
        specificity: 1,
      },
    ],
  },

  /**
   * Content owner:
   * Explicit ownership statements -> Confirmed.
   * Statements with vague timing ("later", "soon") -> Unclear.
   */
  "content owner": {
    specific: [
      {
        pattern:
          /\b(?:I\s+(?:will|'ll)\s+(?:provide|supply|send|share|write)\s+(?:all\s+|the\s+)?(?:content|copy|text|images|photos|assets))\b/i,
        reason: "Client explicitly states they will provide the content.",
        specificity: 3,
      },
      {
        pattern:
          /\b(?:we\s+(?:will|'ll)\s+(?:provide|supply|send|share|write)\s+(?:all\s+|the\s+)?(?:content|copy|text|images|photos|assets))\b/i,
        reason: "Client explicitly states their team will provide the content.",
        specificity: 3,
      },
      {
        pattern:
          /\b(?:you\s+(?:can\s+|will\s+|should\s+)?(?:write|create|provide|handle)\s+(?:all\s+|the\s+)?(?:content|copy|text|images|photos|assets))\b/i,
        reason: "Freelancer is explicitly assigned to create the content.",
        specificity: 3,
      },
    ],
    vague: [
      {
        pattern:
          /\b(?:(?:I|we)\s+(?:will|'ll)\s+(?:provide|supply|send|share)\s+(?:all\s+|the\s+)?(?:content|copy|text|images|photos|assets)\s+(?:later|soon|shortly|eventually|next\s+week|after\s+\w+))\b/i,
        reason: "Content owner is mentioned, but the delivery timing is vague.",
        specificity: 4,
      },
      {
        pattern: /\b(?:content\s+(?:tbd|pending|later|to\s+follow|not\s+ready))\b/i,
        reason: "Content status is unresolved and needs an owner and date.",
        specificity: 3,
      },
    ],
    mentions: [
      {
        pattern: /\b(?:content|copywriting|photos|images|assets)\b/i,
        reason: "Content is mentioned without confirming who will provide it.",
        specificity: 1,
      },
    ],
  },

  /**
   * Deadline:
   * Absolute dates are also extracted with chrono-node in extract.ts.
   * Relative or vague phrases here MUST take precedence as Unclear.
   */
  deadline: {
    specific: [],
    vague: [
      {
        pattern:
          /\b(?:as\s+soon\s+as\s+possible|a\.?s\.?a\.?p\.?|quickly|quick|soon|urgently?|urgent|rush|immediately|right\s+away|fast\s+turnaround|yesterday|tight\s+deadline|short\s+notice)\b/i,
        reason: "Urgency word does not give a concrete calendar deadline.",
        specificity: 3,
      },
      {
        pattern:
          /\b(?:(?:by\s+)?(?:the\s+)?(?:next\s+week|this\s+week|next\s+month|this\s+month|next\s+quarter|end\s+of\s+(?:the\s+)?(?:week|month)|the\s+weekend|weekend))\b/i,
        reason: "Relative timeframe needs a confirmed calendar date.",
        specificity: 3,
      },
      {
        pattern:
          /\b(?:in\s+(?:a\s+)?(?:few|couple\s+of|some|several)\s+(?:days?|weeks?|months?)|few\s+days?|couple\s+of\s+(?:days?|weeks?))\b/i,
        reason: "Relative range needs a specific target date.",
        specificity: 3,
      },
    ],
    mentions: [
      {
        pattern: /\b(?:deadline|due\s+date|timeline|launch\s+date|delivery\s+date)\b/i,
        reason: "Timeline is mentioned without a concrete date.",
        specificity: 1,
      },
    ],
  },

  /**
   * Budget:
   * Number with currency symbol or code -> Confirmed.
   * Words like low, cheap, affordable, tight budget, flexible -> Unclear.
   */
  budget: {
    specific: [
      {
        pattern:
          /(?:[$€£₹]\s?\d[\d,]*(?:\.\d{1,2})?(?:\s?[kKmM])?|\b(?:Rs\.?|INR|USD|EUR|GBP|CAD|AUD)\s?\d[\d,]*(?:\.\d{1,2})?(?:\s?[kKmM])?|\b\d[\d,]*(?:\.\d{1,2})?(?:\s?[kKmM])?\s?(?:Rs\.?|INR|USD|EUR|GBP|CAD|AUD|dollars?|rupees?|euros?|pounds?|bucks)\b)/i,
        reason: "Explicit budget amount with currency stated.",
        specificity: 4,
      },
    ],
    vague: [
      {
        pattern:
          /\b(?:tight\s+budget|low\s+budget|small\s+budget|limited\s+budget|minimal\s+budget|modest\s+budget|reasonable\s+budget|flexible\s+budget|open\s+budget|no\s+fixed\s+budget)\b/i,
        reason: "Budget is described qualitatively without a numeric range.",
        specificity: 3,
      },
      {
        pattern: /\b(?:budget\s+is\s+(?:low|tight|small|limited|flexible|modest|open))\b/i,
        reason: "Budget is described qualitatively without a numeric range.",
        specificity: 3,
      },
      {
        pattern: /\b(?:low|cheap|cheaper|affordable|inexpensive|budget[- ]friendly|economical|reasonable|flexible|nominal|minimal\s+cost)\b/i,
        reason: "Budget term does not specify a concrete amount or currency.",
        specificity: 2,
      },
    ],
    mentions: [
      {
        pattern: /\b(?:budget|pricing|price|cost|quote|fee|rate)\b/i,
        reason: "Budget is mentioned without stating an amount or range.",
        specificity: 1,
      },
    ],
  },

  /**
   * Definition of done:
   * Confirmed only if explicit acceptance/completion criteria are stated.
   */
  "definition of done": {
    specific: [
      {
        pattern:
          /\b(?:done\s+when\s+[^.!?\n]+|accepted\s+when\s+[^.!?\n]+|deployed\s+to\s+(?:production|vercel|netlify|aws|gcp|azure|app\s+store|play\s+store)|passing\s+(?:all\s+)?(?:unit\s+|integration\s+|e2e\s+)?tests|lighthouse\s+score\s+(?:of\s+)?\d+\+?|source\s+files?\s+delivered)\b/i,
        reason: "Explicit completion or acceptance criterion stated.",
        specificity: 3,
      },
    ],
    vague: [
      {
        pattern: /\b(?:(?:done\s+)?when\s+it\s+(?:looks|feels)\s+(?:good|right|ready|great)|ready\s+to\s+go)\b/i,
        reason: "Completion criteria are subjective and need measurable acceptance conditions.",
        specificity: 4,
      },
    ],
    mentions: [
      {
        pattern: /\b(?:definition\s+of\s+done|acceptance\s+criteria|sign[- ]?off|handover)\b/i,
        reason: "Completion criteria are mentioned without concrete standards.",
        specificity: 1,
      },
    ],
  },

  /**
   * Number of revisions:
   * Confirmed only when an explicit count (or "no revisions") is stated.
   */
  "number of revisions": {
    specific: [
      {
        pattern:
          /\b(?:\d+|one|two|three|four|five|zero|no)\s+(?:rounds?\s+of\s+)?(?:revisions?|edits?|iterations?|changes?)\b/i,
        reason: "Explicit number of revisions stated.",
        specificity: 3,
      },
    ],
    vague: [
      {
        pattern:
          /\b(?:(?:a\s+)?few|some|several|multiple|unlimited)\s+(?:rounds?\s+of\s+)?(?:revisions?|edits?|iterations?|changes?)\b/i,
        reason: "Revision allowance is vague or unbounded and needs a clear cap.",
        specificity: 2,
      },
    ],
    mentions: [
      {
        pattern: /\b(?:revisions?|feedback\s+rounds?|iterations?)\b/i,
        reason: "Revisions are mentioned without stating how many rounds are included.",
        specificity: 1,
      },
    ],
  },

  /**
   * Technical constraints:
   * Confirmed only when explicit technologies, frameworks, hosting, or
   * compliance requirements are named.
   */
  "technical constraints": {
    specific: [
      {
        pattern:
          /\b(?:must\s+use|built\s+(?:with|in|on)|using|stack\s*:\s*)\s*(?:React(?:\.js)?|Next\.js|Vue(?:\.js)?|Angular|Svelte|WordPress|Shopify|Webflow|Wix|Squarespace|Flutter|React\s+Native|Swift|Kotlin|Node\.js|Python|Django|Flask|Rails|Laravel|TypeScript|PostgreSQL|MySQL|MongoDB|Firebase|AWS|Vercel|Netlify|Figma|Illustrator|Photoshop|Canva)\b/i,
        reason: "Explicit technical requirement or tool specified.",
        specificity: 4,
      },
      {
        pattern:
          /\b(?:React(?:\.js)?|Next\.js|Vue(?:\.js)?|Angular|Svelte|WordPress|Shopify|Webflow|Flutter|React\s+Native|Swift|Kotlin|Node\.js|Django|PostgreSQL|MySQL|MongoDB|Firebase|WCAG\s+[\d.]+|GDPR|HIPAA)\b/i,
        reason: "Explicit technical stack or compliance standard named.",
        specificity: 2,
      },
    ],
    vague: [
      {
        pattern: /\b(?:scalable|future[- ]proof|fast\s+tech|best\s+tech|latest\s+stack|modern\s+stack)\b/i,
        reason: "Technical expectation is vague without naming concrete constraints or targets.",
        specificity: 2,
      },
    ],
    mentions: [
      {
        pattern: /\b(?:tech\s+stack|hosting|compatibility|accessibility|compliance|constraints?)\b/i,
        reason: "Technical constraints are mentioned without specific requirements.",
        specificity: 1,
      },
    ],
  },
};
