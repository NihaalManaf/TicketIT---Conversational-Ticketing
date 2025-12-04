-- Migration script to update events table schema
-- Run this in your PostgreSQL database

-- Add new columns if they don't exist
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='events' AND column_name='end_time') THEN
        ALTER TABLE events ADD COLUMN end_time TIMESTAMPTZ;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='events' AND column_name='location') THEN
        ALTER TABLE events ADD COLUMN location VARCHAR(255);
    END IF;
    
    -- Remove old columns if they exist
    IF EXISTS (SELECT 1 FROM information_schema.columns 
               WHERE table_name='events' AND column_name='is_public') THEN
        ALTER TABLE events DROP COLUMN is_public;
    END IF;
    
    IF EXISTS (SELECT 1 FROM information_schema.columns 
               WHERE table_name='events' AND column_name='city') THEN
        ALTER TABLE events DROP COLUMN city;
    END IF;
END $$;

