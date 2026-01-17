-- Add missing 'description' column to songs table if it doesn't exist
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='songs' AND column_name='description') THEN
        ALTER TABLE songs ADD COLUMN description TEXT;
    END IF;
END $$;

-- Add missing 'status' column to albums table if it doesn't exist
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='albums' AND column_name='status') THEN
        ALTER TABLE albums ADD COLUMN status TEXT DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED'));
    END IF;
END $$;

-- Verify 'credits' and 'genre' columns in songs
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='songs' AND column_name='credits') THEN
        ALTER TABLE songs ADD COLUMN credits TEXT;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='songs' AND column_name='genre') THEN
        ALTER TABLE songs ADD COLUMN genre TEXT;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='songs' AND column_name='status') THEN
        ALTER TABLE songs ADD COLUMN status TEXT DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED'));
    END IF;
END $$;

-- Notify PostgREST to reload schema cache
NOTIFY pgrst, 'reload schema';
