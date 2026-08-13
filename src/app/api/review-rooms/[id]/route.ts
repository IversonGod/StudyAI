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

    const { data: room, error: roomError } = await supabase
      .from("review_rooms")
      .select("*")
      .eq("id", id)
      .single();

    if (roomError || !room) {
      return NextResponse.json({ error: "Room not found" }, { status: 404 });
    }

    const { data: members } = await supabase
      .from("room_members")
      .select("*")
      .eq("room_id", id);

    const memberUserIds = members?.map((m) => m.user_id) || [];
    const { data: memberProfiles } = await supabase
      .from("user_profiles")
      .select("id, first_name, last_name, email")
      .in("id", memberUserIds.length > 0 ? memberUserIds : ["no-users"]);

    const membersWithProfiles = members?.map((m) => ({
      ...m,
      user_profiles: memberProfiles?.find((p) => p.id === m.user_id) || null,
    })) || [];

    const { data: reviews } = await supabase
      .from("room_reviews")
      .select("*")
      .eq("room_id", id)
      .order("created_at", { ascending: false });

    const reviewerIds = reviews?.map((r) => r.reviewer_id) || [];
    const { data: reviewerProfiles } = await supabase
      .from("user_profiles")
      .select("id, first_name, last_name")
      .in("id", reviewerIds.length > 0 ? reviewerIds : ["no-users"]);

    const reviewsWithProfiles = reviews?.map((r) => ({
      ...r,
      user_profiles: reviewerProfiles?.find((p) => p.id === r.reviewer_id) || null,
    })) || [];

    const { data: messages } = await supabase
      .from("room_messages")
      .select("*")
      .eq("room_id", id)
      .order("created_at", { ascending: true })
      .limit(100);

    const senderIds = messages?.map((m) => m.user_id) || [];
    const { data: senderProfiles } = await supabase
      .from("user_profiles")
      .select("id, first_name, last_name")
      .in("id", senderIds.length > 0 ? senderIds : ["no-users"]);

    const messagesWithProfiles = messages?.map((m) => ({
      ...m,
      user_profiles: senderProfiles?.find((p) => p.id === m.user_id) || null,
    })) || [];

    return NextResponse.json({
      room,
      members: membersWithProfiles,
      reviews: reviewsWithProfiles,
      messages: messagesWithProfiles,
    });
  } catch (error: unknown) {
    console.error("GET review-room detail error:", error);
    return NextResponse.json({ error: "Failed to fetch room" }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("user_id");

    if (!userId) {
      return NextResponse.json({ error: "User ID required" }, { status: 400 });
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey);

    const { data: room } = await supabase
      .from("review_rooms")
      .select("host_id")
      .eq("id", id)
      .single();

    if (!room || room.host_id !== userId) {
      return NextResponse.json({ error: "Only host can delete room" }, { status: 403 });
    }

    const { error } = await supabase.from("review_rooms").delete().eq("id", id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ message: "Room deleted" });
  } catch (error: unknown) {
    console.error("DELETE review-room error:", error);
    return NextResponse.json({ error: "Failed to delete room" }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { status, user_id } = await req.json();

    if (!user_id || !status) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey);

    const { data: room } = await supabase
      .from("review_rooms")
      .select("host_id")
      .eq("id", id)
      .single();

    if (!room || room.host_id !== user_id) {
      return NextResponse.json({ error: "Only host can update room" }, { status: 403 });
    }

    const { error } = await supabase
      .from("review_rooms")
      .update({ status })
      .eq("id", id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ message: "Room updated" });
  } catch (error: unknown) {
    console.error("PATCH review-room error:", error);
    return NextResponse.json({ error: "Failed to update room" }, { status: 500 });
  }
}
