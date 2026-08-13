import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { ObjectId } from "mongodb";

interface Flashcard {
  _id?: ObjectId;
  user_id: string;
  user_email: string;
  title: string;
  subject: string;
  difficulty: "easy" | "medium" | "hard";
  note_id?: string;
  cards: { front: string; back: string }[];
  created_at: Date;
}

// GET - fetch all flashcards for a user
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("user_id");

    if (!userId) {
      return NextResponse.json({ error: "user_id is required" }, { status: 400 });
    }

    const db = await getDb();
    const flashcards = await db
      .collection<Flashcard>("flashcards")
      .find({ user_id: userId })
      .sort({ created_at: -1 })
      .toArray();

    return NextResponse.json({ flashcards });
  } catch (error: unknown) {
    console.error("GET flashcards error:", error);
    const msg = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

// POST - create new flashcard set
export async function POST(req: NextRequest) {
  try {
    const { user_id, user_email, title, subject, difficulty, note_id, cards } = await req.json();

    if (!user_id || !title || !cards) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const db = await getDb();
    const result = await db.collection<Flashcard>("flashcards").insertOne({
      user_id,
      user_email,
      title,
      subject,
      difficulty: difficulty || "medium",
      note_id,
      cards,
      created_at: new Date(),
    });

    return NextResponse.json({ id: result.insertedId });
  } catch (error: unknown) {
    console.error("POST flashcards error:", error);
    const msg = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

// DELETE - delete a flashcard set
export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    const userId = searchParams.get("user_id");

    if (!id || !userId) {
      return NextResponse.json({ error: "id and user_id are required" }, { status: 400 });
    }

    const db = await getDb();
    await db.collection("flashcards").deleteOne({ _id: new ObjectId(id), user_id: userId });

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    console.error("DELETE flashcards error:", error);
    const msg = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
