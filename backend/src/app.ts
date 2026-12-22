import cors from "cors";
import express, {
  type NextFunction,
  type Request,
  type Response,
} from "express";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import { analyze } from "./engine/analyze";
import {
  AnalysisResultSchema,
  InputValidationError,
  TopicSchema,
  type Finding,
} from "./engine/types";
import { verifyFindings } from "./engine/verify";
import {
  AnalyzeRequestSchema,
  SaveBriefRequestSchema,
  ShareTokenParamSchema,
} from "./lib/schemas";
import {
  createSupabaseRepository,
  type BriefRepository,
} from "./lib/supabase";
import { generateShareToken } from "./lib/token";

export interface AppOptions {
  repository?: BriefRepository | null;
}

class CorsForbiddenError extends Error {
  constructor() {
    super("CORS origin not allowed.");
    this.name = "CorsForbiddenError";
  }
}

function getAllowedOrigins(): Set<string> {
  const origins = new Set<string>();
  const envOrigin = process.env.FRONTEND_ORIGIN?.trim().replace(/\/+$/, "");
  if (envOrigin) {
    origins.add(envOrigin);
  }
  if (process.env.NODE_ENV !== "production") {
    origins.add("http://localhost:3000");
    origins.add("http://localhost:3001");
  }
  return origins;
}

export function createApp(options: AppOptions = {}) {
  const app = express();

  // Disable X-Powered-By and apply standard security headers
  app.use(helmet());

  // Strict CORS: allow only FRONTEND_ORIGIN (and localhost:3000 in development)
  app.use(
    cors({
      origin(origin, callback) {
        // Allow non-browser requests with no Origin header (e.g. Render health checks, curl, supertest)
        if (!origin) {
          callback(null, true);
          return;
        }
        const allowed = getAllowedOrigins();
        const normalized = origin.trim().replace(/\/+$/, "");
        if (allowed.has(normalized)) {
          callback(null, true);
          return;
        }
        callback(new CorsForbiddenError());
      },
      methods: ["GET", "POST", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type"],
      credentials: false,
    }),
  );

  // Bounded JSON payload
  app.use(express.json({ limit: "100kb" }));

  // Global rate limiter: 60 requests/min per IP
  const globalLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 60,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: "Too many requests. Please try again in a minute." },
  });

  // Tighter rate limiter for saving briefs
  const saveLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 15,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      error: "Too many save attempts. Please wait a minute and try again.",
    },
  });

  app.use(globalLimiter);

  const resolveRepository = (): BriefRepository | null => {
    if ("repository" in options) {
      return options.repository ?? null;
    }
    return createSupabaseRepository();
  };

  // Health check — never touches the database
  app.get("/health", (_req: Request, res: Response) => {
    res.status(200).json({ status: "ok" });
  });

  // Analyse endpoint
  app.post("/analyze", (req: Request, res: Response) => {
    const parsed = AnalyzeRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message ?? "Invalid request body.",
      });
      return;
    }

    try {
      const result = analyze(parsed.data.text);
      const validated = AnalysisResultSchema.parse(result);
      res.status(200).json(validated);
    } catch (err) {
      if (err instanceof InputValidationError) {
        res.status(400).json({ error: err.message });
        return;
      }
      res.status(500).json({ error: "Analysis failed. Please try again." });
    }
  });

  // Save brief (re-runs engine + verifier server-side; never trusts client findings)
  app.post(
    "/briefs",
    saveLimiter,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const repo = resolveRepository();
        if (!repo) {
          res.status(503).json({ error: "Saving is not configured" });
          return;
        }

        const parsed = SaveBriefRequestSchema.safeParse(req.body);
        if (!parsed.success) {
          res.status(400).json({
            error: parsed.error.issues[0]?.message ?? "Invalid brief payload.",
          });
          return;
        }

        const { originalText, briefText, checklistText, questions, title } =
          parsed.data;

        // Re-run engine and mandatory verifier on the server
        const analyzed = analyze(originalText);
        const { verified } = verifyFindings(originalText, analyzed.findings);

        const shareToken = generateShareToken();
        const trimmedTitle = title?.trim() ? title.trim() : null;

        const saved = await repo.createBrief({
          shareToken,
          title: trimmedTitle,
          originalText,
          briefText,
          checklistText,
          findings: verified.map((f) => ({
            label: f.label,
            topic: f.topic,
            quote: f.quote,
            startPos: f.start,
            endPos: f.end,
            reason: f.reason,
          })),
          questions: questions.map((q, index) => ({
            text: q.prompt,
            priority: index + 1,
            options: q.options,
            status: q.status,
          })),
        });

        res.status(201).json({ shareToken: saved.shareToken });
      } catch (err) {
        next(err);
      }
    },
  );

  // Load saved brief by share token (re-runs verifier before returning)
  app.get(
    "/briefs/:token",
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const repo = resolveRepository();
        if (!repo) {
          res.status(503).json({ error: "Saving is not configured" });
          return;
        }

        const tokenParsed = ShareTokenParamSchema.safeParse(req.params.token);
        if (!tokenParsed.success) {
          res.status(404).json({ error: "Brief not found." });
          return;
        }

        const loaded = await repo.getBriefByToken(tokenParsed.data);
        if (!loaded) {
          res.status(404).json({ error: "Brief not found." });
          return;
        }

        const candidateFindings: Finding[] = [];
        for (const row of loaded.findings) {
          const topicParsed = TopicSchema.safeParse(row.topic);
          if (!topicParsed.success) continue;
          candidateFindings.push({
            id: row.id,
            label: row.label,
            topic: topicParsed.data,
            quote: row.quote,
            start: row.start_pos,
            end: row.end_pos,
            reason: row.reason,
          });
        }

        const { verified } = verifyFindings(
          loaded.brief.original_text,
          candidateFindings,
        );

        res.status(200).json({
          title: loaded.brief.title,
          originalText: loaded.brief.original_text,
          createdAt: loaded.brief.created_at,
          version: {
            versionNo: loaded.version.version_no,
            briefText: loaded.version.brief_text,
            checklistText: loaded.version.checklist_text,
            readinessState: loaded.version.readiness_state,
            createdAt: loaded.version.created_at,
          },
          findings: verified,
          questions: loaded.questions.map((q) => ({
            id: q.id,
            topic:
              verified.find((f) => f.label !== "confirmed")?.topic ??
              "deliverable",
            prompt: q.text,
            options: Array.isArray(q.options) ? q.options : ["Not decided"],
            status: q.status === "unclear" ? "unclear" : "missing",
            priority: q.priority,
          })),
        });
      } catch (err) {
        next(err);
      }
    },
  );

  // Delete saved brief (cascade deletes version, findings, and questions)
  app.delete(
    "/briefs/:token",
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const repo = resolveRepository();
        if (!repo) {
          res.status(503).json({ error: "Saving is not configured" });
          return;
        }

        const tokenParsed = ShareTokenParamSchema.safeParse(req.params.token);
        if (!tokenParsed.success) {
          res.status(404).json({ error: "Brief not found." });
          return;
        }

        const deleted = await repo.deleteBriefByToken(tokenParsed.data);
        if (!deleted) {
          res.status(404).json({ error: "Brief not found." });
          return;
        }

        res.status(204).send();
      } catch (err) {
        next(err);
      }
    },
  );

  // 404 fallback
  app.use((_req: Request, res: Response) => {
    res.status(404).json({ error: "Route not found." });
  });

  // Single generic error handler (never echoes user text, tokens, or secrets)
  app.use(
    (err: unknown, _req: Request, res: Response, _next: NextFunction) => {
      if (err instanceof CorsForbiddenError) {
        res.status(403).json({ error: "Origin not allowed." });
        return;
      }

      if (
        typeof err === "object" &&
        err !== null &&
        "type" in err &&
        (err as { type?: string }).type === "entity.parse.failed"
      ) {
        res.status(400).json({ error: "Invalid JSON payload." });
        return;
      }

      if (
        typeof err === "object" &&
        err !== null &&
        "type" in err &&
        (err as { type?: string }).type === "entity.too.large"
      ) {
        res.status(413).json({ error: "Request payload too large." });
        return;
      }

      res.status(500).json({ error: "Internal server error." });
    },
  );

  return app;
}
