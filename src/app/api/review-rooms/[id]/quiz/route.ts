import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";
import Groq from "groq-sdk";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = createClient(supabaseUrl, supabaseAnonKey);

    const { data: questions } = await supabase
      .from("room_quiz_questions")
      .select("*")
      .eq("room_id", id);

    const { data: attempts } = await supabase
      .from("room_quiz_attempts")
      .select("user_id, score, total_questions, created_at")
      .eq("room_id", id);

    const { data: profiles } = await supabase
      .from("user_profiles")
      .select("id, first_name, last_name")
      .in("id", (attempts || []).map(a => a.user_id).filter(Boolean));

    const attemptsWithProfiles = (attempts || []).map(a => ({
      ...a,
      user_profiles: profiles?.find(p => p.id === a.user_id) || null,
    }));

    return NextResponse.json({ questions, attempts: attemptsWithProfiles });
  } catch (error: unknown) {
    console.error("GET quiz error:", error);
    return NextResponse.json({ questions: [], attempts: [] });
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { user_id } = await req.json();

    if (!user_id) {
      return NextResponse.json({ error: "Missing user_id" }, { status: 400 });
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey);

    const { data: room } = await supabase
      .from("review_rooms")
      .select("host_id, ai_analysis, language, code_content")
      .eq("id", id)
      .single();

    if (!room) {
      return NextResponse.json({ error: "Room not found" }, { status: 404 });
    }

    if (room.host_id !== user_id) {
      return NextResponse.json({ error: "Only host can generate quiz" }, { status: 403 });
    }

    if (!room.ai_analysis || !room.ai_analysis.issues || room.ai_analysis.issues.length === 0) {
      return NextResponse.json({ error: "No issues found in AI analysis to generate quiz" }, { status: 400 });
    }

    const { data: existingQuestions } = await supabase
      .from("room_quiz_questions")
      .select("id")
      .eq("room_id", id);

    if (existingQuestions && existingQuestions.length > 0) {
      return NextResponse.json({ error: "Quiz already generated for this room" }, { status: 409 });
    }

    const lineCount = (room.code_content || "").split("\n").length;
    const issueCount = room.ai_analysis.issues.length;

    let questionCount: number;
    if (lineCount < 20) questionCount = Math.min(3, issueCount * 2);
    else if (lineCount < 50) questionCount = Math.min(5, issueCount * 2);
    else if (lineCount < 100) questionCount = Math.min(7, issueCount * 2);
    else questionCount = Math.min(10, issueCount * 2);
    questionCount = Math.max(1, questionCount);

    const issuesText = room.ai_analysis.issues
      .map((i: { line: number; description: string; severity: string }) =>
        `Line ${i.line} (${i.severity}): ${i.description}`
      )
      .join("\n");

    const suggestionsText = (room.ai_analysis.suggestions || [])
      .map((s: { description: string }) => s.description)
      .join("\n");

    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: `You are a code quiz generator for IT students. Generate exactly ${questionCount} multiple-choice questions based on the code review issues provided.
Return ONLY valid JSON array with this exact structure:
[
  {
    "question": "string",
    "options": ["A) ...", "B) ...", "C) ...", "D) ..."],
    "correctAnswer": "A",
    "explanation": "string"
  }
]

Rules:
- Each question must test understanding of a specific issue or concept from the review
- Each option must be distinct and plausible
- correctAnswer must be one of A, B, C, or D
- Make questions practical and directly related to the code issues`,
        },
        {
          role: "user",
          content: `Generate quiz questions from these ${room.language} code review issues:\n\nIssues:\n${issuesText}\n\nSuggestions:\n${suggestionsText}`,
        },
      ],
      model: "llama-3.3-70b-versatile",
      temperature: 0.3,
      max_tokens: 2048 + questionCount * 256,
    });

    const response = completion.choices[0]?.message?.content || "";
    const jsonMatch = response.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      return NextResponse.json({ error: "Failed to parse AI response" }, { status: 500 });
    }

    const questions = JSON.parse(jsonMatch[0]);

    const inserts = questions.map((q: { question: string; options: string[]; correctAnswer: string; explanation: string }) => ({
      room_id: id,
      question: q.question,
      options: q.options,
      correct_answer: q.correctAnswer,
      explanation: q.explanation || null,
    }));

    const { error: insertError } = await supabase.from("room_quiz_questions").insert(inserts);

    if (insertError) {
      return NextResponse.json({ error: insertError.message }, { status: 500 });
    }

    return NextResponse.json({ questions: inserts }, { status: 201 });
  } catch (error: unknown) {
    console.error("POST quiz error:", error);
    const msg = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
