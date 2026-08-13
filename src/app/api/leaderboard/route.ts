import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

const TABLE_MAP: Record<string, string> = {
  beginner: "beginner_leaderboard",
  coding: "coding_leaderboard",
  advanced: "advanced_leaderboard",
};

function getTableName(difficulty: string): string {
  const table = TABLE_MAP[difficulty];
  if (!table) throw new Error("Invalid difficulty");
  return table;
}

export async function GET(request: NextRequest) {
  const difficulty = request.nextUrl.searchParams.get("difficulty") || "beginner";
  const language = request.nextUrl.searchParams.get("language");

  let query = createClient(supabaseUrl, supabaseAnonKey)
    .from(getTableName(difficulty))
    .select("*");

  if (language) {
    query = query.eq("language", language);
  }

  const { data, error } = await query
    .order("points", { ascending: false })
    .limit(50);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json(data || []);
}

export async function POST(request: NextRequest) {
  const { difficulty, language, email, points } = await request.json();

  if (!difficulty || !language || !email || points == null) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const supabase = createClient(supabaseUrl, supabaseAnonKey);
  const tableName = getTableName(difficulty);

  const { data: existing } = await supabase
    .from(tableName)
    .select("points")
    .eq("emailadd", email)
    .eq("language", language)
    .maybeSingle();

  if (existing && existing.points >= points) {
    return NextResponse.json({ message: "Existing score is higher or equal", saved: false });
  }

  const { error } = await supabase
    .from(tableName)
    .upsert(
      {
        emailadd: email,
        language,
        points,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "emailadd, language" },
    );

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ message: "Score saved", saved: true });
}
