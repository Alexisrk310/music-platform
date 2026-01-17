-- Create a function to set a user as ADMIN by email
-- This needs to be run in the Supabase SQL Editor
DO $$
DECLARE
    target_user_id UUID;
    current_role TEXT;
BEGIN
    -- 1. Find the UUID of the user with the specified email (case-insensitive)
    SELECT id INTO target_user_id 
    FROM auth.users 
    WHERE lower(email) = lower('alexisrk310@gmail.com');

    -- 2. If user exists, update their role in the profiles table
    IF target_user_id IS NOT NULL THEN
        UPDATE public.profiles 
        SET role = 'ADMIN' 
        WHERE id = target_user_id;

        -- 3. Also update the raw_user_meta_data in the auth.users table for consistency
        UPDATE auth.users
        SET raw_user_meta_data = jsonb_set(
            COALESCE(raw_user_meta_data, '{}'::jsonb),
            '{role}',
            '"ADMIN"'
        )
        WHERE id = target_user_id;
        
        RAISE NOTICE '¡Éxito! El usuario % (ID: %) ahora es ADMIN.', 'alexisrk310@gmail.com', target_user_id;
    ELSE
        RAISE EXCEPTION 'Error: No se encontró ningún usuario con el correo %. Asegúrate de que es el correo exacto con el que iniciaste sesión.', 'alexisrk310@gmail.com';
    END IF;
END $$;

-- Query de verificación complementaria (ejecútala junto con lo anterior)
SELECT p.id, p.full_name, p.role, u.email
FROM public.profiles p
JOIN auth.users u ON p.id = u.id
WHERE lower(u.email) = lower('alexisrk310@gmail.com');
