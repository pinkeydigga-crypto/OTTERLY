import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { getLessonById } from "@/data/lessons";
import { getPresetForScore } from "@/lib/lesson-score-messages";

export const maxDuration = 60;

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || "";
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "";

const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp", "image/jpg"];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5MB
const MAX_BASE64_CHARS = Math.ceil((MAX_IMAGE_BYTES * 4) / 3) + 200;
const MAX_SCANS_PER_DAY = 2;

const NORMAL_BUDGET_MS = 18000;
const HIGH_TRAFFIC_BUDGET_MS = 40000;
const PER_CALL_TIMEOUT_MS = 8000;
const MAX_OUTPUT_TOKENS = 90;

const SAFE_SCAN_ERROR_MESSAGE = "Try scanning again later.";

function parseKeys(...values: (string | undefined)[]): string[] {
  const list: string[] = [];
  for (const val of values) {
    if (!val) continue;
    for (const part of val.split(",")) {
      const clean = part.trim();
      if (clean && !list.includes(clean)) {
        list.push(clean);
      }
    }
  }
  return list;
}

const GEMINI_KEYS = parseKeys(process.env.GEMINI_KEYS, process.env.GEMINI_API_KEY);
const GROQ_KEYS = parseKeys(process.env.GROQ_KEYS, process.env.GROQ_API_KEY);

const MODELS_TO_TRY = [
  "gemini-3.8-flash",
  "gemini-3.6-flash",
  "gemini-3.5-flash-lite",
  "gemini-1.5-flash",
];

const GROQ_VISION_MODELS = [
  "meta-llama/llama-4-scout-17b-16e-instruct",
  "llama-3.2-11b-vision-preview",
];

const supabaseAdmin =
  SUPABASE_URL && SUPABASE_SERVICE_KEY
    ? createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
        auth: { persistSession: false, autoRefreshToken: false },
      })
    : null;

const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

function isRateLimited(key: string): boolean {
  const now = Date.now();
  const windowMs = 60 * 1000;
  const maxRequests = 15;

  if (rateLimitMap.size > 2000) {
    for (const [k, v] of rateLimitMap.entries()) {
      if (now > v.resetTime) {
        rateLimitMap.delete(k);
      }
    }
  }

  const record = rateLimitMap.get(key);
  if (!record || now > record.resetTime) {
    rateLimitMap.set(key, { count: 1, resetTime: now + windowMs });
    return false;
  }

  if (record.count >= maxRequests) {
    return true;
  }

  record.count += 1;
  return false;
}

function getTodayLocalDate(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function detectImageMime(buffer: Buffer): "image/jpeg" | "image/png" | "image/webp" | null {
  if (buffer.length < 12) return null;

  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "image/jpeg";
  }

  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return "image/png";
  }

  const riff = buffer.subarray(0, 4).toString("ascii");
  const webp = buffer.subarray(8, 12).toString("ascii");
  if (riff === "RIFF" && webp === "WEBP") {
    return "image/webp";
  }

  return null;
}

function extractJsonObject(rawText: string): Record<string, unknown> | null {
  const cleanJsonText = rawText.replace(/```json\n?|\n?```/g, "").trim();
  try {
    const parsed = JSON.parse(cleanJsonText);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
  } catch {
    const start = cleanJsonText.indexOf("{");
    const end = cleanJsonText.lastIndexOf("}");
    if (start !== -1 && end !== -1 && end > start) {
      try {
        const sliced = JSON.parse(cleanJsonText.slice(start, end + 1));
        if (sliced && typeof sliced === "object" && !Array.isArray(sliced)) {
          return sliced as Record<string, unknown>;
        }
      } catch {
        return null;
      }
    }
  }
  return null;
}

function parseScanEvaluation(
  raw: Record<string, unknown> | null
): { valid: boolean; score: number } | null {
  if (!raw || typeof raw !== "object") return null;

  const validFlag =
    raw.valid === true ||
    raw.valid === "true" ||
    raw.isDrawing === true ||
    raw.isDrawing === "true";

  const numScore = Math.round(Number(raw.score));

  if (!validFlag || !Number.isFinite(numScore) || numScore < 1) {
    return { valid: false, score: 0 };
  }

  return {
    valid: true,
    score: Math.max(1, Math.min(10, numScore)),
  };
}

const isValidUUID = (id: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

function buildLowTokenPrompt(taskHint: string): string {
  return `Task: "${taskHint}".
Reply ONLY JSON: {"valid":boolean,"score":number}
- valid=false if blank, non-drawing/random photo, or extremely bad/effortless scribble.
- valid=true only for a genuine drawing attempt; score is integer 1-10 (1=rough, 10=clean).`;
}

interface ProviderAttemptResult {
  parsed: Record<string, unknown> | null;
  busyOrCongested: boolean;
}

function sleepMs(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, Math.max(0, ms)));
}

async function tryGemini(
  apiKey: string,
  modelName: string,
  promptText: string,
  detectedMime: string,
  base64Data: string,
  remainingMs: number
): Promise<ProviderAttemptResult> {
  const controller = new AbortController();
  const timeoutMs = Math.max(2500, Math.min(PER_CALL_TIMEOUT_MS, remainingMs));
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const apiResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent`,
      {
        method: "POST",
        signal: controller.signal,
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: promptText },
                { inlineData: { mimeType: detectedMime, data: base64Data } },
              ],
            },
          ],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.1,
            maxOutputTokens: MAX_OUTPUT_TOKENS,
          },
        }),
      }
    );

    if (!apiResponse.ok) {
      const busyOrCongested =
        apiResponse.status === 429 ||
        apiResponse.status === 500 ||
        apiResponse.status === 502 ||
        apiResponse.status === 503 ||
        apiResponse.status === 504;
      return { parsed: null, busyOrCongested };
    }

    const data = await apiResponse.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (typeof rawText !== "string" || !rawText.trim()) {
      return { parsed: null, busyOrCongested: false };
    }
    return { parsed: extractJsonObject(rawText), busyOrCongested: false };
  } catch {
    // Abort/timeout or transient gateway issue -> treat as congested so high-traffic 40s window can retry
    return { parsed: null, busyOrCongested: true };
  } finally {
    clearTimeout(timer);
  }
}

async function tryGroq(
  apiKey: string,
  modelName: string,
  promptText: string,
  dataUrl: string,
  remainingMs: number
): Promise<ProviderAttemptResult> {
  const controller = new AbortController();
  const timeoutMs = Math.max(2500, Math.min(PER_CALL_TIMEOUT_MS, remainingMs));
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: modelName,
        temperature: 0.1,
        max_tokens: MAX_OUTPUT_TOKENS,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "user",
            content: [
              { type: "text", text: promptText },
              { type: "image_url", image_url: { url: dataUrl } },
            ],
          },
        ],
      }),
    });

    if (!res.ok) {
      const busyOrCongested =
        res.status === 429 ||
        res.status === 500 ||
        res.status === 502 ||
        res.status === 503 ||
        res.status === 504;
      return { parsed: null, busyOrCongested };
    }

    const data = await res.json();
    const rawText = data?.choices?.[0]?.message?.content;
    if (typeof rawText !== "string" || !rawText.trim()) {
      return { parsed: null, busyOrCongested: false };
    }
    return { parsed: extractJsonObject(rawText), busyOrCongested: false };
  } catch {
    return { parsed: null, busyOrCongested: true };
  } finally {
    clearTimeout(timer);
  }
}

export async function POST(req: Request) {
  const startTime = Date.now();

  try {
    const forwardedFor = req.headers.get("x-forwarded-for");
    const realIp = req.headers.get("x-real-ip");
    const ip = forwardedFor ? forwardedFor.split(",")[0].trim() : realIp || "127.0.0.1";

    if (isRateLimited(`ip:${ip}`)) {
      return NextResponse.json(
        { valid: false, message: SAFE_SCAN_ERROR_MESSAGE, errorCode: "#100" },
        { status: 429 }
      );
    }

    if (!supabaseAdmin) {
      return NextResponse.json(
        { valid: false, message: SAFE_SCAN_ERROR_MESSAGE, errorCode: "#102" },
        { status: 500 }
      );
    }

    const authHeader = req.headers.get("authorization") || req.headers.get("Authorization");
    const token = authHeader?.toLowerCase().startsWith("bearer ")
      ? authHeader.slice(7).trim()
      : "";

    if (!token) {
      return NextResponse.json(
        { valid: false, message: "Please login to scan.", errorCode: "#109" },
        { status: 401 }
      );
    }

    const { data: authUserData, error: authError } = await supabaseAdmin.auth.getUser(token);
    const verifiedUserId = authError ? null : authUserData?.user?.id || null;

    if (!verifiedUserId || !isValidUUID(verifiedUserId)) {
      return NextResponse.json(
        { valid: false, message: "Please login to scan.", errorCode: "#109" },
        { status: 401 }
      );
    }

    if (isRateLimited(`user:${verifiedUserId}`)) {
      return NextResponse.json(
        { valid: false, message: SAFE_SCAN_ERROR_MESSAGE, errorCode: "#100" },
        { status: 429 }
      );
    }

    if (GEMINI_KEYS.length === 0 && GROQ_KEYS.length === 0) {
      return NextResponse.json(
        { valid: false, message: SAFE_SCAN_ERROR_MESSAGE, errorCode: "#102" },
        { status: 500 }
      );
    }

    const body = await req.json().catch(() => null);

    // Optional fallback path if client triggers rare manual completion after 40s+ timeout
    if (body?.completeAfterTimeout === true) {
      const lessonId = typeof body?.lessonId === "string" ? body.lessonId.trim() : "";
      const lesson = lessonId ? getLessonById(lessonId) : undefined;
      if (!lesson) {
        return NextResponse.json(
          { valid: false, message: SAFE_SCAN_ERROR_MESSAGE, errorCode: "#107" },
          { status: 400 }
        );
      }

      const elapsed = Date.now() - startTime;
      if (elapsed > 120000) {
        return NextResponse.json(
          { valid: false, message: SAFE_SCAN_ERROR_MESSAGE, errorCode: "#108" },
          { status: 408 }
        );
      }

      const preset = getPresetForScore(6, lesson.level);
      const { data: completeRes, error: completeErr } = await supabaseAdmin.rpc(
        "complete_learning_lesson",
        {
          p_user_id: verifiedUserId,
          p_lesson_id: lesson.id,
          p_level: lesson.level,
          p_score: preset.score,
          p_feedback_title: preset.title,
          p_feedback_message: preset.message,
          p_xp_reward: lesson.xpReward,
        }
      );

      if (completeErr) {
        return NextResponse.json(
          { valid: false, message: SAFE_SCAN_ERROR_MESSAGE, errorCode: "#102" },
          { status: 500 }
        );
      }

      return NextResponse.json(
        {
          valid: true,
          completedViaTimeoutFallback: true,
          score: preset.score,
          feedbackTitle: preset.title,
          feedbackMessage: preset.message,
          xpAdded: completeRes?.xp_added ?? 0,
          totalXp: completeRes?.total_xp ?? null,
        },
        { status: 200 }
      );
    }

    const lessonId = typeof body?.lessonId === "string" ? body.lessonId.trim() : "";
    const lesson = lessonId ? getLessonById(lessonId) : undefined;

    if (!lesson) {
      return NextResponse.json(
        { valid: false, message: "Invalid lesson selected.", errorCode: "#107" },
        { status: 400 }
      );
    }

    const { data: existingProgress } = await supabaseAdmin
      .from("learning_path_progress")
      .select("score, feedback_title, feedback_message")
      .eq("user_id", verifiedUserId)
      .eq("lesson_id", lesson.id)
      .maybeSingle();

    if (existingProgress) {
      return NextResponse.json(
        {
          alreadyCompleted: true,
          valid: true,
          score: existingProgress.score,
          feedbackTitle: existingProgress.feedback_title,
          feedbackMessage: existingProgress.feedback_message,
          xpAdded: 0,
        },
        { status: 200 }
      );
    }

    const rawImage = body?.image || body?.imageBase64;
    if (!rawImage || typeof rawImage !== "string") {
      return NextResponse.json(
        { valid: false, message: "Please upload a valid image.", errorCode: "#103" },
        { status: 400 }
      );
    }

    let declaredMime = "image/jpeg";
    let base64Data = rawImage;

    if (rawImage.includes(";base64,")) {
      const parts = rawImage.split(";base64,");
      declaredMime = parts[0].replace("data:", "").toLowerCase().trim();
      base64Data = parts[1] || "";
    }

    if (!ALLOWED_MIME_TYPES.includes(declaredMime)) {
      return NextResponse.json(
        {
          valid: false,
          message: "Format not supported. Please upload JPG, PNG, or WEBP.",
          errorCode: "#105",
        },
        { status: 400 }
      );
    }

    if (base64Data.length > MAX_BASE64_CHARS) {
      return NextResponse.json(
        {
          valid: false,
          message: "Image size too large. Maximum allowed limit is 5MB.",
          errorCode: "#104",
        },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(base64Data, "base64");
    if (buffer.length === 0 || buffer.length > MAX_IMAGE_BYTES) {
      return NextResponse.json(
        {
          valid: false,
          message: "Image size too large. Maximum allowed limit is 5MB.",
          errorCode: "#104",
        },
        { status: 400 }
      );
    }

    const detectedMime = detectImageMime(buffer);
    if (!detectedMime) {
      return NextResponse.json(
        { valid: false, message: "Corrupted or invalid image file.", errorCode: "#105" },
        { status: 400 }
      );
    }

    const { data: quotaRes, error: quotaErr } = await supabaseAdmin.rpc(
      "reserve_learning_scan_quota",
      {
        p_user_id: verifiedUserId,
        p_day_date: getTodayLocalDate(),
        p_max_scans: MAX_SCANS_PER_DAY,
      }
    );

    if (quotaErr || !quotaRes) {
      return NextResponse.json(
        { valid: false, message: SAFE_SCAN_ERROR_MESSAGE, errorCode: "#102" },
        { status: 503 }
      );
    }

    if (!quotaRes.allowed) {
      return NextResponse.json(
        {
          valid: false,
          limitReached: true,
          message:
            "Daily scan limit reached (2/2 lessons today). Come back tomorrow to scan more drawings!",
          errorCode: "#110",
        },
        { status: 429 }
      );
    }

    const promptText = buildLowTokenPrompt(lesson.practiceStep.scanPromptHint);
    const dataUrl = `data:${detectedMime};base64,${base64Data}`;

    let deadline = startTime + NORMAL_BUDGET_MS;
    let sawHighTraffic = false;
    let rawParsed: Record<string, unknown> | null = null;

    if (GEMINI_KEYS.length > 0) {
      geminiLoop: for (const gemKey of GEMINI_KEYS) {
        for (const modelName of MODELS_TO_TRY) {
          if (Date.now() >= deadline) break geminiLoop;
          const rem = deadline - Date.now();
          if (rem <= 1500) break geminiLoop;

          const { parsed, busyOrCongested } = await tryGemini(
            gemKey,
            modelName,
            promptText,
            detectedMime,
            base64Data,
            rem
          );

          if (parsed) {
            rawParsed = parsed;
            break geminiLoop;
          }

          if (busyOrCongested) {
            sawHighTraffic = true;
            // Extend window up to 40s ONLY when traffic/key is busy
            deadline = Math.max(deadline, startTime + HIGH_TRAFFIC_BUDGET_MS);
            if (deadline - Date.now() > 2500) {
              await sleepMs(600);
            }
          }
        }
      }
    }

    if (!rawParsed && GROQ_KEYS.length > 0) {
      groqLoop: for (const gKey of GROQ_KEYS) {
        for (const gModel of GROQ_VISION_MODELS) {
          if (Date.now() >= deadline) break groqLoop;
          const rem = deadline - Date.now();
          if (rem <= 1500) break groqLoop;

          const { parsed, busyOrCongested } = await tryGroq(
            gKey,
            gModel,
            promptText,
            dataUrl,
            rem
          );

          if (parsed) {
            rawParsed = parsed;
            break groqLoop;
          }

          if (busyOrCongested) {
            sawHighTraffic = true;
            deadline = Math.max(deadline, startTime + HIGH_TRAFFIC_BUDGET_MS);
            if (deadline - Date.now() > 2500) {
              await sleepMs(500);
            }
          }
        }
      }
    }

    const evaluation = parseScanEvaluation(rawParsed);
    const elapsedTotalMs = Date.now() - startTime;
    const exceededHighTraffic40s = sawHighTraffic && elapsedTotalMs >= HIGH_TRAFFIC_BUDGET_MS - 1000;

    if (!evaluation) {
      if (quotaRes.is_new) {
        await supabaseAdmin.from("learning_scan_usage").delete().eq("user_id", verifiedUserId);
      } else {
        await supabaseAdmin
          .from("learning_scan_usage")
          .update({
            day_date: quotaRes.prev_day_date,
            scan_count: quotaRes.prev_count,
            updated_at: new Date().toISOString(),
          })
          .eq("user_id", verifiedUserId);
      }

      return NextResponse.json(
        {
          valid: false,
          message: SAFE_SCAN_ERROR_MESSAGE,
          errorCode: "#108",
          // Only unlock manual complete button in rare cases after 40s+ busy timeout
          allowManualComplete: exceededHighTraffic40s,
        },
        { status: exceededHighTraffic40s ? 504 : 502 }
      );
    }

    if (!evaluation.valid) {
      return NextResponse.json(
        {
          valid: false,
          score: 0,
          remainingScans: quotaRes.remaining ?? 0,
          message:
            "Please upload a clear, genuine practice drawing on paper. Blank, unrelated, or very messy attempts cannot be accepted.",
        },
        { status: 200 }
      );
    }

    const preset = getPresetForScore(evaluation.score, lesson.level);

    const { data: completeRes, error: completeErr } = await supabaseAdmin.rpc(
      "complete_learning_lesson",
      {
        p_user_id: verifiedUserId,
        p_lesson_id: lesson.id,
        p_level: lesson.level,
        p_score: preset.score,
        p_feedback_title: preset.title,
        p_feedback_message: preset.message,
        p_xp_reward: lesson.xpReward,
      }
    );

    if (completeErr) {
      return NextResponse.json(
        { valid: false, message: SAFE_SCAN_ERROR_MESSAGE, errorCode: "#102" },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        valid: true,
        score: preset.score,
        feedbackTitle: preset.title,
        feedbackMessage: preset.message,
        xpAdded: completeRes?.xp_added ?? 0,
        totalXp: completeRes?.total_xp ?? null,
        remainingScans: quotaRes.remaining ?? 0,
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { valid: false, message: SAFE_SCAN_ERROR_MESSAGE, errorCode: "#500" },
      { status: 500 }
    );
  }
}