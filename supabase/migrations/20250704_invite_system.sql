-- Add invite confirmation system

-- Add status column to room_members (pending = invited, accepted = confirmed)
ALTER TABLE room_members ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'accepted' CHECK (status IN ('pending', 'accepted', 'rejected'));

-- Update existing members to accepted status
UPDATE room_members SET status = 'accepted' WHERE status IS NULL;

-- Create room_invites table for tracking invitations
CREATE TABLE IF NOT EXISTS room_invites (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  room_id UUID REFERENCES review_rooms(id) ON DELETE CASCADE,
  inviter_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  invitee_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(room_id, invitee_id)
);

-- Indexes for room_invites
CREATE INDEX IF NOT EXISTS idx_room_invites_invitee_id ON room_invites(invitee_id);
CREATE INDEX IF NOT EXISTS idx_room_invites_room_id ON room_invites(room_id);
CREATE INDEX IF NOT EXISTS idx_room_invites_status ON room_invites(status);

-- Disable RLS on room_invites
ALTER TABLE room_invites DISABLE ROW LEVEL SECURITY;
