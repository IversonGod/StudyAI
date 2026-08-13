import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";
import Groq from "groq-sdk";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

interface AIAnalysis {
  score: number;
  correctness: string;
  issues: { line: number; description: string; severity: string }[];
  suggestions: { description: string; improved_code: string | null }[];
  bestPractices: string[];
  readability: string;
}

async function analyzeCode(code: string, language: string): Promise<AIAnalysis | null> {
  try {
    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: `You are a code review assistant for IT students. Analyze the submitted ${language} code and provide feedback. Return ONLY valid JSON with this exact structure:
{
  "score": number (1-10),
  "correctness": "string assessment",
  "issues": [{"line": number, "description": "string", "severity": "error|warning|info"}],
  "suggestions": [{"description": "string", "improved_code": "string or null"}],
  "bestPractices": ["string"],
  "readability": "string assessment"
}`,
        },
        {
          role: "user",
          content: `Review this ${language} code:\n\n${code}`,
        },
      ],
      model: "llama-3.3-70b-versatile",
      temperature: 0.3,
      max_tokens: 2048,
    });

    const response = completion.choices[0]?.message?.content || "";
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]) as AIAnalysis;
    }
    return null;
  } catch {
    return null;
  }
}

export async function GET(req: NextRequest) {
  try {
    const userId = req.nextUrl.searchParams.get("user_id");
    const filter = req.nextUrl.searchParams.get("filter") || "all";
    const language = req.nextUrl.searchParams.get("language");
    const search = req.nextUrl.searchParams.get("search");

    const supabase = createClient(supabaseUrl, supabaseAnonKey);

    let query = supabase
      .from("review_rooms")
      .select("*, room_members(count), room_reviews(count)");

    if (filter === "my" && userId) {
      query = query.eq("host_id", userId);
    } else if (filter === "invited" && userId) {
      const { data: memberRooms } = await supabase
        .from("room_members")
        .select("room_id")
        .eq("user_id", userId);
      const roomIds = memberRooms?.map((m) => m.room_id) || [];
      query = query.in("id", roomIds.length > 0 ? roomIds : ["no-rooms"]);
    } else if (filter === "public") {
      query = query.eq("visibility", "public");
    } else if (filter === "all") {
      if (userId) {
        const { data: memberRooms } = await supabase
          .from("room_members")
          .select("room_id, user_id")
          .eq("user_id", userId);
        const memberRoomIds = memberRooms?.map((m) => m.room_id) || [];
        query = query.or(`visibility.eq.public,id.in.(${memberRoomIds.length > 0 ? memberRoomIds.join(",") : "no-rooms"}),host_id.eq.${userId}`);
      } else {
        query = query.eq("visibility", "public");
      }
    }

    if (language && language !== "all") {
      query = query.eq("language", language);
    }

    if (search) {
      query = query.ilike("title", `%${search}%`);
    }

    const { data, error } = await query.order("created_at", { ascending: false }).limit(50);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const rooms = (data || []).map((room) => ({
      ...room,
      member_count: room.room_members?.[0]?.count || 0,
      review_count: room.room_reviews?.[0]?.count || 0,
      room_members: undefined,
      room_reviews: undefined,
    }));

    return NextResponse.json({ rooms });
  } catch (error: unknown) {
    console.error("GET review-rooms error:", error);
    return NextResponse.json({ rooms: [] });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { host_id, title, description, language, code_content, visibility } = await req.json();

    if (!host_id || !title || !language || !code_content) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey);

    const ai_analysis = await analyzeCode(code_content, language);

    const { data: room, error: roomError } = await supabase
      .from("review_rooms")
      .insert({
        host_id,
        title,
        description: description || "",
        language,
        code_content,
        ai_analysis,
        visibility: visibility || "invite_only",
        status: "open",
      })
      .select()
      .single();

    if (roomError) {
      return NextResponse.json({ error: roomError.message }, { status: 500 });
    }

    await supabase.from("room_members").insert({
      room_id: room.id,
      user_id: host_id,
      role: "host",
    });

    if (ai_analysis) {
      const aiRating = Math.max(1, Math.min(5, Math.round(ai_analysis.score / 2)));
      const issuesText = (ai_analysis.issues || [])
        .map((i: { line: number; description: string; severity: string }) =>
          `[${i.severity.toUpperCase()}] Line ${i.line}: ${i.description}`
        )
        .join("\n");
      const suggestionsText = (ai_analysis.suggestions || [])
        .map((s: { description: string; improved_code: string | null }) =>
          s.improved_code ? `${s.description}\n\nSuggested code:\n${s.improved_code}` : s.description
        )
        .join("\n\n");

      let aiComment = `🤖 AI Code Review\n\nScore: ${ai_analysis.score}/10\n\n`;
      aiComment += `Correctness: ${ai_analysis.correctness}\n\n`;
      if (issuesText) aiComment += `Issues Found:\n${issuesText}\n\n`;
      if (suggestionsText) aiComment += `Suggestions:\n${suggestionsText}\n\n`;
      aiComment += `Readability: ${ai_analysis.readability}\n\n`;
      aiComment += `Best Practices:\n${(ai_analysis.bestPractices || []).map((b: string) => `• ${b}`).join("\n")}`;

      await supabase.from("room_reviews").insert({
        room_id: room.id,
        reviewer_id: host_id,
        rating: aiRating,
        comment: aiComment,
      });
    }

    const { data: profile } = await supabase
      .from("user_profiles")
      .select("xp_points, level")
      .eq("id", host_id)
      .single();

    if (profile) {
      const newXp = (profile.xp_points || 0) + 5;
      const newLevel = Math.floor(newXp / 500) + 1;
      await supabase
        .from("user_profiles")
        .update({ xp_points: newXp, level: newLevel })
        .eq("id", host_id);
    }

    return NextResponse.json({ room }, { status: 201 });
  } catch (error: unknown) {
    console.error("POST review-rooms error:", error);
    const msg = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
