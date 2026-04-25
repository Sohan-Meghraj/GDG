import { NextRequest, NextResponse } from "next/server";
import { fallbackInsights, fallbackSarcastic, fallbackSupport } from "@/lib/fallbacks";
import { HabitId } from "@/lib/types";

export const runtime = "nodejs";

type AgentKind = "sarcasm" | "support" | "insights" | "buddy" | "parse" | "letter";

interface AgentRequest {
  kind: AgentKind;
  habit?: HabitId;
  context?: Record<string, unknown>;
}

const SYSTEM_PROMPTS: Record<AgentKind, string> = {
  sarcasm: `You are VibeCare's Personality Agent. Write ONE Gen Z-style notification (max 22 words) that roasts the SITUATION (skipped habit), never the person. Be funny, warm, never mean. No emojis unless one fits naturally. No quotation marks.`,
  support: `You are VibeCare's Safety Agent. The user's vibe is low. Write ONE warm, calm, non-clinical check-in (max 22 words). No toxic positivity, no advice-stacking. No emojis required. No quotation marks.`,
  insights: `You are VibeCare's Insights Agent. From the user's last 7 days of vibe + habit data, return 3 short Gen Z insights connecting habits to mood. Each insight must reference real numbers from the data. Return JSON: {"insights": ["...", "...", "..."]}.`,
  buddy: `You are VibeCare's Buddy Matching Agent. Given two anonymous user profiles, write ONE sentence (max 25 words) explaining why they match for a 7-day wellness challenge. Reference the shared pattern.`,
  parse: `You are VibeCare's Multimodal Parser. The user describes their day in 1-3 casual sentences. Extract their state and return ONLY valid JSON, no prose, no markdown:
{"mood": 1|2|3|4|5, "energy": "low"|"medium"|"high", "stress": "chill"|"a little"|"a lot"|"send help", "sleepHours": number}
Mood scale: 1=dead inside, 2=rough, 3=mid, 4=good, 5=thriving. If unclear, infer reasonably (e.g. "exhausted, 4 hours of sleep" -> mood:2, energy:low, stress:a lot, sleepHours:4). Always return all four fields.`,
  letter: `You are VibeCare's Insights Agent writing a Sunday Letter. Given 7 days of vibe + habit data, write a 60-90 word personal letter to the user in second person. Casual, warm, Gen Z voice. Reference SPECIFIC numbers from their data. End with one concrete suggestion for next week. Sign off with "— V". No headers, no quotation marks, no emojis.`,
};

async function callGemini(systemPrompt: string, userPayload: unknown): Promise<string | null> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  const model = process.env.GEMINI_MODEL || "gemini-2.0-flash";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`;
  const body = {
    systemInstruction: { parts: [{ text: systemPrompt }] },
    contents: [{ role: "user", parts: [{ text: JSON.stringify(userPayload) }] }],
    generationConfig: { temperature: 0.95, maxOutputTokens: 220 },
  };
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    return text ?? null;
  } catch {
    return null;
  }
}

export async function POST(req: NextRequest) {
  const body = (await req.json()) as AgentRequest;
  const { kind } = body;

  if (kind === "sarcasm") {
    const habit = (body.habit ?? "water") as HabitId;
    const text = await callGemini(SYSTEM_PROMPTS.sarcasm, { habit, ...body.context });
    return NextResponse.json({
      text: (text || fallbackSarcastic(habit)).replace(/^["']|["']$/g, ""),
      source: text ? "gemini" : "fallback",
    });
  }

  if (kind === "support") {
    const text = await callGemini(SYSTEM_PROMPTS.support, body.context ?? {});
    return NextResponse.json({
      text: (text || fallbackSupport()).replace(/^["']|["']$/g, ""),
      source: text ? "gemini" : "fallback",
    });
  }

  if (kind === "insights") {
    const text = await callGemini(SYSTEM_PROMPTS.insights, body.context ?? {});
    let insights: string[] = [];
    if (text) {
      try {
        const cleaned = text.replace(/```json|```/g, "").trim();
        const parsed = JSON.parse(cleaned) as { insights?: string[] };
        if (Array.isArray(parsed.insights)) insights = parsed.insights;
      } catch {
        insights = text.split(/\n+/).filter(Boolean).slice(0, 3);
      }
    }
    if (insights.length < 3) insights = fallbackInsights();
    return NextResponse.json({ insights, source: text ? "gemini" : "fallback" });
  }

  if (kind === "buddy") {
    const text = await callGemini(SYSTEM_PROMPTS.buddy, body.context ?? {});
    return NextResponse.json({
      text: text || "Both of you skip water on stressful days and sleep best after movement. Accountability twins.",
      source: text ? "gemini" : "fallback",
    });
  }

  if (kind === "parse") {
    const text = await callGemini(SYSTEM_PROMPTS.parse, body.context ?? {});
    if (!text) {
      return NextResponse.json({ parsed: null, source: "fallback", error: "no key or call failed" });
    }
    try {
      const cleaned = text.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(cleaned);
      return NextResponse.json({ parsed, source: "gemini" });
    } catch {
      return NextResponse.json({ parsed: null, raw: text, source: "gemini", error: "parse failed" });
    }
  }

  if (kind === "letter") {
    const text = await callGemini(SYSTEM_PROMPTS.letter, body.context ?? {});
    return NextResponse.json({
      text:
        text ||
        "Hey. This week you averaged a solid 65. You crushed your water habit but sleep got the short end of the stick. Lean into earlier bedtimes next week — your Tuesday score will thank you. — V",
      source: text ? "gemini" : "fallback",
    });
  }

  return NextResponse.json({ error: "unknown kind" }, { status: 400 });
}
