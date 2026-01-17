-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  username TEXT UNIQUE,
  full_name TEXT,
  avatar_url TEXT,
  role TEXT DEFAULT 'USER' CHECK (role IN ('ADMIN', 'ARTIST', 'USER')),
  bio TEXT
);

-- Create albums table
CREATE TABLE IF NOT EXISTS albums (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  title TEXT NOT NULL,
  cover_url TEXT,
  artist_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  description TEXT
);

-- Create songs table
CREATE TABLE IF NOT EXISTS songs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  title TEXT NOT NULL,
  audio_url TEXT NOT NULL,
  cover_url TEXT,
  artist_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  album_id UUID REFERENCES albums(id) ON DELETE SET NULL,
  duration INTEGER, -- in seconds
  credits TEXT,
  genre TEXT,
  description TEXT,
  plays_count INTEGER DEFAULT 0,
  status TEXT DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED'))
);

-- Create likes table
CREATE TABLE IF NOT EXISTS likes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  song_id UUID REFERENCES songs(id) ON DELETE CASCADE NOT NULL,
  UNIQUE(user_id, song_id)
);

-- Create comments table
CREATE TABLE IF NOT EXISTS comments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  song_id UUID REFERENCES songs(id) ON DELETE CASCADE NOT NULL,
  content TEXT NOT NULL,
  timestamp INTEGER -- seconds into the song
);

-- Set up Row Level Security (RLS)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE albums ENABLE ROW LEVEL SECURITY;
ALTER TABLE songs ENABLE ROW LEVEL SECURITY;
ALTER TABLE likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;

-- Profiles policies
DROP POLICY IF EXISTS "Public profiles are viewable by everyone." ON profiles;
CREATE POLICY "Public profiles are viewable by everyone." ON profiles FOR SELECT USING (true);

DROP POLICY IF EXISTS "Users can insert their own profile." ON profiles;
CREATE POLICY "Users can insert their own profile." ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile." ON profiles;
CREATE POLICY "Users can update own profile." ON profiles FOR UPDATE USING (
  auth.uid() = id OR 
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'ADMIN')
);

-- Songs policies
DROP POLICY IF EXISTS "Songs are viewable by everyone if approved." ON songs;
CREATE POLICY "Songs are viewable by everyone if approved." ON songs FOR SELECT USING (
  status = 'APPROVED' OR 
  artist_id = auth.uid() OR 
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'ADMIN')
);
DROP POLICY IF EXISTS "Artists can insert songs." ON songs;
CREATE POLICY "Artists can insert songs." ON songs FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() AND (role = 'ARTIST' OR role = 'ADMIN')
  )
);
DROP POLICY IF EXISTS "Artists can update/delete own songs." ON songs;
CREATE POLICY "Artists can update/delete own songs." ON songs FOR ALL USING (
  artist_id = auth.uid() OR 
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'ADMIN')
);

-- Albums policies
DROP POLICY IF EXISTS "Albums are viewable by everyone." ON albums;
CREATE POLICY "Albums are viewable by everyone." ON albums FOR SELECT USING (true);
DROP POLICY IF EXISTS "Artists can create albums." ON albums;
CREATE POLICY "Artists can create albums." ON albums FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() AND (role = 'ARTIST' OR role = 'ADMIN')
  )
);
DROP POLICY IF EXISTS "Artists can update/delete own albums." ON albums;
CREATE POLICY "Artists can update/delete own albums." ON albums FOR ALL USING (
  artist_id = auth.uid() OR 
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'ADMIN')
);

-- Likes policies
DROP POLICY IF EXISTS "Likes are viewable by everyone." ON likes;
CREATE POLICY "Likes are viewable by everyone." ON likes FOR SELECT USING (true);
DROP POLICY IF EXISTS "Users can toggle likes." ON likes;
CREATE POLICY "Users can toggle likes." ON likes FOR ALL USING (auth.uid() = user_id);

-- Comments policies
DROP POLICY IF EXISTS "Comments are viewable by everyone." ON comments;
CREATE POLICY "Comments are viewable by everyone." ON comments FOR SELECT USING (true);
DROP POLICY IF EXISTS "Users can post comments." ON comments;
CREATE POLICY "Users can post comments." ON comments FOR INSERT WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can delete own comments." ON comments;
CREATE POLICY "Users can delete own comments." ON comments FOR DELETE USING (
  auth.uid() = user_id OR 
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'ADMIN')
);

-- Playlists table
CREATE TABLE IF NOT EXISTS playlists (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  title TEXT NOT NULL,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  cover_url TEXT,
  description TEXT
);

-- Playlist Songs junction table
CREATE TABLE IF NOT EXISTS playlist_songs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  playlist_id UUID REFERENCES playlists(id) ON DELETE CASCADE NOT NULL,
  song_id UUID REFERENCES songs(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(playlist_id, song_id)
);

-- Enable RLS
ALTER TABLE playlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE playlist_songs ENABLE ROW LEVEL SECURITY;

-- Playlists policies
DROP POLICY IF EXISTS "Playlists are viewable by owner." ON playlists;
CREATE POLICY "Playlists are viewable by owner." ON playlists FOR SELECT USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can create playlists." ON playlists;
CREATE POLICY "Users can create playlists." ON playlists FOR INSERT WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can update/delete own playlists." ON playlists;
CREATE POLICY "Users can update/delete own playlists." ON playlists FOR ALL USING (auth.uid() = user_id);

-- Playlist Songs policies
DROP POLICY IF EXISTS "Playlist songs are viewable by owner." ON playlist_songs;
CREATE POLICY "Playlist songs are viewable by owner." ON playlist_songs FOR SELECT USING (
  EXISTS (SELECT 1 FROM playlists WHERE id = playlist_id AND user_id = auth.uid())
);
DROP POLICY IF EXISTS "Users can add songs to own playlists." ON playlist_songs;
CREATE POLICY "Users can add songs to own playlists." ON playlist_songs FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM playlists WHERE id = playlist_id AND user_id = auth.uid())
);
DROP POLICY IF EXISTS "Users can remove songs from own playlists." ON playlist_songs;
CREATE POLICY "Users can remove songs from own playlists." ON playlist_songs FOR DELETE USING (
  EXISTS (SELECT 1 FROM playlists WHERE id = playlist_id AND user_id = auth.uid())
);

-- Trigger function to handle new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, username, role)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'username',
    COALESCE(NEW.raw_user_meta_data->>'role', 'USER')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to call the function after a row is inserted into auth.users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
