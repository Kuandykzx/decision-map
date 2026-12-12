// Supabase Edge Function "chat": серверный прокси к Anthropic API.
// Ключ API лежит в секрете ANTHROPIC_API_KEY и никогда не попадает в браузер.
// Принимает только запросы от вошедших пользователей этого проекта.
import { createClient } from "jsr:@supabase/supabase-js@2";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "POST only" }, 405);

  // проверяем, что запрос от вошедшего пользователя
  const auth = req.headers.get("Authorization") ?? "";
  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    (Deno.env.get("SUPABASE_ANON_KEY") ?? Deno.env.get("SUPABASE_PUBLISHABLE_KEY"))!,
    { global: { headers: { Authorization: auth } } },
  );
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return json({ error: "unauthorized" }, 401);

  const apiKey = Deno.env.get("ANTHROPIC_API_KEY");
  if (!apiKey) return json({ error: "ANTHROPIC_API_KEY не задан в секретах функции" }, 500);

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return json({ error: "bad json" }, 400); }

  const allowed = ["claude-sonnet-5-5", "claude-haiku-5-5", "claude-opus-5-5"];
  const model = allowed.includes(String(body.model)) ? String(body.model) : "claude-sonnet-5-5";
  const payload: Record<string, unknown> = {
    model,
    max_tokens: Math.min(Number(body.max_tokens) || 2500, 4000),
    messages: body.messages,
    stream: !!body.stream,
  };
  if (body.system) payload.system = body.system;

  const upstream = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify(payload),
  });

  return new Response(upstream.body, {
    status: upstream.status,
    headers: { ...CORS, "content-type": upstream.headers.get("content-type") ?? "application/json" },
  });
});

function json(obj: unknown, status = 200) {
  return new Response(JSON.stringify(obj), { status, headers: { ...CORS, "content-type": "application/json" } });
}
