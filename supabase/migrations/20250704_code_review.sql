-- Peer Code Review Room System
-- Run this SQL in your Supabase SQL Editor to create the required tables

-- =============================================
-- 1. review_rooms - The review room itself
-- =============================================
CREATE TABLE IF NOT EXISTS review_rooms (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  host_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  language TEXT NOT NULL,
  code_content TEXT NOT NULL,
  ai_analysis JSONB,
  status TEXT DEFAULT 'open' CHECK (status IN ('open', 'closed')),
  visibility TEXT DEFAULT 'invite_only' CHECK (visibility IN ('invite_only', 'public')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- 2. room_members - Invited users to rooms
-- =============================================
CREATE TABLE IF NOT EXISTS room_members (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  room_id UUID REFERENCES review_rooms(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT DEFAULT 'reviewer' CHECK (role IN ('host', 'reviewer', 'viewer')),
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(room_id, user_id)
);

-- =============================================
-- 3. room_reviews - Reviews within a room
-- =============================================
CREATE TABLE IF NOT EXISTS room_reviews (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  room_id UUID REFERENCES review_rooms(id) ON DELETE CASCADE,
  reviewer_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  comment TEXT NOT NULL,
  line_number INTEGER,
  suggestion TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- 4. room_messages - Discussion chat in rooms
-- =============================================
CREATE TABLE IF NOT EXISTS room_messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  room_id UUID REFERENCES review_rooms(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- 5. room_votes - Upvote/downvote on reviews
-- =============================================
CREATE TABLE IF NOT EXISTS room_votes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  review_id UUID REFERENCES room_reviews(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  vote_type TEXT CHECK (vote_type IN ('upvote', 'downvote')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(review_id, user_id)
);

-- =============================================
-- Indexes for performance
-- =============================================
CREATE INDEX IF NOT EXISTS idx_review_rooms_host_id ON review_rooms(host_id);
CREATE INDEX IF NOT EXISTS idx_review_rooms_status ON review_rooms(status);
CREATE INDEX IF NOT EXISTS idx_review_rooms_visibility ON review_rooms(visibility);
CREATE INDEX IF NOT EXISTS idx_review_rooms_created_at ON review_rooms(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_room_members_room_id ON room_members(room_id);
CREATE INDEX IF NOT EXISTS idx_room_members_user_id ON room_members(user_id);

CREATE INDEX IF NOT EXISTS idx_room_reviews_room_id ON room_reviews(room_id);
CREATE INDEX IF NOT EXISTS idx_room_reviews_reviewer_id ON room_reviews(reviewer_id);

CREATE INDEX IF NOT EXISTS idx_room_messages_room_id ON room_messages(room_id);
CREATE INDEX IF NOT EXISTS idx_room_messages_created_at ON room_messages(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_room_votes_review_id ON room_votes(review_id);
CREATE INDEX IF NOT EXISTS idx_room_votes_user_id ON room_votes(user_id);

-- =============================================
-- Row Level Security (RLS) policies
-- =============================================
ALTER TABLE review_rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE room_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE room_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE room_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE room_votes ENABLE ROW LEVEL SECURITY;

-- review_rooms: Anyone can read public rooms, only host can update/delete
CREATE POLICY "Public rooms are viewable by everyone" ON review_rooms
  FOR SELECT USING (visibility = 'public' OR host_id = auth.uid());

CREATE POLICY "Users can create rooms" ON review_rooms
  FOR INSERT WITH CHECK (auth.uid() = host_id);

CREATE POLICY "Host can update their rooms" ON review_rooms
  FOR UPDATE USING (auth.uid() = host_id);

CREATE POLICY "Host can delete their rooms" ON review_rooms
  FOR DELETE USING (auth.uid() = host_id);

-- room_members: Members can view, host can manage
CREATE POLICY "Room members can view members" ON room_members
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM room_members rm
      WHERE rm.room_id = room_members.room_id AND rm.user_id = auth.uid()
    )
  );

CREATE POLICY "Host can add members" ON room_members
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM review_rooms r
      WHERE r.id = room_members.room_id AND r.host_id = auth.uid()
    )
  );

CREATE POLICY "Host can remove members" ON room_members
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM review_rooms r
      WHERE r.id = room_members.room_id AND r.host_id = auth.uid()
    )
  );

-- room_reviews: Members can view and create
CREATE POLICY "Room members can view reviews" ON room_reviews
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM room_members rm
      WHERE rm.room_id = room_reviews.room_id AND rm.user_id = auth.uid()
    )
  );

CREATE POLICY "Members can create reviews" ON room_reviews
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM room_members rm
      WHERE rm.room_id = room_reviews.room_id AND rm.user_id = auth.uid()
    )
    AND auth.uid() = reviewer_id
  );

-- room_messages: Members can view and create
CREATE POLICY "Room members can view messages" ON room_messages
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM room_members rm
      WHERE rm.room_id = room_messages.room_id AND rm.user_id = auth.uid()
    )
  );

CREATE POLICY "Members can send messages" ON room_messages
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM room_members rm
      WHERE rm.room_id = room_messages.room_id AND rm.user_id = auth.uid()
    )
    AND auth.uid() = user_id
  );

-- room_votes: Authenticated users can manage their votes
CREATE POLICY "Users can view votes" ON room_votes
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can insert votes" ON room_votes
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their votes" ON room_votes
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their votes" ON room_votes
  FOR DELETE USING (auth.uid() = user_id);

-- =============================================
-- Functions to auto-update review_count
-- =============================================
CREATE OR REPLACE FUNCTION update_room_review_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    -- Could add a review_count column to review_rooms if needed
    NULL;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
