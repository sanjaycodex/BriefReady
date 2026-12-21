import { z } from "zod";
import {
  MAX_REQUEST_LENGTH,
  MIN_REQUEST_LENGTH,
  QuestionSchema,
} from "../engine/types";

export const MAX_SAVED_TEXT_LENGTH = 20000;
export const MAX_TITLE_LENGTH = 160;

export const AnalyzeRequestSchema = z.object({
  text: z
    .string({ required_error: "Request text is required." })
    .refine((value) => value.trim().length > 0, {
      message: "Please paste a client request before analysing.",
    })
    .refine((value) => value.length >= MIN_REQUEST_LENGTH, {
      message: `Please enter at least ${MIN_REQUEST_LENGTH} characters.`,
    })
    .refine((value) => value.length <= MAX_REQUEST_LENGTH, {
      message: `Request must be at most ${MAX_REQUEST_LENGTH} characters.`,
    }),
});

export const SaveBriefRequestSchema = z.object({
  originalText: z
    .string()
    .refine((value) => value.trim().length > 0, {
      message: "Original request text is required.",
    })
    .refine((value) => value.length >= MIN_REQUEST_LENGTH, {
      message: `Original text must be at least ${MIN_REQUEST_LENGTH} characters.`,
    })
    .refine((value) => value.length <= MAX_REQUEST_LENGTH, {
      message: `Original text must be at most ${MAX_REQUEST_LENGTH} characters.`,
    }),
  briefText: z
    .string()
    .max(
      MAX_SAVED_TEXT_LENGTH,
      `Brief text must be at most ${MAX_SAVED_TEXT_LENGTH} characters.`,
    ),
  checklistText: z
    .string()
    .max(
      MAX_SAVED_TEXT_LENGTH,
      `Checklist text must be at most ${MAX_SAVED_TEXT_LENGTH} characters.`,
    ),
  questions: z.array(QuestionSchema).max(20),
  title: z.string().max(MAX_TITLE_LENGTH).optional(),
});

export const ShareTokenParamSchema = z
  .string()
  .regex(/^[A-Za-z0-9_-]{16,64}$/, "Invalid share token format.");

export type AnalyzeRequest = z.infer<typeof AnalyzeRequestSchema>;
export type SaveBriefRequest = z.infer<typeof SaveBriefRequestSchema>;
