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
    const pendingOnly = req.nextUrl.searchParams.get("pending") === "true";
    const supabase = createClient(supabaseUrl, supabaseAnonKey);

    const { data: members, error } = await supabase
      .from("room_members")
      .select("*")
      .eq("room_id", id)
      .eq("status", "accepted");

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const memberUserIds = members?.map((m) => m.user_id) || [];
    const { data: profiles } = await supabase
      .from("user_profiles")
      .select("id, first_name, last_name, email")
      .in("id", memberUserIds.length > 0 ? memberUserIds : ["no-users"]);

    const membersWithProfiles = members?.map((m) => ({
      ...m,
      user_profiles: profiles?.find((p) => p.id === m.user_id) || null,
    })) || [];

    let pendingInvites: unknown[] = [];
    if (pendingOnly) {
      const { data: invites } = await supabase
        .from("room_invites")
        .select("*")
        .eq("room_id", id)
        .eq("status", "pending");

      const inviteeIds = invites?.map((i) => i.invitee_id) || [];
      const { data: inviteeProfiles } = await supabase
        .from("user_profiles")
        .select("id, first_name, last_name, email")
        .in("id", inviteeIds.length > 0 ? inviteeIds : ["no-users"]);

      pendingInvites = invites?.map((inv) => ({
        ...inv,
        user_profiles: inviteeProfiles?.find((p) => p.id === inv.invitee_id) || null,
      })) || [];
    }

    return NextResponse.json({ members: membersWithProfiles, pending_invites: pendingInvites });
  } catch (error: unknown) {
    console.error("GET room members error:", error);
    return NextResponse.json({ members: [], pending_invites: [] });
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { user_id, host_id, email } = await req.json();

    if (!user_id || !host_id) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey);

    const { data: room } = await supabase
      .from("review_rooms")
      .select("host_id")
      .eq("id", id)
      .single();

    if (!room || room.host_id !== host_id) {
      return NextResponse.json({ error: "Only host can invite members" }, { status: 403 });
    }

    const { count: memberCount } = await supabase
      .from("room_members")
      .select("*", { count: "exact", head: true })
      .eq("room_id", id)
      .eq("status", "accepted");

    if (memberCount && memberCount >= 30) {
      return NextResponse.json({ error: "Room has reached the maximum of 30 members" }, { status: 409 });
    }

    const { data: existingInvite } = await supabase
      .from("room_invites")
      .select("id, status")
      .eq("room_id", id)
      .eq("invitee_id", user_id)
      .single();

    if (existingInvite) {
      if (existingInvite.status === "pending") {
        return NextResponse.json({ error: "Invite already pending" }, { status: 409 });
      }
      if (existingInvite.status === "accepted") {
        return NextResponse.json({ error: "User already in room" }, { status: 409 });
      }
    }

    const { data: existingMember } = await supabase
      .from("room_members")
      .select("id")
      .eq("room_id", id)
      .eq("user_id", user_id)
      .single();

    if (existingMember) {
      return NextResponse.json({ error: "User already in room" }, { status: 409 });
    }

    const { error: inviteError } = await supabase.from("room_invites").insert({
      room_id: id,
      inviter_id: host_id,
      invitee_id: user_id,
      status: "pending",
    });

    if (inviteError) {
      return NextResponse.json({ error: inviteError.message }, { status: 500 });
    }

    return NextResponse.json({ message: "Invite sent" }, { status: 201 });
  } catch (error: unknown) {
    console.error("POST room member error:", error);
    return NextResponse.json({ error: "Failed to invite member" }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { user_id, host_id } = await req.json();

    if (!user_id || !host_id) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey);

    const { data: room } = await supabase
      .from("review_rooms")
      .select("host_id")
      .eq("id", id)
      .single();

    if (!room || room.host_id !== host_id) {
      return NextResponse.json({ error: "Only host can remove members" }, { status: 403 });
    }

    await supabase
      .from("room_members")
      .delete()
      .eq("room_id", id)
      .eq("user_id", user_id);

    await supabase
      .from("room_invites")
      .delete()
      .eq("room_id", id)
      .eq("invitee_id", user_id);

    return NextResponse.json({ message: "Member removed" });
  } catch (error: unknown) {
    console.error("DELETE room member error:", error);
    return NextResponse.json({ error: "Failed to remove member" }, { status: 500 });
  }
}
