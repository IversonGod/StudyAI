import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import {
  DIFF_CONFIG,
  DuelMatchDoc,
  getOpponentOf,
  START_HP,
} from "@/lib/duel";

type Params = { params: Promise<{ id: string }> };

async function getMatch(matchId: string): Promise<DuelMatchDoc | null> {
  return getDb().then((db) =>
    db.collection<DuelMatchDoc>("duel_matches").findOne({ matchId })
  );
}

function currentRound(match: DuelMatchDoc) {
  return match.round === 1 ? match.round1 : match.round2;
}

function roleOf(match: DuelMatchDoc, userId: string): "questioner" | "answerer" | null {
  const round = currentRound(match);
  if (round.questionerId === userId) return "questioner";
  if (round.answererId === userId) return "answerer";
  return null;
}

function viewFor(match: DuelMatchDoc, userId: string) {
  const me = match.playerA.user_id === userId ? match.playerA : match.playerB;
  const opponent = getOpponentOf(match, userId);
  const round = currentRound(match);
  const role = roleOf(match, userId);

  if (!me || !opponent || !role) {
    return { error: "not_part_of_match" };
  }

  const myCards = role === "questioner" ? round.questions : round.answers;
  const oppCards = role === "questioner" ? round.answers : round.questions;

  const currentQuestion =
    round.questions.find((c) => c.cardId === match.currentQuestionId) ?? null;

  return {
    matchId: match.matchId,
    language: match.language,
    round: match.round,
    phase: match.phase,
    winner: match.winner,
    endedBy: match.endedBy,
    me: { id: me.user_id, name: me.user_name, email: me.user_email },
    opp: opponent
      ? { id: opponent.user_id, name: opponent.user_name, email: opponent.user_email }
      : null,
    role,
    hp: {
      me: match.hp[userId] ?? START_HP,
      opp: match.hp[opponent.user_id] ?? START_HP,
    },
    myCards: myCards.map((c) => ({
      cardId: c.cardId,
      content: c.content,
      difficulty: c.difficulty,
      matched: c.matched,
      wrong: c.wrong,
    })),
    oppCards: oppCards.map((c) => ({
      cardId: c.cardId,
      matched: c.matched,
      wrong: c.wrong,
    })),
    currentQuestion: currentQuestion
      ? {
          cardId: currentQuestion.cardId,
          content: currentQuestion.content,
          difficulty: currentQuestion.difficulty,
        }
      : null,
    currentWrongCardId: match.currentWrongCardId,
  };
}

export async function GET(_req: NextRequest, { params }: Params) {
  const { id } = await params;
  const userId = _req.nextUrl.searchParams.get("user_id");

  if (!userId) {
    return NextResponse.json({ error: "user_id is required" }, { status: 400 });
  }

  const match = await getMatch(id);
  if (!match) {
    return NextResponse.json({ error: "Match not found" }, { status: 404 });
  }

  const view = viewFor(match, userId);
  if ("error" in view && view.error === "not_part_of_match") {
    return NextResponse.json({ error: "Not part of this match" }, { status: 403 });
  }

  return NextResponse.json(view);
}

export async function POST(req: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const body = await req.json();
    const userId = body.user_id as string;
    const type = body.type as "question" | "answer" | "surrender";
    const cardId = body.cardId as string;

    if (!userId || !type || (type !== "surrender" && !cardId)) {
      return NextResponse.json({ error: "user_id, type and cardId are required" }, { status: 400 });
    }

    const db = await getDb();
    const collection = db.collection<DuelMatchDoc>("duel_matches");

    const match = await getMatch(id);
    if (!match) {
      return NextResponse.json({ error: "Match not found" }, { status: 404 });
    }
    if (match.phase === "finished") {
      return NextResponse.json({ error: "Match already finished" }, { status: 400 });
    }

    const role = roleOf(match, userId);
    if (!role) {
      return NextResponse.json({ error: "Not part of this match" }, { status: 403 });
    }

    const round = currentRound(match);

    if (type === "surrender") {
      const opponent = getOpponentOf(match, userId);
      if (!opponent) {
        return NextResponse.json({ error: "Not part of this match" }, { status: 403 });
      }
      match.phase = "finished";
      match.winner = opponent.user_id;
      match.endedBy = "surrender";
      match.finishedAt = new Date();
      match.lastMoveBy = userId;
      match.currentQuestionId = null;
      match.currentWrongCardId = null;
    } else if (type === "question") {
      if (role !== "questioner" || match.phase !== "question") {
        return NextResponse.json({ error: "Invalid move" }, { status: 400 });
      }
      const q = round.questions.find((c) => c.cardId === cardId);
      if (!q || q.matched) {
        return NextResponse.json({ error: "Invalid question card" }, { status: 400 });
      }
      match.currentQuestionId = cardId;
      match.phase = "answer";
      match.lastMoveBy = userId;
    } else {
      if (role !== "answerer" || match.phase !== "answer" || !match.currentQuestionId) {
        return NextResponse.json({ error: "Invalid move" }, { status: 400 });
      }
      const a = round.answers.find((c) => c.cardId === cardId);
      if (!a || a.matched) {
        return NextResponse.json({ error: "Invalid answer card" }, { status: 400 });
      }
      const q = round.questions.find((c) => c.cardId === match.currentQuestionId);
      if (!q) {
        return NextResponse.json({ error: "Question not found" }, { status: 400 });
      }

      match.lastMoveBy = userId;
      const dmg = DIFF_CONFIG[q.difficulty]?.damage ?? 600;

      if (q.pairId === a.pairId) {
        q.matched = true;
        a.matched = true;
        round.answers.forEach((c) => {
          c.wrong = false;
        });
        match.currentQuestionId = null;
        match.currentWrongCardId = null;
        match.phase = "question";

        const allMatched = round.questions.every((c) => c.matched);
        if (allMatched) {
          if (match.round === 1) {
            match.round = 2;
            match.phase = "question";
            match.currentQuestionId = null;
            match.currentWrongCardId = null;
          } else {
            match.phase = "finished";
            match.endedBy = "natural";
            match.finishedAt = new Date();
            const hpA = match.hp[match.playerA.user_id] ?? START_HP;
            const hpB = match.hp[match.playerB.user_id] ?? START_HP;
            match.winner = hpA > hpB ? match.playerA.user_id : hpB > hpA ? match.playerB.user_id : "draw";
          }
        }
      } else {
        a.wrong = true;
        match.currentWrongCardId = a.cardId;
        const answererHp = (match.hp[userId] ?? START_HP) - dmg;
        match.hp[userId] = Math.max(0, answererHp);
      }
    }

    if (match.phase === "finished") {
      await collection
        .createIndex({ finishedAt: 1 }, { expireAfterSeconds: 600 })
        .catch(() => {});
    }

    match.updatedAt = new Date();
    await collection.updateOne({ matchId: id }, { $set: match });

    return NextResponse.json(viewFor(match, userId));
  } catch (error: unknown) {
    console.error("POST match move error:", error);
    return NextResponse.json({ error: "Failed to process move" }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const userId = _req.nextUrl.searchParams.get("user_id");

    if (!userId) {
      return NextResponse.json({ error: "user_id is required" }, { status: 400 });
    }

    const match = await getMatch(id);
    if (!match) {
      return NextResponse.json({ success: true });
    }

    const isParticipant =
      match.playerA.user_id === userId || match.playerB.user_id === userId;
    if (!isParticipant) {
      return NextResponse.json({ error: "Not part of this match" }, { status: 403 });
    }

    // Only finished duels can be cleaned up.
    if (match.phase !== "finished") {
      return NextResponse.json({ error: "Match is still active" }, { status: 400 });
    }

    const db = await getDb();
    await db.collection<DuelMatchDoc>("duel_matches").deleteOne({ matchId: id });

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    console.error("DELETE match error:", error);
    return NextResponse.json({ error: "Failed to delete match" }, { status: 500 });
  }
}