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

    const { data: reviews, error } = await supabase
      .from("room_reviews")
      .select("*")
      .eq("room_id", id)
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const reviewerIds = reviews?.map((r) => r.reviewer_id) || [];
    const { data: profiles } = await supabase
      .from("user_profiles")
      .select("id, first_name, last_name")
      .in("id", reviewerIds.length > 0 ? reviewerIds : ["no-users"]);

    const reviewsWithProfiles = reviews?.map((r) => ({
      ...r,
      user_profiles: profiles?.find((p) => p.id === r.reviewer_id) || null,
    })) || [];

    return NextResponse.json({ reviews: reviewsWithProfiles });
  } catch (error: unknown) {
    console.error("GET room reviews error:", error);
    return NextResponse.json({ reviews: [] });
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { reviewer_id, rating, comment, line_number, suggestion } = await req.json();

    if (!reviewer_id || !rating || !comment) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    if (rating < 1 || rating > 5) {
      return NextResponse.json({ error: "Rating must be between 1 and 5" }, { status: 400 });
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey);

    const { count } = await supabase
      .from("room_members")
      .select("*", { count: "exact", head: true })
      .eq("room_id", id)
      .eq("user_id", reviewer_id);

    if (!count || count === 0) {
      return NextResponse.json({ error: "You must be a room member to review" }, { status: 403 });
    }

    const { data: review, error: reviewError } = await supabase
      .from("room_reviews")
      .insert({
        room_id: id,
        reviewer_id,
        rating,
        comment,
        line_number: line_number || null,
        suggestion: suggestion || null,
      })
      .select()
      .single();

    if (reviewError) {
      return NextResponse.json({ error: reviewError.message }, { status: 500 });
    }

    const { data: reviewerProfile } = await supabase
      .from("user_profiles")
      .select("xp_points, level")
      .eq("id", reviewer_id)
      .single();

    if (reviewerProfile) {
      const newXp = (reviewerProfile.xp_points || 0) + 10;
      const newLevel = Math.floor(newXp / 500) + 1;
      await supabase
        .from("user_profiles")
        .update({ xp_points: newXp, level: newLevel })
        .eq("id", reviewer_id);
    }

    const { data: room } = await supabase
      .from("review_rooms")
      .select("host_id")
      .eq("id", id)
      .single();

    if (room && room.host_id !== reviewer_id) {
      const { data: hostProfile } = await supabase
        .from("user_profiles")
        .select("xp_points, level")
        .eq("id", room.host_id)
        .single();

      if (hostProfile) {
        const newXp = (hostProfile.xp_points || 0) + 3;
        const newLevel = Math.floor(newXp / 500) + 1;
        await supabase
          .from("user_profiles")
          .update({ xp_points: newXp, level: newLevel })
          .eq("id", room.host_id);
      }
    }

    return NextResponse.json({ review }, { status: 201 });
  } catch (error: unknown) {
    console.error("POST room review error:", error);
    const msg = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
