import { NextRequest, NextResponse } from "next/server";

const DEEPSEEK_API_URL = "https://api.deepseek.com/chat/completions";
const VALID_MODELS = ["deepseek-chat", "deepseek-v4-flash", "deepseek-v4-pro"] as const;
type DeepSeekModel = (typeof VALID_MODELS)[number];

export async function POST(req: NextRequest) {
  try {
    const { message, userName, notesSummary, history, model } = await req.json();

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

    const apiKey = process.env.DEEPSEEK_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "DEEPSEEK_API_KEY is not configured" }, { status: 500 });
    }

    const selectedModel: DeepSeekModel = VALID_MODELS.includes(model) ? model : "deepseek-chat";

    const completion = await fetch(DEEPSEEK_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: selectedModel,
        messages,
        temperature: 0.7,
        max_tokens: 2048,
      }),
    });

    if (!completion.ok) {
      const errText = await completion.text();
      return NextResponse.json(
        { error: `DeepSeek API error (${completion.status}): ${errText}` },
        { status: 502 }
      );
    }

    const data = await completion.json();
    const response = data.choices?.[0]?.message?.content || "No response generated.";

    return NextResponse.json({ response });
  } catch (error: unknown) {
    console.error("AI API Error:", error);
    const msg = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: `Failed to generate response: ${msg}` }, { status: 500 });
  }
}
