import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const maxDuration = 60;

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || "";
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "";

const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp", "image/jpg"];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5MB
const MAX_BASE64_CHARS = Math.ceil((MAX_IMAGE_BYTES * 4) / 3) + 200;

const TOTAL_BUDGET_MS = 38000;
const MAX_CEILING_MS = 40000;
const PER_CALL_TIMEOUT_MS = 12000;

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

function normalizeSkillLevel(rawLevel: unknown): "Beginner" | "Intermediate" | "Advanced" {
  if (typeof rawLevel !== "string") return "Beginner";
  const lower = rawLevel.trim().toLowerCase();
  if (lower.startsWith("adv")) return "Advanced";
  if (lower.startsWith("int")) return "Intermediate";
  return "Beginner";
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

function normalizeAiResult(
  raw: Record<string, unknown> | null,
  userSkillLevel: "Beginner" | "Intermediate" | "Advanced"
): Record<string, unknown> | null {
  if (!raw || typeof raw !== "object") return null;

  const isDrawing =
    raw.isDrawing === true ||
    raw.isDrawing === "true" ||
    String(raw.isDrawing).toLowerCase() === "true";

  if (!isDrawing) {
    return {
      isDrawing: false,
      message:
        typeof raw.message === "string" && raw.message.trim()
          ? raw.message.trim().slice(0, 300)
          : "Please upload a valid artwork, sketch, or drawing. Otto AI only analyzes art. (#106)",
    };
  }

  const rawScore = Number(raw.score);
  const score = Number.isFinite(rawScore)
    ? Math.max(0, Math.min(100, Math.round(rawScore)))
    : userSkillLevel === "Beginner"
    ? 48
    : userSkillLevel === "Intermediate"
    ? 68
    : 85;

  const toPoints = (val: unknown, fallback: string[], maxCount: number) => {
    if (!Array.isArray(val)) return fallback.slice(0, maxCount);
    const cleaned = val
      .filter((x): x is string => typeof x === "string" && x.trim().length > 0)
      .map((s) => s.trim().slice(0, 420))
      .slice(0, maxCount);
    return cleaned.length >= 2
      ? cleaned
      : cleaned.length === 1
      ? [cleaned[0], fallback[1]]
      : fallback.slice(0, maxCount);
  };

  // 2 short ~1-line points for strengths
  const strengths = toPoints(
    raw.strengths,
    [
      "Clear main subject shape with balanced placement on the page.",
      "Steady pencil strokes with a clean, easy-to-read overall look.",
    ],
    2
  );

  // 2 ~4-line points for areasToImprove
  const areasToImprove = toPoints(
    raw.areasToImprove,
    [
      "Use light construction lines first to check proportions and symmetry before adding darker outlines. A steadier value transition between light and shadow will also give the form clearer depth.",
      "Soften harsh edges where forms turn away from the light so the shading blends naturally. Keeping one consistent light direction across the subject will make the drawing feel more cohesive.",
    ],
    2
  );

  // Short ~2-line practice drill
  const practiceRecommendation =
    typeof raw.practiceRecommendation === "string" && raw.practiceRecommendation.trim()
      ? raw.practiceRecommendation.trim().slice(0, 260)
      : "Spend 15 minutes on light proportion guides and smooth shading gradients. Try today's Challenges or Practice Canvas to keep improving.";

  const motivationalFeedback =
    typeof raw.motivationalFeedback === "string" && raw.motivationalFeedback.trim()
      ? raw.motivationalFeedback.trim().slice(0, 200)
      : `Nice work for a ${userSkillLevel} artist—keep sketching every day!`;

  return {
    isDrawing: true,
    artCategory: typeof raw.artCategory === "string" ? raw.artCategory.slice(0, 100) : "Artwork",
    score,
    skillLevel: userSkillLevel,
    strengths,
    areasToImprove,
    practiceRecommendation,
    motivationalFeedback,
    message: "",
  };
}

const isValidUUID = (id: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

const getTodayLocalDate = () => {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

function buildPrompt(skillLevel: "Beginner" | "Intermediate" | "Advanced"): string {
  const toneGuide =
    skillLevel === "Beginner"
      ? "Beginner level: simple, easy English without complex art jargon."
      : skillLevel === "Intermediate"
      ? "Intermediate level: clear, practical English on proportions and shading."
      : "Advanced level: clear, helpful English on values, edges, and form planes.";

  return `You are Otto, a friendly art mentor. Level: ${skillLevel}. ${toneGuide}
If NOT a drawing/sketch/painting/design, return ONLY:
{"isDrawing":false,"message":"Please upload a valid artwork, sketch, or drawing. Otto AI only analyzes art. (#106)"}

Exact format rules:
1. "strengths": EXACTLY 2 short points, each 1 short sentence (~10-15 words, ~1 line).
2. "areasToImprove": EXACTLY 2 points, each around 3-4 lines (~36-48 words) in simple, clear English.
3. "practiceRecommendation": 1 short 2-line paragraph (~24-34 words) with a quick drill and nudge to try Challenges or Practice Canvas.
4. "motivationalFeedback": 1 short encouraging sentence.

JSON only:
{"isDrawing":true,"artCategory":"...","score":65,"skillLevel":"${skillLevel}","strengths":["...","..."],"areasToImprove":["...","..."],"practiceRecommendation":"...","motivationalFeedback":"...","message":""}`;
}

interface ProviderAttemptResult {
  parsed: Record<string, unknown> | null;
  keyExhausted: boolean;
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
  const timeoutMs = Math.max(4000, Math.min(PER_CALL_TIMEOUT_MS, remainingMs));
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
            temperature: 0.3,
            maxOutputTokens: 700,
          },
        }),
      }
    );

    if (!apiResponse.ok) {
      const keyExhausted =
        apiResponse.status === 429 ||
        apiResponse.status === 401 ||
        apiResponse.status === 403;
      return { parsed: null, keyExhausted };
    }

    const data = await apiResponse.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (typeof rawText !== "string" || !rawText.trim()) {
      return { parsed: null, keyExhausted: false };
    }
    return { parsed: extractJsonObject(rawText), keyExhausted: false };
  } catch {
    return { parsed: null, keyExhausted: false };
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
  const timeoutMs = Math.max(4000, Math.min(PER_CALL_TIMEOUT_MS, remainingMs));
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
        temperature: 0.3,
        max_tokens: 700,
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
      const keyExhausted =
        res.status === 429 || res.status === 401 || res.status === 403;
      return { parsed: null, keyExhausted };
    }

    const data = await res.json();
    const rawText = data?.choices?.[0]?.message?.content;
    if (typeof rawText !== "string" || !rawText.trim()) {
      return { parsed: null, keyExhausted: false };
    }
    return { parsed: extractJsonObject(rawText), keyExhausted: false };
  } catch {
    return { parsed: null, keyExhausted: false };
  } finally {
    clearTimeout(timer);
  }
}

export async function POST(req: Request) {
  const startTime = Date.now();
  const deadline = startTime + Math.min(TOTAL_BUDGET_MS, MAX_CEILING_MS);

  try {
    const forwardedFor = req.headers.get("x-forwarded-for");
    const realIp = req.headers.get("x-real-ip");
    const ip = forwardedFor ? forwardedFor.split(",")[0].trim() : realIp || "127.0.0.1";

    if (isRateLimited(`ip:${ip}`)) {
      return NextResponse.json(
        {
          isDrawing: false,
          message: "Too many requests. Please wait 1 minute before scanning again. (#100)",
          errorCode: "#100",
        },
        { status: 429 }
      );
    }

    if (!supabaseAdmin) {
      return NextResponse.json(
        {
          isDrawing: false,
          message: "Something went wrong. Please try again later. (#102)",
          errorCode: "#102",
        },
        { status: 500 }
      );
    }

    const authHeader = req.headers.get("authorization") || req.headers.get("Authorization");
    if (!authHeader || !authHeader.toLowerCase().startsWith("bearer ")) {
      return NextResponse.json(
        {
          isDrawing: false,
          message: "User authentication failed. Please login to scan. (#109)",
          errorCode: "#109",
        },
        { status: 401 }
      );
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return NextResponse.json(
        {
          isDrawing: false,
          message: "User authentication failed. Please login to scan. (#109)",
          errorCode: "#109",
        },
        { status: 401 }
      );
    }

    const { data: authUserData, error: authError } = await supabaseAdmin.auth.getUser(token);
    const verifiedUserId = authError ? null : authUserData?.user?.id || null;

    if (!verifiedUserId || !isValidUUID(verifiedUserId)) {
      return NextResponse.json(
        {
          isDrawing: false,
          message: "User authentication failed. Please login to scan. (#109)",
          errorCode: "#109",
        },
        { status: 401 }
      );
    }

    if (isRateLimited(`user:${verifiedUserId}`)) {
      return NextResponse.json(
        {
          isDrawing: false,
          message: "Too many requests. Please wait 1 minute before scanning again. (#100)",
          errorCode: "#100",
        },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => null);
    const todayStr = getTodayLocalDate();

    // Fetch last_scanned_at and user's skill_level before scanning
    const { data: profileData, error: dbQueryError } = await supabaseAdmin
      .from("profiles")
      .select("last_scanned_at, skill_level")
      .eq("id", verifiedUserId)
      .maybeSingle();

    const previousLastScannedAt: string | null = profileData?.last_scanned_at ?? null;
    const userSkillLevel = normalizeSkillLevel(profileData?.skill_level);

    if (!dbQueryError && previousLastScannedAt) {
      const lastScanDate = new Date(previousLastScannedAt);
      const lastYear = lastScanDate.getFullYear();
      const lastMonth = String(lastScanDate.getMonth() + 1).padStart(2, "0");
      const lastDay = String(lastScanDate.getDate()).padStart(2, "0");
      const dbScanDateStr = `${lastYear}-${lastMonth}-${lastDay}`;

      if (dbScanDateStr === todayStr) {
        return NextResponse.json(
          {
            isDrawing: false,
            lockActive: true,
            message: "Your scan limit is out. Come back tomorrow!",
            errorCode: "#101",
          },
          { status: 423 }
        );
      }
    }

    if (GEMINI_KEYS.length === 0 && GROQ_KEYS.length === 0) {
      return NextResponse.json(
        { isDrawing: false, message: "Something went wrong. Please try again later. (#102)", errorCode: "#102" },
        { status: 500 }
      );
    }

    if (!body || !body.image || typeof body.image !== "string") {
      return NextResponse.json(
        { isDrawing: false, message: "Please upload a valid image. (#103)", errorCode: "#103" },
        { status: 400 }
      );
    }

    const imageStr = body.image;
    let declaredMime = "image/jpeg";
    let base64Data = imageStr;

    if (imageStr.includes(";base64,")) {
      const parts = imageStr.split(";base64,");
      declaredMime = parts[0].replace("data:", "").toLowerCase().trim();
      base64Data = parts[1] || "";
    }

    if (!ALLOWED_MIME_TYPES.includes(declaredMime)) {
      return NextResponse.json(
        { isDrawing: false, message: "Format not supported. Please upload JPG, PNG, or WEBP. (#105)", errorCode: "#105" },
        { status: 400 }
      );
    }

    if (base64Data.length > MAX_BASE64_CHARS) {
      return NextResponse.json(
        { isDrawing: false, message: "Image size too large. Maximum allowed limit is 5MB. (#104)", errorCode: "#104" },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(base64Data, "base64");
    if (buffer.length === 0 || buffer.length > MAX_IMAGE_BYTES) {
      return NextResponse.json(
        { isDrawing: false, message: "Image size too large. Maximum allowed limit is 5MB. (#104)", errorCode: "#104" },
        { status: 400 }
      );
    }

    const detectedMime = detectImageMime(buffer);
    if (!detectedMime) {
      return NextResponse.json(
        { isDrawing: false, message: "Corrupted or invalid image file. (#105)", errorCode: "#105" },
        { status: 400 }
      );
    }

    const promptText = buildPrompt(userSkillLevel);
    const dataUrl = `data:${detectedMime};base64,${base64Data}`;

    let rawParsed: Record<string, unknown> | null = null;

    // 1. Try Gemini keys & models first (fast-skip key if exhausted/rate-limited)
    if (GEMINI_KEYS.length > 0 && Date.now() < deadline) {
      geminiLoop: for (const gemKey of GEMINI_KEYS) {
        for (const modelName of MODELS_TO_TRY) {
          const rem = deadline - Date.now();
          if (rem <= 1500) break geminiLoop;
          const { parsed, keyExhausted } = await tryGemini(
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
          if (keyExhausted) {
            break;
          }
        }
      }
    }

    // 2. Fallback to Groq keys if Gemini keys exhaust or fail
    if (!rawParsed && GROQ_KEYS.length > 0 && Date.now() < deadline) {
      groqLoop: for (const gKey of GROQ_KEYS) {
        for (const gModel of GROQ_VISION_MODELS) {
          const rem = deadline - Date.now();
          if (rem <= 1500) break groqLoop;
          const { parsed, keyExhausted } = await tryGroq(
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
          if (keyExhausted) {
            break;
          }
        }
      }
    }

    const jsonResult = normalizeAiResult(rawParsed, userSkillLevel);

    if (!jsonResult) {
      return NextResponse.json(
        { isDrawing: false, message: "Something went wrong. Please try again. (#108)", errorCode: "#108" },
        { status: 502 }
      );
    }

    const isDrawingValid =
      jsonResult.isDrawing === true ||
      jsonResult.isDrawing === "true" ||
      String(jsonResult.isDrawing).toLowerCase() === "true";

    if (isDrawingValid) {
      const nowTimestampz = new Date().toISOString();
      let updateQuery = supabaseAdmin
        .from("profiles")
        .update({ last_scanned_at: nowTimestampz })
        .eq("id", verifiedUserId);

      if (previousLastScannedAt) {
        updateQuery = updateQuery.eq("last_scanned_at", previousLastScannedAt);
      } else {
        updateQuery = updateQuery.is("last_scanned_at", null);
      }

      await updateQuery;
    }

    if (!jsonResult.message) {
      jsonResult.message = "Please upload a valid artwork, sketch, or drawing. Otto AI only analyzes art. (#106)";
    }

    return NextResponse.json(jsonResult, { status: 200 });
  } catch {
    return NextResponse.json(
      { isDrawing: false, message: "Something went wrong. Please try again. (#500)", errorCode: "#500" },
      { status: 500 }
    );
  }
}