-- Drop flashcards table and indexes
-- This migration removes the code flashcards feature

DROP TABLE IF EXISTS flashcards;

DROP INDEX IF EXISTS idx_flashcards_user;
DROP INDEX IF EXISTS idx_flashcards_room;
