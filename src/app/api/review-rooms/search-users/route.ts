import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export async function GET(req: NextRequest) {
  try {
    const search = req.nextUrl.searchParams.get("q");
    const excludeRoomId = req.nextUrl.searchParams.get("exclude_room");

    if (!search || search.length < 2) {
      return NextResponse.json({ users: [] });
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey);

    const { data: users, error } = await supabase
      .from("user_profiles")
      .select("id, first_name, last_name, email")
      .or(`email.ilike.%${search}%,first_name.ilike.%${search}%,last_name.ilike.%${search}%`)
      .limit(10);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    let filteredUsers = users || [];

    if (excludeRoomId) {
      const { data: members } = await supabase
        .from("room_members")
        .select("user_id")
        .eq("room_id", excludeRoomId);

      const memberIds = members?.map((m) => m.user_id) || [];
      filteredUsers = filteredUsers.filter((u) => !memberIds.includes(u.id));
    }

    return NextResponse.json({ users: filteredUsers });
  } catch (error: unknown) {
    console.error("Search users error:", error);
    return NextResponse.json({ users: [] });
  }
}
