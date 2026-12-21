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

export const FindingSchema = z.object({
  id: z.string().min(1),
  label: FindingLabelSchema,
  topic: TopicSchema,
  quote: z.string().nullable(),
  start: z.number().int().nonnegative().nullable(),
  end: z.number().int().nonnegative().nullable(),
  reason: z.string().min(1),
});
export type Finding = z.infer<typeof FindingSchema>;

export const QuestionSchema = z.object({
  id: z.string().min(1),
  topic: TopicSchema,
  prompt: z.string().min(1),
  options: z.array(z.string().min(1)).min(1),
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

export const SaveBriefResponseSchema = z.object({
  shareToken: z.string().min(1),
});
export type SaveBriefResponse = z.infer<typeof SaveBriefResponseSchema>;

export const SavedBriefResponseSchema = z.object({
  title: z.string().nullable(),
  originalText: z.string(),
  createdAt: z.string(),
  version: z.object({
    versionNo: z.number().int().positive(),
    briefText: z.string(),
    checklistText: z.string(),
    readinessState: z.string().nullable(),
    createdAt: z.string(),
  }),
  findings: z.array(FindingSchema),
  questions: z.array(QuestionSchema),
});
export type SavedBriefResponse = z.infer<typeof SavedBriefResponseSchema>;
