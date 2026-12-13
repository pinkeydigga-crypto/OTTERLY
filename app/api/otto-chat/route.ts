import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { logErrorSecurely } from "@/lib/errorlogger";

export const maxDuration = 30;

const MAX_PER_MINUTE = 2;
const MAX_PER_DAY = 10;
const MAX_HISTORY = 4;
const MAX_OUTPUT_TOKENS = 380;

const GROQ_API_KEY = process.env.GROQ_API_KEY || "";
const GEMINI_CHAT_API_KEY = process.env.GEMINI_CHAT_API_KEY || "";
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || "";
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "";

const supabaseAdmin =
  SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY
    ? createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
        auth: { persistSession: false, autoRefreshToken: false },
      })
    : null;

const GEMINI_FALLBACK_MODELS = [
  "gemini-3.8-flash",
  "gemini-3.6-flash",
  "gemini-3.5-flash-lite",
] as const;

const OTTO_SYSTEM_PROMPT = `You are Otto, Otterleo's warm, encouraging drawing mentor.

RULES:
- Default to simple English; switch to Hinglish/Hindi if the user uses it.
- Understand typos ("drawng", "sktech", "shding", "porpotion") and beginner self-doubt warmly.
- Keep replies short to medium and crisp—finish every sentence cleanly without fluff.
- Be friendly and kind. Use 0 emojis most of the time; max 1-2 fitting emojis (❤️, 💙, 🎨, ✏️, 👍) only when natural. Never use ✨.
- Write mostly in short paragraphs; avoid headings, bullets, and markdown tables unless needed.
- Focus on drawing, sketching, art habits, friendly chat, and active Otterleo features. Politely decline unrelated topics (coding, math, politics, movies, homework, trivia) and bring focus back to drawing.

APP FACTS:
- Dashboard (/dashboard): Total XP, Current Streak (days), and Your Rank.
- Practice Canvas (/practice): Drawing canvas with Reset and Download controls. Name: Practice Canvas.
- Challenges (/challenges): Step-by-step drawing challenges to earn XP.
- Leaderboard (/leaderboard): Check XP and rank.

LINK RULES:
- Share only relevant links.
- For practice: link <a href="/practice" class="text-[#2563EB] font-bold underline">Practice</a> (and <a href="/challenges" class="text-[#2563EB] font-bold underline">Challenges</a> or <a href="/leaderboard" class="text-[#2563EB] font-bold underline">Leaderboard</a> if relevant). Never mention paid plans.
- If asked for Practice's name ("practice ka name", "name of practice", "practice name"): use <a href="/practice" class="text-[#2563EB] font-black underline">Practice Canvas</a>.`;

const INSTANT_CACHE: Record<string, string> = {
  hi: "Hey there! Ready to sketch something fun today? What would you like to draw?",
  hello: "Hello! I'm Otto, your drawing buddy. What are we sketching today?",
  "practice ka name":
    'It is called <a href="/practice" class="text-[#2563EB] font-black underline">Practice Canvas</a>. You can draw freely, reset, and download your work there.',
  "name of practice":
    'It is called <a href="/practice" class="text-[#2563EB] font-black underline">Practice Canvas</a>. You can draw freely, reset, and download your work there.',
  "practice name":
    'It is called <a href="/practice" class="text-[#2563EB] font-black underline">Practice Canvas</a>. You can draw freely, reset, and download your work there.',
};

const ABUSE_PATTERNS = [
  /\b(fuck|fucker|fucking|shit|bitch|asshole|bastard|dick|cunt|slut|whore)\b/i,
  /\b(chutiya|bhosdike|bhosdi|gaand|gandu|randi|lauda|lund|chut|madarchod|behenchod|bc|mc)\b/i,
  /teri\s*ma(a)?\s*ki/i,
];

function isAbusive(text: string): boolean {
  return ABUSE_PATTERNS.some((rx) => rx.test(text));
}

function getTodayLocalDate(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

async function ottoErrorReply(
  stepCode: string,
  status = 500,
  err?: unknown,
  userId?: string | null,
  meta?: Record<string, unknown>
) {
  let trackedCode = stepCode;
  if (err !== undefined) {
    const loggedCode = await logErrorSecurely({
      pageFeature: "api/otto-chat",
      error: err,
      userId: userId || null,
      requestInfo: { stepCode, ...meta },
    });
    trackedCode = `${stepCode} (${loggedCode})`;
  }

  return NextResponse.json(
    {
      reply: `Otto failed to give response, try again later [${trackedCode}]`,
      errorCode: trackedCode,
    },
    { status }
  );
}

async function askGroq(messages: Array<{ role: string; content: string }>): Promise<string | null> {
  if (!GROQ_API_KEY) return null;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 9000);

    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: "openai/gpt-oss-120b",
        messages: [{ role: "system", content: OTTO_SYSTEM_PROMPT }, ...messages],
        temperature: 0.65,
        max_tokens: MAX_OUTPUT_TOKENS,
      }),
    }).finally(() => clearTimeout(timeoutId));

    if (!res.ok) return null;
    const data = await res.json();
    return data?.choices?.[0]?.message?.content?.trim() || null;
  } catch {
    return null;
  }
}

async function askGemini(messages: Array<{ role: string; content: string }>): Promise<string | null> {
  if (!GEMINI_CHAT_API_KEY) return null;

  for (const model of GEMINI_FALLBACK_MODELS) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000);

      const res = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
        {
          method: "POST",
          signal: controller.signal,
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${GEMINI_CHAT_API_KEY}`,
          },
          body: JSON.stringify({
            model,
            messages: [{ role: "system", content: OTTO_SYSTEM_PROMPT }, ...messages],
            temperature: 0.65,
            max_tokens: MAX_OUTPUT_TOKENS,
          }),
        }
      ).finally(() => clearTimeout(timeoutId));

      if (!res.ok) continue;
      const data = await res.json();
      const content = data?.choices?.[0]?.message?.content?.trim();
      if (content) return content;
    } catch {
      continue;
    }
  }

  return null;
}

export async function POST(req: NextRequest) {
  let userId: string | null = null;

  try {
    const body = await req.json().catch(() => null);
    if (!body) {
      return ottoErrorReply("CHAT_BAD_JSON", 400);
    }

    const rawMessages = Array.isArray(body?.messages) ? body.messages : [];
    const lastUserMsg = [...rawMessages]
      .reverse()
      .find((m: { role?: string; content?: string }) => m?.role === "user")?.content;

    const userText = String(lastUserMsg || "").trim().slice(0, 350);
    if (!userText) {
      return NextResponse.json({
        reply: "Hey there! Ask me anything about drawing or sketching.",
      });
    }

    if (isAbusive(userText)) {
      return NextResponse.json({
        reply: "Hey, let's keep it sweet and friendly. What would you like to sketch?",
      });
    }

    if (!supabaseAdmin) {
      return await ottoErrorReply(
        "CHAT_NO_SUPABASE_ENV",
        503,
        new Error("Missing Supabase URL or Service Role Key")
      );
    }

    const authHeader = req.headers.get("authorization") || req.headers.get("Authorization");
    const token = authHeader?.toLowerCase().startsWith("bearer ") ? authHeader.slice(7).trim() : "";

    if (!token) {
      return NextResponse.json(
        { reply: "Please log in again to chat with Otto.", errorCode: "CHAT_NO_TOKEN" },
        { status: 401 }
      );
    }

    const { data: authData, error: authErr } = await supabaseAdmin.auth.getUser(token);
    if (authErr || !authData?.user?.id) {
      return NextResponse.json(
        { reply: "Please log in again to chat with Otto.", errorCode: "CHAT_INVALID_SESSION" },
        { status: 401 }
      );
    }

    userId = authData.user.id;
    const rateKey = `user:${userId}`;

    const normalizedQuery = userText.toLowerCase().replace(/[?.!]+$/g, "").trim();
    if (INSTANT_CACHE[normalizedQuery]) {
      return NextResponse.json({ reply: INSTANT_CACHE[normalizedQuery] });
    }

    const { data: quotaRes, error: rpcErr } = await supabaseAdmin.rpc("reserve_otto_quota", {
      p_rate_key: rateKey,
      p_day_date: getTodayLocalDate(),
      p_minute_bucket: Math.floor(Date.now() / 60000),
      p_max_day: MAX_PER_DAY,
      p_max_minute: MAX_PER_MINUTE,
    });

    if (rpcErr || !quotaRes) {
      return await ottoErrorReply(
        "CHAT_QUOTA_RPC_FAIL",
        503,
        rpcErr || new Error("Null RPC response"),
        userId
      );
    }

    if (!quotaRes.allowed) {
      const msg =
        quotaRes.reason === "day"
          ? "You've used all 10 chats for today! Take a break and come back tomorrow."
          : "Give it just a minute and try again.";
      return NextResponse.json(
        {
          reply: msg,
          limitReached: true,
          errorCode: quotaRes.reason === "day" ? "CHAT_DAY_LIMIT" : "CHAT_MINUTE_LIMIT",
        },
        { status: 429 }
      );
    }

    const cleanHistory = rawMessages.slice(-MAX_HISTORY).map((m: { role?: string; content?: string }) => ({
      role: m.role === "assistant" ? "assistant" : "user",
      content: String(m.content || "").slice(0, 350),
    }));

    const reply = (await askGroq(cleanHistory)) || (await askGemini(cleanHistory));

    if (!reply) {
      if (quotaRes.is_new) {
        await supabaseAdmin.from("otto_chat_usage").delete().eq("rate_key", rateKey);
      } else {
        await supabaseAdmin
          .from("otto_chat_usage")
          .update({
            day_date: quotaRes.prev_day_date,
            day_count: quotaRes.prev_day_count,
            minute_bucket: quotaRes.prev_minute_bucket,
            minute_count: quotaRes.prev_minute_count,
            updated_at: new Date().toISOString(),
          })
          .eq("rate_key", rateKey);
      }

      return await ottoErrorReply(
        "CHAT_ALL_MODELS_FAILED",
        502,
        new Error("Both Groq and Gemini fallback models failed"),
        userId
      );
    }

    return NextResponse.json({ reply });
  } catch (err) {
    return await ottoErrorReply("CHAT_UNHANDLED", 500, err, userId);
  }
}