-- Quiz and Flashcard System for Code Review Rooms
-- Run this SQL in your Supabase SQL Editor

-- =============================================
-- 1. room_quiz_questions - Quiz questions for a room
-- =============================================
CREATE TABLE IF NOT EXISTS room_quiz_questions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  room_id UUID REFERENCES review_rooms(id) ON DELETE CASCADE,
  question TEXT NOT NULL,
  options JSONB NOT NULL,
  correct_answer TEXT NOT NULL,
  explanation TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- 2. room_quiz_attempts - User quiz scores per room
-- =============================================
CREATE TABLE IF NOT EXISTS room_quiz_attempts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  room_id UUID REFERENCES review_rooms(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  score INTEGER NOT NULL,
  total_questions INTEGER NOT NULL,
  answers JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- 3. flashcards - User-created flashcards
-- =============================================
CREATE TABLE IF NOT EXISTS flashcards (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  room_id UUID REFERENCES review_rooms(id) ON DELETE SET NULL,
  review_id UUID REFERENCES room_reviews(id) ON DELETE SET NULL,
  front TEXT NOT NULL,
  back TEXT NOT NULL,
  difficulty TEXT DEFAULT 'medium' CHECK (difficulty IN ('easy', 'medium', 'hard')),
  next_review TIMESTAMPTZ DEFAULT NOW(),
  review_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- Indexes
-- =============================================
CREATE INDEX IF NOT EXISTS idx_quiz_questions_room ON room_quiz_questions(room_id);
CREATE INDEX IF NOT EXISTS idx_quiz_attempts_room ON room_quiz_attempts(room_id);
CREATE INDEX IF NOT EXISTS idx_quiz_attempts_user ON room_quiz_attempts(user_id);
CREATE INDEX IF NOT EXISTS idx_flashcards_user ON flashcards(user_id);
CREATE INDEX IF NOT EXISTS idx_flashcards_room ON flashcards(room_id);
