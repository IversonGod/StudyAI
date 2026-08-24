import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { createDuelMatch, getOpponentOf, DuelMatchDoc } from "@/lib/duel";

const LANGUAGES = ["python", "javascript", "java", "csharp", "cpp", "typescript", "php", "sql", "react", "kotlin"];

interface QueueEntry {
  user_id: string;
  user_email: string;
  user_name: string;
  language: string;
  status: "waiting" | "claimed";
  joined_at: Date;
}

function isValidLanguage(language: string): boolean {
  return LANGUAGES.includes(language);
}

async function findExistingMatch(
  userId: string,
  language: string
): Promise<DuelMatchDoc | null> {
  const db = await getDb();
  return db.collection<DuelMatchDoc>("duel_matches").findOne({
    language,
    phase: { $in: ["question", "answer"] },
    $or: [{ "playerA.user_id": userId }, { "playerB.user_id": userId }],
  });
}

// Join the matchmaking queue. Returns "waiting" or "matched".
export async function POST(req: NextRequest) {
  try {
    const { user_id, user_email, user_name, language } = await req.json();

    if (!user_id || !language || !isValidLanguage(language)) {
      return NextResponse.json({ error: "user_id and a valid language are required" }, { status: 400 });
    }

    const db = await getDb();
    const queue = db.collection<QueueEntry>("duel_queue");

    // Already in a match for this language? Return it.
    const existing = await findExistingMatch(user_id, language);
    if (existing) {
      const opponent = getOpponentOf(existing, user_id);
      return NextResponse.json({
        status: "matched",
        matchId: existing.matchId,
        opponent,
      });
    }

    // Try to claim a waiting opponent for the same language (first-come wins).
    const opponentEntry = await queue.findOneAndUpdate(
      { language, status: "waiting", user_id: { $ne: user_id } },
      { $set: { status: "claimed", claimed_by: user_id } },
      { sort: { joined_at: 1 }, returnDocument: "after" }
    );

    if (opponentEntry) {
      const opponent = opponentEntry;
      const playerA: QueueEntry = { ...opponent, user_id: opponent.user_id };
      const playerB: QueueEntry = {
        user_id,
        user_email: user_email || "",
        user_name: user_name || user_email?.split("@")[0] || "Player",
        language,
        status: "waiting",
        joined_at: new Date(),
      };

      const match = await createDuelMatch(
        {
          user_id: playerA.user_id,
          user_email: playerA.user_email,
          user_name: playerA.user_name,
        },
        {
          user_id: playerB.user_id,
          user_email: playerB.user_email,
          user_name: playerB.user_name,
        },
        language
      );

      // Clean up the queue.
      await queue.deleteMany({ $or: [{ user_id: playerA.user_id }, { user_id: playerB.user_id }] });

      return NextResponse.json({
        status: "matched",
        matchId: match.matchId,
        opponent: getOpponentOf(match, user_id),
      });
    }

    // No opponent yet — wait in the queue.
    await queue.updateOne(
      { user_id, language },
      {
        $set: {
          user_email: user_email || "",
          user_name: user_name || user_email?.split("@")[0] || "Player",
          status: "waiting",
          joined_at: new Date(),
        },
      },
      { upsert: true }
    );

    return NextResponse.json({ status: "waiting" });
  } catch (error: unknown) {
    console.error("POST match queue error:", error);
    const msg = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

// Poll queue status.
export async function GET(req: NextRequest) {
  try {
    const userId = req.nextUrl.searchParams.get("user_id");
    const language = req.nextUrl.searchParams.get("language");

    if (!userId || !language) {
      return NextResponse.json({ error: "user_id and language are required" }, { status: 400 });
    }

    const existing = await findExistingMatch(userId, language);
    if (existing) {
      const opponent = getOpponentOf(existing, userId);
      return NextResponse.json({
        status: "matched",
        matchId: existing.matchId,
        opponent,
      });
    }

    const db = await getDb();
    const entry = await db.collection<QueueEntry>("duel_queue").findOne({ user_id: userId, language });

    if (entry) {
      return NextResponse.json({ status: "waiting" });
    }
    return NextResponse.json({ status: "not_in_queue" });
  } catch (error: unknown) {
    console.error("GET match queue error:", error);
    return NextResponse.json({ error: "Failed to check queue" }, { status: 500 });
  }
}

// Cancel / leave the queue.
export async function DELETE(req: NextRequest) {
  try {
    const userId = req.nextUrl.searchParams.get("user_id");
    const language = req.nextUrl.searchParams.get("language");

    if (!userId || !language) {
      return NextResponse.json({ error: "user_id and language are required" }, { status: 400 });
    }

    const db = await getDb();
    await db.collection<QueueEntry>("duel_queue").deleteMany({ user_id: userId, language });

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    console.error("DELETE match queue error:", error);
    return NextResponse.json({ error: "Failed to leave queue" }, { status: 500 });
  }
}