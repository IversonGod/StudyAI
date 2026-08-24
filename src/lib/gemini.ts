export async function generateChatResponse(
  messages: { role: string; content: string }[],
  userId?: string,
  userName?: string,
  notesSummary?: string,
  model?: string
) {
  const res = await fetch("/api/ai", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message: messages[messages.length - 1].content,
      userId,
      userName,
      notesSummary,
      history: messages.slice(0, -1),
      model,
    }),
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to generate response");
  return data.response;
}

export async function generateSummary(
  content: string,
  userName?: string,
  notesSummary?: string
) {
  const res = await fetch("/api/ai/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type: "summary", content, userName, notesSummary }),
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to generate summary");
  return data.result;
}

export async function generateFlashcards(
  content: string,
  userName?: string,
  notesSummary?: string,
  difficulty?: "easy" | "medium" | "hard"
) {
  const res = await fetch("/api/ai/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type: "flashcards", content, userName, notesSummary, difficulty }),
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to generate flashcards");
  return data.result;
}


