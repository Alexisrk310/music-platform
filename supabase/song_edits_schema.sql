-- Create song_edits table
CREATE TABLE IF NOT EXISTS song_edits (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  song_id UUID REFERENCES songs(id) ON DELETE CASCADE NOT NULL,
  artist_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  payload JSONB NOT NULL,
  status TEXT DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
  moderation_note TEXT
);

-- Enable RLS
ALTER TABLE song_edits ENABLE ROW LEVEL SECURITY;

-- Policies for song_edits
DROP POLICY IF EXISTS "Artists can insert own edits" ON song_edits;
CREATE POLICY "Artists can insert own edits" ON song_edits FOR INSERT WITH CHECK (auth.uid() = artist_id);

DROP POLICY IF EXISTS "Artists can view own edits" ON song_edits;
CREATE POLICY "Artists can view own edits" ON song_edits FOR SELECT USING (auth.uid() = artist_id);

DROP POLICY IF EXISTS "Artists can delete own pending edits" ON song_edits;
CREATE POLICY "Artists can delete own pending edits" ON song_edits FOR DELETE USING (auth.uid() = artist_id AND status = 'PENDING');

DROP POLICY IF EXISTS "Admins can view all edits" ON song_edits;
CREATE POLICY "Admins can view all edits" ON song_edits FOR SELECT USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'ADMIN')
);

DROP POLICY IF EXISTS "Admins can update edits" ON song_edits;
CREATE POLICY "Admins can update edits" ON song_edits FOR UPDATE USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'ADMIN')
);

-- Function to approve a song edit
CREATE OR REPLACE FUNCTION approve_song_edit(edit_id UUID)
RETURNS VOID AS $$
DECLARE
  v_edit RECORD;
BEGIN
  -- Fetch the edit record
  SELECT * INTO v_edit FROM song_edits WHERE id = edit_id;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Edit not found';
  END IF;

  IF v_edit.status != 'PENDING' THEN
    RAISE EXCEPTION 'Edit is not pending';
  END IF;

  -- Update the songs table with values from the payload
  UPDATE songs
  SET
    title = COALESCE((v_edit.payload->>'title'), title),
    cover_url = COALESCE((v_edit.payload->>'cover_url'), cover_url),
    description = COALESCE((v_edit.payload->>'description'), description),
    credits = COALESCE((v_edit.payload->>'credits'), credits),
    genre = COALESCE((v_edit.payload->>'genre'), genre)
  WHERE id = v_edit.song_id;

  -- Mark the edit as approved
  UPDATE song_edits SET status = 'APPROVED' WHERE id = edit_id;
  
  -- Optionally reject/cleanup other pending edits for this song? 
  -- For now, let's leave them.
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant permissions (if needed, though RLS should handle it, explicit grants for functions sometimes needed)
GRANT EXECUTE ON FUNCTION approve_song_edit TO authenticated;
GRANT EXECUTE ON FUNCTION approve_song_edit TO service_role;
