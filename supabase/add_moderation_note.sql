-- Add 'moderation_note' column to songs table
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='songs' AND column_name='moderation_note') THEN
        ALTER TABLE songs ADD COLUMN moderation_note TEXT;
    END IF;
END $$;

-- Notify PostgREST to reload schema cache
NOTIFY pgrst, 'reload schema';
