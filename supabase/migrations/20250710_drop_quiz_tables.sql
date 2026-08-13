-- Drop quiz-related tables, columns, and indexes
-- This migration removes the quiz feature entirely

DROP TABLE IF EXISTS room_quiz_attempts;
DROP TABLE IF EXISTS room_quiz_questions;

-- Drop quiz_score column from user_profiles if it exists
ALTER TABLE user_profiles DROP COLUMN IF EXISTS quiz_score;

-- Drop quiz-related indexes if they exist
DROP INDEX IF EXISTS idx_quiz_questions_room;
DROP INDEX IF EXISTS idx_quiz_attempts_room;
DROP INDEX IF EXISTS idx_quiz_attempts_user;
