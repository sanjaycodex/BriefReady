import {
  AnalysisResultSchema,
  SaveBriefResponseSchema,
  SavedBriefResponseSchema,
  type AnalysisResult,
  type Question,
  type SavedBriefResponse,
  type SaveBriefResponse,
} from "@/types";

export const DEFAULT_TIMEOUT_MS = 15_000;
export const DEFAULT_MAX_RETRIES = 3;
export const WAKE_UP_DELAY_MS = 3_000;

export class ApiError extends Error {
  readonly status: number;
  readonly notConfigured: boolean;

  constructor(message: string, status: number, notConfigured = false) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.notConfigured = notConfigured;
  }
}

export interface RequestOptions {
  onWakingUp?: (waking: boolean) => void;
  timeoutMs?: number;
  maxRetries?: number;
  retryBaseDelayMs?: number;
  fetchImpl?: typeof fetch;
}

export function getApiBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_API_URL?.trim();
  const base = configured && configured.length > 0 ? configured : "http://localhost:4000";
  return base.replace(/\/+$/, "");
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isRetryableError(err: unknown): boolean {
  if (err instanceof ApiError) {
    return err.status >= 500 && err.status !== 503;
  }
  return true;
}

export async function fetchWithRetry(
  url: string,
  init: RequestInit,
  options: RequestOptions = {},
): Promise<Response> {
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const maxRetries = options.maxRetries ?? DEFAULT_MAX_RETRIES;
  const retryBaseDelayMs = options.retryBaseDelayMs ?? 600;
  const fetchFn = options.fetchImpl ?? fetch;

  let wakeTimer: ReturnType<typeof setTimeout> | undefined;
  let woke = false;

  if (options.onWakingUp) {
    wakeTimer = setTimeout(() => {
      woke = true;
      options.onWakingUp?.(true);
    }, WAKE_UP_DELAY_MS);
  }

  let lastError: unknown;

  try {
    for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

      try {
        const response = await fetchFn(url, {
          ...init,
          signal: controller.signal,
        });
        clearTimeout(timeoutId);

        // Retry only on transient 5xx (not 503 "not configured" or 4xx client errors)
        if (response.status >= 500 && response.status !== 503 && attempt < maxRetries) {
          lastError = new ApiError("Server temporarily unavailable.", response.status);
          await sleep(retryBaseDelayMs * 2 ** attempt);
          continue;
        }

        return response;
      } catch (err) {
        clearTimeout(timeoutId);
        lastError = err;

        if (!isRetryableError(err) || attempt === maxRetries) {
          break;
        }
        await sleep(retryBaseDelayMs * 2 ** attempt);
      }
    }

    throw lastError instanceof Error
      ? lastError
      : new Error("Network request failed.");
  } finally {
    if (wakeTimer) {
      clearTimeout(wakeTimer);
    }
    if (woke) {
      options.onWakingUp?.(false);
    }
  }
}

async function parseErrorMessage(response: Response): Promise<string> {
  try {
    const data = (await response.json()) as { error?: unknown };
    if (typeof data.error === "string" && data.error.trim().length > 0) {
      return data.error;
    }
  } catch {
    // Fall back to generic message
  }
  return `Request failed with status ${response.status}.`;
}

/**
 * Silent fire-and-forget warm-up call for Render free-tier cold starts.
 */
export function warmUpBackend(): void {
  const url = `${getApiBaseUrl()}/health`;
  void fetch(url, { method: "GET", cache: "no-store" }).catch(() => {
    // Intentionally silent
  });
}

export async function analyzeRequest(
  text: string,
  options?: RequestOptions,
): Promise<AnalysisResult> {
  const response = await fetchWithRetry(
    `${getApiBaseUrl()}/analyze`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    },
    options,
  );

  if (!response.ok) {
    const message = await parseErrorMessage(response);
    throw new ApiError(message, response.status);
  }

  const json: unknown = await response.json();
  return AnalysisResultSchema.parse(json);
}

export interface SaveBriefPayload {
  originalText: string;
  briefText: string;
  checklistText: string;
  questions: Question[];
  title?: string;
}

export async function saveBrief(
  payload: SaveBriefPayload,
  options?: RequestOptions,
): Promise<SaveBriefResponse> {
  const response = await fetchWithRetry(
    `${getApiBaseUrl()}/briefs`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    },
    options,
  );

  if (!response.ok) {
    const message = await parseErrorMessage(response);
    const notConfigured =
      response.status === 503 && /not configured/i.test(message);
    throw new ApiError(message, response.status, notConfigured);
  }

  const json: unknown = await response.json();
  return SaveBriefResponseSchema.parse(json);
}

export async function getBrief(
  token: string,
  options?: RequestOptions,
): Promise<SavedBriefResponse> {
  const response = await fetchWithRetry(
    `${getApiBaseUrl()}/briefs/${encodeURIComponent(token)}`,
    {
      method: "GET",
      cache: "no-store",
    },
    options,
  );

  if (!response.ok) {
    const message = await parseErrorMessage(response);
    const notConfigured =
      response.status === 503 && /not configured/i.test(message);
    throw new ApiError(message, response.status, notConfigured);
  }

  const json: unknown = await response.json();
  return SavedBriefResponseSchema.parse(json);
}

export async function deleteBrief(
  token: string,
  options?: RequestOptions,
): Promise<void> {
  const response = await fetchWithRetry(
    `${getApiBaseUrl()}/briefs/${encodeURIComponent(token)}`,
    {
      method: "DELETE",
    },
    options,
  );

  if (response.status === 204) {
    return;
  }

  if (!response.ok) {
    const message = await parseErrorMessage(response);
    const notConfigured =
      response.status === 503 && /not configured/i.test(message);
    throw new ApiError(message, response.status, notConfigured);
  }
}
