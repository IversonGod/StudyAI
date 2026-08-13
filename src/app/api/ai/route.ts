import { NextRequest, NextResponse } from "next/server";
import Groq from "groq-sdk";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function POST(req: NextRequest) {
  try {
    const { message, userName, notesSummary, history } = await req.json();

    if (!message) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    let context = "";
    if (userName) {
      context += `Student name: ${userName}\n`;
    }
    if (notesSummary) {
      context += `\nStudent's notes:\n${notesSummary}\n`;
    }

    const systemPrompt = `You are an AI Study Assistant for IT students at Wesleyan University Philippines. You help students learn Programming, Database, and Networking subjects.

${context ? `Context about the student:\n${context}` : "No student data available yet."}

Guidelines:
- Be helpful, encouraging, and educational
- Use the student's notes data to personalize responses
- When asked to summarize, provide clear bullet points and key highlights
- Keep responses clear and concise
- Use markdown formatting for readability`;

    const messages: { role: "system" | "user" | "assistant"; content: string }[] = [
      { role: "system", content: systemPrompt },
    ];

    if (history && Array.isArray(history)) {
      for (const msg of history) {
        messages.push({
          role: msg.role === "user" ? "user" : "assistant",
          content: msg.content,
        });
      }
    }

    messages.push({ role: "user", content: message });

    const completion = await groq.chat.completions.create({
      messages,
      model: "llama-3.3-70b-versatile",
      temperature: 0.7,
      max_tokens: 2048,
    });

    const response = completion.choices[0]?.message?.content || "No response generated.";

    return NextResponse.json({ response });
  } catch (error: unknown) {
    console.error("AI API Error:", error);
    const msg = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: `Failed to generate response: ${msg}` }, { status: 500 });
  }
}
