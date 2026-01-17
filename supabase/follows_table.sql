-- Create follows table
CREATE TABLE IF NOT EXISTS follows (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  follower_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  followed_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  UNIQUE(follower_id, followed_id)
);

-- Enable RLS
ALTER TABLE follows ENABLE ROW LEVEL SECURITY;

-- Follows policies
DROP POLICY IF EXISTS "Follows are viewable by everyone." ON follows;
CREATE POLICY "Follows are viewable by everyone." ON follows FOR SELECT USING (true);

DROP POLICY IF EXISTS "Users can follow others." ON follows;
CREATE POLICY "Users can follow others." ON follows FOR INSERT WITH CHECK (auth.uid() = follower_id);

DROP POLICY IF EXISTS "Users can unfollow others." ON follows;
CREATE POLICY "Users can unfollow others." ON follows FOR DELETE USING (auth.uid() = follower_id);
