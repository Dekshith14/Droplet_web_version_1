// @ts-nocheck
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const BEHAVIOURS = ["Ownership", "Collaboration", "Communication", "Customer Focus", "Continuous Improvement"];

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { start_date, end_date, categories } = await req.json();
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) return json({ error: "Unauthorized" }, 401);

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return json({ error: "Unauthorized" }, 401);

    let query = supabase.from("entries").select("*").eq("user_id", user.id)
      .gte("entry_date", start_date).lte("entry_date", end_date)
      .order("entry_date", { ascending: true });
    if (categories && categories.length > 0) query = query.in("category", categories);

    const { data: entries, error } = await query;
    if (error) throw error;
    if (!entries || entries.length === 0) {
      return json({ error: "No entries found in the selected range." }, 400);
    }

    const handle = user.email?.split("@")[0] ?? "the user";

    const entryLines = entries.map((e: any) => `[${e.entry_date}] (${e.category}) ${e.content}`).join("\n");

    const userPrompt = `User handle: ${handle}
Date range: ${start_date} to ${end_date}
Total entries: ${entries.length}

ENTRIES:
${entryLines}

Analyse these entries against these behaviours: ${BEHAVIOURS.join(", ")}.

Respond with ONLY valid JSON matching this exact shape (no markdown, no prose outside JSON):
{
  "narrative": "3-4 paragraph performance narrative in third person referring to the user as '${handle}'. Highlight strengths shown in entries and growth opportunities.",
  "scores": { "Ownership": 0-5, "Collaboration": 0-5, "Communication": 0-5, "Customer Focus": 0-5, "Continuous Improvement": 0-5 },
  "evidence": [
    { "behaviour": "<one of the 5>", "examples": [ { "content": "<paraphrased entry, 1 sentence>", "entry_date": "YYYY-MM-DD" } ] }
  ],
  "opportunities": [
    { "behaviour": "<one of the 5>", "reason": "<one sentence why this is a growth area>", "actions": ["<3 concrete actions>"] }
  ],
  "questions": [
    { "behaviour": "<one of the 5>", "items": ["<2 reflective questions to ask a colleague>"] }
  ],
  "date_range": { "start": "${start_date}", "end": "${end_date}" },
  "total_entries": ${entries.length}
}

Rules:
- Score 0 means no evidence; 5 means strong, repeated evidence.
- Only include behaviours in "evidence" that scored >= 1.
- Include behaviours scoring 0 in "opportunities" with relevant suggestions.
- Always include a "questions" entry for every behaviour.`;

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    const aiRes = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: "You are a professional career coach analysing daily work logs. Always respond with valid JSON only — no markdown fences, no commentary. Be specific, evidence-driven, and constructive." },
          { role: "user", content: userPrompt },
        ],
        response_format: { type: "json_object" },
      }),
    });

    if (!aiRes.ok) {
      if (aiRes.status === 429) return json({ error: "Rate limit exceeded. Please try again in a moment." }, 429);
      if (aiRes.status === 402) return json({ error: "AI credits exhausted. Please add funds to your Lovable workspace." }, 402);
      const t = await aiRes.text();
      console.error("AI error:", aiRes.status, t);
      return json({ error: "AI service error" }, 500);
    }

    const aiData = await aiRes.json();
    let raw = aiData.choices?.[0]?.message?.content || "{}";
    // Strip code fences if present
    raw = raw.replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/```\s*$/i, "").trim();

    // Validate JSON parses
    try { JSON.parse(raw); } catch (e) {
      console.error("Invalid JSON from AI:", raw.slice(0, 500));
      return json({ error: "AI returned invalid response. Please try again." }, 500);
    }

    const { data: review, error: insertErr } = await supabase.from("reviews").insert({
      user_id: user.id,
      generated_text: raw,
      date_range_start: start_date,
      date_range_end: end_date,
      categories_filter: categories || [],
    }).select().single();
    if (insertErr) throw insertErr;

    return json({ review });
  } catch (e: any) {
    console.error(e);
    return json({ error: e.message || "Unknown error" }, 500);
  }
});

function json(body: any, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
