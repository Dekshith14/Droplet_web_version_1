// @ts-nocheck
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { start_date, end_date, categories } = await req.json();
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    let query = supabase.from("entries").select("*").eq("user_id", user.id).gte("entry_date", start_date).lte("entry_date", end_date).order("entry_date", { ascending: true });
    if (categories && categories.length > 0) query = query.in("category", categories);

    const { data: entries, error } = await query;
    if (error) throw error;
    if (!entries || entries.length === 0) {
      return new Response(JSON.stringify({ error: "No entries found in the selected range." }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // Group by category
    const grouped: Record<string, any[]> = {};
    for (const e of entries) {
      if (!grouped[e.category]) grouped[e.category] = [];
      grouped[e.category].push(e);
    }

    let userPrompt = `Date range: ${start_date} to ${end_date}\nTotal entries: ${entries.length}\n\n`;
    for (const [cat, items] of Object.entries(grouped)) {
      userPrompt += `\n## ${cat.toUpperCase()} (${items.length} entries)\n`;
      for (const item of items) userPrompt += `- [${item.entry_date}] ${item.content}\n`;
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    const aiRes = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: "You are a professional career coach helping someone write their performance review self-assessment. Based on the daily work log entries below, write a compelling, impact-focused 3-5 paragraph narrative in first person, suitable for a corporate performance review. Highlight patterns, leadership moments, delivery wins, and growth. Be specific, confident, and professional. Start with a strong opening statement." },
          { role: "user", content: userPrompt },
        ],
      }),
    });

    if (!aiRes.ok) {
      if (aiRes.status === 429) return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }), { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      if (aiRes.status === 402) return new Response(JSON.stringify({ error: "AI credits exhausted. Please add funds to your Lovable workspace." }), { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      const t = await aiRes.text();
      console.error("AI error:", aiRes.status, t);
      return new Response(JSON.stringify({ error: "AI service error" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const aiData = await aiRes.json();
    const generated = aiData.choices?.[0]?.message?.content || "";

    const { data: review, error: insertErr } = await supabase.from("reviews").insert({
      user_id: user.id,
      generated_text: generated,
      date_range_start: start_date,
      date_range_end: end_date,
      categories_filter: categories || [],
    }).select().single();
    if (insertErr) throw insertErr;

    return new Response(JSON.stringify({ review }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (e: any) {
    console.error(e);
    return new Response(JSON.stringify({ error: e.message || "Unknown error" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
