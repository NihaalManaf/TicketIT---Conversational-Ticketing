-- Migration script to add telegram_bot_token column to organisers table
-- Run this directly in your PostgreSQL database

DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='organisers' AND column_name='telegram_bot_token') THEN
        ALTER TABLE organisers ADD COLUMN telegram_bot_token VARCHAR(255);
        RAISE NOTICE 'Added telegram_bot_token column';
    ELSE
        RAISE NOTICE 'Column telegram_bot_token already exists';
    END IF;
END $$;

