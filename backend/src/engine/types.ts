import { z } from "zod";

export const MIN_REQUEST_LENGTH = 15;
export const MAX_REQUEST_LENGTH = 5000;

export const FindingLabelSchema = z.enum(["confirmed", "unclear", "missing"]);
export type FindingLabel = z.infer<typeof FindingLabelSchema>;

export const TOPICS = [
  "deliverable",
  "main features",
  "pages/screens",
  "platform",
  "design style",
  "content owner",
  "deadline",
  "budget",
  "definition of done",
  "number of revisions",
  "technical constraints",
] as const;

export const TopicSchema = z.enum(TOPICS);
export type Topic = z.infer<typeof TopicSchema>;

export const FindingSchema = z
  .object({
    id: z.string().min(1),
    label: FindingLabelSchema,
    topic: TopicSchema,
    quote: z.string().nullable(),
    start: z.number().int().nonnegative().nullable(),
    end: z.number().int().nonnegative().nullable(),
    reason: z.string().min(1),
  })
  .superRefine((finding, ctx) => {
    if (finding.label === "missing") {
      if (finding.quote !== null || finding.start !== null || finding.end !== null) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Missing findings must have null quote, start, and end.",
        });
      }
      return;
    }

    if (finding.quote === null || finding.start === null || finding.end === null) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Confirmed and Unclear findings must include quote, start, and end.",
      });
      return;
    }

    if (finding.end <= finding.start) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Finding end offset must be greater than start offset.",
      });
    }
  });

export type Finding = z.infer<typeof FindingSchema>;

export const QuestionSchema = z.object({
  id: z.string().min(1),
  topic: TopicSchema,
  prompt: z.string().min(1),
  options: z.array(z.string().min(1)).min(4).max(5),
  status: z.enum(["missing", "unclear"]),
  priority: z.number().int().positive(),
});

export type Question = z.infer<typeof QuestionSchema>;

export const AnalysisResultSchema = z.object({
  originalText: z.string(),
  findings: z.array(FindingSchema),
  questions: z.array(QuestionSchema),
  brief: z.string(),
  checklist: z.string(),
});

export type AnalysisResult = z.infer<typeof AnalysisResultSchema>;

export const RequestInputSchema = z
  .string()
  .refine((value) => value.trim().length > 0, {
    message: "Please paste a client request before analysing.",
  })
  .refine((value) => value.length >= MIN_REQUEST_LENGTH, {
    message: `Please enter at least ${MIN_REQUEST_LENGTH} characters so there is enough context to analyse.`,
  })
  .refine((value) => value.length <= MAX_REQUEST_LENGTH, {
    message: `Request is too long. Please keep it under ${MAX_REQUEST_LENGTH} characters.`,
  });

export class InputValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InputValidationError";
  }
}

export interface SentenceSpan {
  text: string;
  start: number;
  end: number;
}

export interface TokenSpan {
  text: string;
  start: number;
  end: number;
}

export interface CandidateMatch {
  topic: Topic;
  kind: "vague" | "specific" | "mention";
  quote: string;
  start: number;
  end: number;
  reason: string;
  /** Optional priority to prefer more specific multi-word matches over sub-matches */
  specificity?: number;
}

export interface VerifyResult {
  verified: Finding[];
  removedCount: number;
}
