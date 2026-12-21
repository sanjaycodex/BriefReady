import { describe, expect, it, vi } from "vitest";
import { fetchWithRetry } from "../api";

describe("fetchWithRetry", () => {
  it("retries transient 500 responses and succeeds on a later attempt", async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response("err", { status: 500 }))
      .mockResolvedValueOnce(new Response("err", { status: 502 }))
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ status: "ok" }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      );

    const response = await fetchWithRetry(
      "http://example.test/health",
      { method: "GET" },
      {
        fetchImpl: fetchMock,
        maxRetries: 3,
        retryBaseDelayMs: 1,
        timeoutMs: 1000,
      },
    );

    expect(response.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it("does not retry 503 responses (saving not configured)", async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ error: "Saving is not configured" }), {
          status: 503,
        }),
      );

    const response = await fetchWithRetry(
      "http://example.test/briefs",
      { method: "POST" },
      {
        fetchImpl: fetchMock,
        maxRetries: 3,
        retryBaseDelayMs: 1,
      },
    );

    expect(response.status).toBe(503);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("throws after exhausting retries on network errors", async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockRejectedValue(new Error("Network down"));

    await expect(
      fetchWithRetry(
        "http://example.test/analyze",
        { method: "POST" },
        {
          fetchImpl: fetchMock,
          maxRetries: 2,
          retryBaseDelayMs: 1,
        },
      ),
    ).rejects.toThrow("Network down");

    expect(fetchMock).toHaveBeenCalledTimes(3);
  });
});
