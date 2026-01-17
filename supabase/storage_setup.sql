-- 1. Create storage buckets
-- Note: You might need to run these one by one or via the Supabase Dashboard if the storage schema isn't fully accessible via SQL Editor in some setups.
-- However, these are standard commands for Supabase.

INSERT INTO storage.buckets (id, name, public) 
VALUES ('songs', 'songs', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public) 
VALUES ('covers', 'covers', true)
ON CONFLICT (id) DO NOTHING;

-- 2. Set up RLS Policies for Storage
-- We allow anyone to view files (Public Access) since we used public buckets and getPublicUrl()
DROP POLICY IF EXISTS "Public Access for Songs" ON storage.objects;
CREATE POLICY "Public Access for Songs" ON storage.objects 
FOR SELECT USING (bucket_id = 'songs');

DROP POLICY IF EXISTS "Public Access for Covers" ON storage.objects;
CREATE POLICY "Public Access for Covers" ON storage.objects 
FOR SELECT USING (bucket_id = 'covers');

-- 3. Allow Artists and Admins to upload to their own folder
-- The path structure used in code is: user.id/timestamp.ext
DROP POLICY IF EXISTS "Artists can upload songs" ON storage.objects;
CREATE POLICY "Artists can upload songs" ON storage.objects 
FOR INSERT WITH CHECK (
    bucket_id = 'songs' AND 
    (storage.foldername(name))[1] = auth.uid()::text AND
    EXISTS (
        SELECT 1 FROM public.profiles 
        WHERE id = auth.uid() AND (role = 'ARTIST' OR role = 'ADMIN')
    )
);

DROP POLICY IF EXISTS "Artists can upload covers" ON storage.objects;
CREATE POLICY "Artists can upload covers" ON storage.objects 
FOR INSERT WITH CHECK (
    bucket_id = 'covers' AND 
    (storage.foldername(name))[1] = auth.uid()::text AND
    EXISTS (
        SELECT 1 FROM public.profiles 
        WHERE id = auth.uid() AND (role = 'ARTIST' OR role = 'ADMIN')
    )
);

-- 4. Allow Artists to update/delete their own files
DROP POLICY IF EXISTS "Artists can manage their own songs" ON storage.objects;
CREATE POLICY "Artists can manage their own songs" ON storage.objects 
FOR ALL USING (
    bucket_id = 'songs' AND 
    (storage.foldername(name))[1] = auth.uid()::text
);

DROP POLICY IF EXISTS "Artists can manage their own covers" ON storage.objects;
CREATE POLICY "Artists can manage their own covers" ON storage.objects 
FOR ALL USING (
    bucket_id = 'covers' AND 
    (storage.foldername(name))[1] = auth.uid()::text
);
