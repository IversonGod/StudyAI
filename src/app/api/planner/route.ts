import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { ObjectId } from "mongodb";

interface PlannerEntry {
  _id?: ObjectId;
  user_id: string;
  user_email: string;
  title: string;
  date: string;
  time: string;
  period: "AM" | "PM";
  completed: boolean;
  created_at: Date;
}

// GET - fetch all planner entries for a user
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("user_id");

    if (!userId) {
      return NextResponse.json({ error: "user_id is required" }, { status: 400 });
    }

    const db = await getDb();
    const entries = await db
      .collection<PlannerEntry>("planner")
      .find({ user_id: userId })
      .sort({ date: 1, time: 1 })
      .toArray();

    return NextResponse.json({ entries });
  } catch (error: unknown) {
    console.error("GET planner error:", error);
    const msg = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

// POST - create new planner entry
export async function POST(req: NextRequest) {
  try {
    const { user_id, user_email, title, date, time, period } = await req.json();

    if (!user_id || !title || !date || !time || !period) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const db = await getDb();
    const result = await db.collection<PlannerEntry>("planner").insertOne({
      user_id,
      user_email,
      title,
      date,
      time,
      period,
      completed: false,
      created_at: new Date(),
    });

    return NextResponse.json({ id: result.insertedId });
  } catch (error: unknown) {
    console.error("POST planner error:", error);
    const msg = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

// PUT - toggle completion
export async function PUT(req: NextRequest) {
  try {
    const { id, user_id, completed } = await req.json();

    if (!id || !user_id) {
      return NextResponse.json({ error: "id and user_id are required" }, { status: 400 });
    }

    const db = await getDb();
    await db.collection("planner").updateOne(
      { _id: new ObjectId(id), user_id },
      { $set: { completed } }
    );

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    console.error("PUT planner error:", error);
    const msg = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

// DELETE - delete a planner entry
export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    const userId = searchParams.get("user_id");

    if (!id || !userId) {
      return NextResponse.json({ error: "id and user_id are required" }, { status: 400 });
    }

    const db = await getDb();
    await db.collection("planner").deleteOne({ _id: new ObjectId(id), user_id: userId });

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    console.error("DELETE planner error:", error);
    const msg = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
