import { NextRequest, NextResponse } from "next/server";
import Groq from "groq-sdk";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

function getFlashcardCount(wordCount: number): { min: number; max: number } {
  if (wordCount <= 100) return { min: 5, max: 5 };
  if (wordCount <= 500) return { min: 10, max: 15 };
  if (wordCount <= 1000) return { min: 15, max: 30 };
  return { min: 30, max: 50 };
}

export async function POST(req: NextRequest) {
  try {
    const { type, content, userName, notesSummary, difficulty } = await req.json();

    if (!type || !content) {
      return NextResponse.json({ error: "Type and content are required" }, { status: 400 });
    }

    const wordCount = content.split(/\s+/).filter((w: string) => w).length;

    let context = "";
    if (userName) {
      context += `Student: ${userName}\n`;
    }
    if (notesSummary) {
      context += `Other notes by this student: ${notesSummary}\n`;
    }

    let prompt = "";
    if (type === "summary") {
      prompt = `${context}Summarize the following study material in a clear and concise way. Use bullet points, key highlights, and important definitions. Format it nicely with markdown.\n\nStudy Material:\n${content}`;
    } else if (type === "flashcards") {
      const { min, max } = getFlashcardCount(wordCount);
      const count = min === max ? min : Math.floor(Math.random() * (max - min + 1)) + min;
      const difficultyLabel = difficulty === "easy" ? "basic definitions and simple recall" : difficulty === "hard" ? "complex analysis, comparisons, and deep understanding" : "a balanced mix of recall, understanding, and application";
      prompt = `${context}Generate exactly ${count} flashcards at ${difficulty || "medium"} difficulty level (${difficultyLabel}) from the following study material. Return them as a JSON array with "front" (question) and "back" (answer) fields. Only return the JSON array, no other text.\n\nStudy Material:\n${content}`;
    } else {
      return NextResponse.json({ error: "Invalid type" }, { status: 400 });
    }

    const completion = await groq.chat.completions.create({
      messages: [
        { role: "system", content: "You are an AI Study Assistant. Always return responses in the exact format requested." },
        { role: "user", content: prompt },
      ],
      model: "llama-3.3-70b-versatile",
      temperature: 0.7,
      max_tokens: 8192,
    });

    const response = completion.choices[0]?.message?.content || "";

    if (type === "flashcards") {
      const jsonMatch = response.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        return NextResponse.json({ result: JSON.parse(jsonMatch[0]), wordCount });
      }
      return NextResponse.json({ result: [], wordCount });
    }

    return NextResponse.json({ result: response, wordCount });
  } catch (error: unknown) {
    console.error("Generate API Error:", error);
    const msg = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: `Failed to generate content: ${msg}` }, { status: 500 });
  }
}
