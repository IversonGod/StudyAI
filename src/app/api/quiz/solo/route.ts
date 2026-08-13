import { NextRequest, NextResponse } from "next/server";
import Groq from "groq-sdk";
import { getDb } from "@/lib/mongodb";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const LANGUAGES = [
  "Python",
  "JavaScript",
  "Java",
  "C#",
  "C++",
  "TypeScript",
  "PHP",
  "SQL",
  "React",
  "Kotlin",
];

export async function POST(req: NextRequest) {
  try {
    const { user_id } = await req.json();

    if (!user_id) {
      return NextResponse.json({ error: "user_id is required" }, { status: 400 });
    }

    const db = await getDb();

    // Fetch questions previously asked to this student so the AI avoids repeats
    const history = await db
      .collection("quiz_history")
      .find({ user_id })
      .sort({ created_at: -1 })
      .limit(60)
      .toArray();

    const asked = history.map((h) => h.question).filter(Boolean);

    const prompt = `You are creating a programming quiz battle for an IT student.
Generate exactly 10 multiple-choice questions, ONE for EACH of these 10 languages: ${LANGUAGES.join(", ")}.

Requirements:
- Each question tests the assigned language (syntax, core concepts, common functions, or behavior).
- Each question has exactly 4 options and exactly one correct answer.
- DO NOT repeat or closely duplicate any of the questions below that were already asked to this student. Avoid the same topic, phrasing, and answer.
- Return ONLY a JSON array. No other text, no markdown.

Previously asked questions to this student (must avoid):
${asked.length > 0 ? asked.map((q) => `- ${q}`).join("\n") : "- (none)"}

Output format (exactly):
[
  { "language": "Python", "question": "...", "options": ["a", "b", "c", "d"], "correct_index": 0 }
]`;

    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: "You generate quiz questions for students. Always return responses in the exact format requested.",
        },
        { role: "user", content: prompt },
      ],
      model: "llama-3.3-70b-versatile",
      temperature: 0.8,
      max_tokens: 4096,
    });

    const response = completion.choices[0]?.message?.content || "";
    const jsonMatch = response.match(/\[[\s\S]*\]/);

    if (!jsonMatch) {
      return NextResponse.json({ error: "Failed to generate questions" }, { status: 500 });
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(jsonMatch[0]);
    } catch {
      return NextResponse.json({ error: "Invalid AI response" }, { status: 500 });
    }

    if (!Array.isArray(parsed)) {
      return NextResponse.json({ error: "Invalid AI response format" }, { status: 500 });
    }

    interface RawQuestion {
      language?: unknown;
      question?: unknown;
      options?: unknown;
      correct_index?: unknown;
    }

    const questions: { language: string; question: string; options: string[]; correct_index: number }[] = parsed
      .slice(0, 10)
      .map((raw: unknown) => {
        const r = raw as RawQuestion;
        const optionsRaw = Array.isArray(r.options) ? r.options : [];
        const options = optionsRaw.slice(0, 4).map((o) => String(o));
        while (options.length < 4) options.push("...");
        let correct = Number(r.correct_index);
        if (!Number.isInteger(correct) || correct < 0 || correct > options.length - 1) correct = 0;
        return {
          language: typeof r.language === "string" ? r.language : "Programming",
          question: typeof r.question === "string" ? r.question : "",
          options,
          correct_index: correct,
        };
      })
      .filter((q) => q.question && q.options.length === 4);

    if (questions.length === 0) {
      return NextResponse.json({ error: "No valid questions generated" }, { status: 500 });
    }

    // Remember these questions so future duels don't repeat them
    await db.collection("quiz_history").insertMany(
      questions.map((q) => ({
        user_id,
        question: q.question,
        language: q.language,
        created_at: new Date(),
      }))
    );

    return NextResponse.json({ questions });
  } catch (error: unknown) {
    console.error("Quiz solo API Error:", error);
    const msg = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: `Failed to generate questions: ${msg}` }, { status: 500 });
  }
}