import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export interface BriefRecord {
  id: string;
  share_token: string;
  title: string | null;
  original_text: string;
  created_at: string;
}

export interface BriefVersionRecord {
  id: string;
  brief_id: string;
  version_no: number;
  brief_text: string;
  checklist_text: string;
  readiness_state: string | null;
  created_at: string;
}

export interface FindingRecord {
  id: string;
  version_id: string;
  label: "confirmed" | "unclear" | "missing";
  topic: string;
  quote: string | null;
  start_pos: number | null;
  end_pos: number | null;
  source: string;
  reason: string;
}

export interface QuestionRecord {
  id: string;
  version_id: string;
  text: string;
  priority: number;
  options: string[];
  status: string;
  answer_text: string | null;
}

export interface BriefRepository {
  createBrief(input: {
    shareToken: string;
    title: string | null;
    originalText: string;
    briefText: string;
    checklistText: string;
    findings: Array<{
      label: "confirmed" | "unclear" | "missing";
      topic: string;
      quote: string | null;
      startPos: number | null;
      endPos: number | null;
      reason: string;
    }>;
    questions: Array<{
      text: string;
      priority: number;
      options: string[];
      status: string;
    }>;
  }): Promise<{ shareToken: string }>;

  getBriefByToken(token: string): Promise<{
    brief: BriefRecord;
    version: BriefVersionRecord;
    findings: FindingRecord[];
    questions: QuestionRecord[];
  } | null>;

  deleteBriefByToken(token: string): Promise<boolean>;
}

/**
 * Checks whether Supabase credentials are present in the environment.
 * Never throws at import time.
 */
export function isSupabaseConfigured(): boolean {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return Boolean(url && url.trim().length > 0 && key && key.trim().length > 0);
}

let cachedClient: SupabaseClient | null = null;

function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;

  if (!cachedClient) {
    cachedClient = createClient(
      process.env.SUPABASE_URL!.trim(),
      process.env.SUPABASE_SERVICE_ROLE_KEY!.trim(),
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      },
    );
  }
  return cachedClient;
}

export function createSupabaseRepository(): BriefRepository | null {
  const client = getSupabaseClient();
  if (!client) return null;

  return {
    async createBrief(input) {
      const { data: brief, error: briefError } = await client
        .from("briefs")
        .insert({
          share_token: input.shareToken,
          title: input.title,
          original_text: input.originalText,
        })
        .select("id, share_token")
        .single();

      if (briefError || !brief) {
        throw new Error("Failed to save brief.");
      }

      const { data: version, error: versionError } = await client
        .from("brief_versions")
        .insert({
          brief_id: brief.id,
          version_no: 1,
          brief_text: input.briefText,
          checklist_text: input.checklistText,
          readiness_state: null,
        })
        .select("id")
        .single();

      if (versionError || !version) {
        await client.from("briefs").delete().eq("id", brief.id);
        throw new Error("Failed to save brief version.");
      }

      if (input.findings.length > 0) {
        const { error: findingsError } = await client.from("findings").insert(
          input.findings.map((f) => ({
            version_id: version.id,
            label: f.label,
            topic: f.topic,
            quote: f.quote,
            start_pos: f.startPos,
            end_pos: f.endPos,
            source: "rule",
            reason: f.reason,
          })),
        );

        if (findingsError) {
          await client.from("briefs").delete().eq("id", brief.id);
          throw new Error("Failed to save findings.");
        }
      }

      if (input.questions.length > 0) {
        const { error: questionsError } = await client.from("questions").insert(
          input.questions.map((q) => ({
            version_id: version.id,
            text: q.text,
            priority: q.priority,
            options: q.options,
            status: q.status,
            answer_text: null,
          })),
        );

        if (questionsError) {
          await client.from("briefs").delete().eq("id", brief.id);
          throw new Error("Failed to save questions.");
        }
      }

      return { shareToken: brief.share_token as string };
    },

    async getBriefByToken(token) {
      const { data: brief, error: briefError } = await client
        .from("briefs")
        .select("id, share_token, title, original_text, created_at")
        .eq("share_token", token)
        .maybeSingle();

      if (briefError) {
        throw new Error("Failed to load brief.");
      }
      if (!brief) return null;

      const { data: version, error: versionError } = await client
        .from("brief_versions")
        .select(
          "id, brief_id, version_no, brief_text, checklist_text, readiness_state, created_at",
        )
        .eq("brief_id", brief.id)
        .order("version_no", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (versionError) {
        throw new Error("Failed to load brief version.");
      }
      if (!version) return null;

      const [findingsRes, questionsRes] = await Promise.all([
        client
          .from("findings")
          .select(
            "id, version_id, label, topic, quote, start_pos, end_pos, source, reason",
          )
          .eq("version_id", version.id),
        client
          .from("questions")
          .select(
            "id, version_id, text, priority, options, status, answer_text",
          )
          .eq("version_id", version.id)
          .order("priority", { ascending: true }),
      ]);

      if (findingsRes.error || questionsRes.error) {
        throw new Error("Failed to load brief details.");
      }

      return {
        brief: brief as BriefRecord,
        version: version as BriefVersionRecord,
        findings: (findingsRes.data ?? []) as FindingRecord[],
        questions: (questionsRes.data ?? []) as QuestionRecord[],
      };
    },

    async deleteBriefByToken(token) {
      const { data, error } = await client
        .from("briefs")
        .delete()
        .eq("share_token", token)
        .select("id");

      if (error) {
        throw new Error("Failed to delete brief.");
      }

      return Array.isArray(data) && data.length > 0;
    },
  };
}
