import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export async function GET(req: NextRequest) {
  try {
    const userId = req.nextUrl.searchParams.get("user_id");

    if (!userId) {
      return NextResponse.json({ invites: [] });
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey);

    const { data: invites } = await supabase
      .from("room_invites")
      .select("*")
      .eq("invitee_id", userId)
      .eq("status", "pending")
      .order("created_at", { ascending: false });

    const roomIds = invites?.map((i) => i.room_id) || [];
    const { data: rooms } = await supabase
      .from("review_rooms")
      .select("id, title, language, description")
      .in("id", roomIds.length > 0 ? roomIds : ["no-rooms"]);

    const inviterIds = invites?.map((i) => i.inviter_id) || [];
    const { data: inviters } = await supabase
      .from("user_profiles")
      .select("id, first_name, last_name")
      .in("id", inviterIds.length > 0 ? inviterIds : ["no-users"]);

    const invitesWithDetails = invites?.map((invite) => ({
      ...invite,
      room: rooms?.find((r) => r.id === invite.room_id) || null,
      inviter: inviters?.find((u) => u.id === invite.inviter_id) || null,
    })) || [];

    return NextResponse.json({ invites: invitesWithDetails });
  } catch (error: unknown) {
    console.error("GET invites error:", error);
    return NextResponse.json({ invites: [] });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { invite_id, user_id, action } = await req.json();

    if (!invite_id || !user_id || !action) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    if (!["accept", "reject"].includes(action)) {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey);

    const { data: invite, error: inviteError } = await supabase
      .from("room_invites")
      .select("*")
      .eq("id", invite_id)
      .eq("invitee_id", user_id)
      .single();

    if (inviteError || !invite) {
      return NextResponse.json({ error: "Invite not found" }, { status: 404 });
    }

    if (invite.status !== "pending") {
      return NextResponse.json({ error: "Invite already processed" }, { status: 400 });
    }

    await supabase
      .from("room_invites")
      .update({ status: action === "accept" ? "accepted" : "rejected" })
      .eq("id", invite_id);

    if (action === "accept") {
      const { error: memberError } = await supabase.from("room_members").insert({
        room_id: invite.room_id,
        user_id: user_id,
        role: "reviewer",
        status: "accepted",
      });

      if (memberError) {
        console.error("Error adding member:", memberError);
      }
    }

    return NextResponse.json({ message: `Invite ${action}ed` });
  } catch (error: unknown) {
    console.error("POST invite action error:", error);
    return NextResponse.json({ error: "Failed to process invite" }, { status: 500 });
  }
}
