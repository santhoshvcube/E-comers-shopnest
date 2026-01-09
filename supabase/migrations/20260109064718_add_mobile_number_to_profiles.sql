BEGIN;

-- Add mobile_number to profiles table
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS mobile_number TEXT;

-- Update handle_new_user function to include mobile_number
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, full_name, avatar_url, mobile_number)
    VALUES (
        new.id, 
        new.raw_user_meta_data->>'full_name', 
        new.raw_user_meta_data->>'avatar_url',
        new.raw_user_meta_data->>'mobile_number'
    );
    RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

COMMIT;
