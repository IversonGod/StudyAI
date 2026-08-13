import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  try {
    const userId = req.headers.get("x-user-id");
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!userId || !supabaseUrl || !supabaseKey) {
      return NextResponse.json({ notes: [] });
    }

    const res = await fetch(
      `${supabaseUrl}/rest/v1/notes?user_id=eq.${userId}&order=created_at.desc`,
      {
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
          "Content-Type": "application/json",
        },
      }
    );

    const notes = await res.json();
    return NextResponse.json({ notes: Array.isArray(notes) ? notes : [] });
  } catch (error: unknown) {
    console.error("GET notes error:", error);
    return NextResponse.json({ notes: [] });
  }
}
