import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = createClient(supabaseUrl, supabaseAnonKey);

    const { data: messages, error } = await supabase
      .from("room_messages")
      .select("*")
      .eq("room_id", id)
      .order("created_at", { ascending: true })
      .limit(100);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const senderIds = messages?.map((m) => m.user_id) || [];
    const { data: profiles } = await supabase
      .from("user_profiles")
      .select("id, first_name, last_name")
      .in("id", senderIds.length > 0 ? senderIds : ["no-users"]);

    const messagesWithProfiles = messages?.map((msg) => ({
      ...msg,
      user_profiles: profiles?.find((p) => p.id === msg.user_id) || null,
    })) || [];

    return NextResponse.json({ messages: messagesWithProfiles });
  } catch (error: unknown) {
    console.error("GET room messages error:", error);
    return NextResponse.json({ messages: [] });
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { user_id, message } = await req.json();

    if (!user_id || !message) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey);

    const { count } = await supabase
      .from("room_members")
      .select("*", { count: "exact", head: true })
      .eq("room_id", id)
      .eq("user_id", user_id);

    if (!count || count === 0) {
      return NextResponse.json({ error: "You must be a room member to chat" }, { status: 403 });
    }

    const { data: msg, error: msgError } = await supabase
      .from("room_messages")
      .insert({
        room_id: id,
        user_id,
        message,
      })
      .select()
      .single();

    if (msgError) {
      return NextResponse.json({ error: msgError.message }, { status: 500 });
    }

    return NextResponse.json({ message: msg }, { status: 201 });
  } catch (error: unknown) {
    console.error("POST room message error:", error);
    const msg = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
