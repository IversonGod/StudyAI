-- Fix RLS policies for code review tables
-- The API routes use the anon key (no user session), so auth.uid() is null
-- We need to disable RLS since the API handles authorization itself

-- Disable RLS on code review tables (API routes handle auth)
ALTER TABLE review_rooms DISABLE ROW LEVEL SECURITY;
ALTER TABLE room_members DISABLE ROW LEVEL SECURITY;
ALTER TABLE room_reviews DISABLE ROW LEVEL SECURITY;
ALTER TABLE room_messages DISABLE ROW LEVEL SECURITY;
ALTER TABLE room_votes DISABLE ROW LEVEL SECURITY;
