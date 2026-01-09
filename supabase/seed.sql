BEGIN;

-- Seed profiles
INSERT INTO public.profiles (id, full_name, avatar_url, updated_at, mobile_number) VALUES ('8c78ca9a-c08c-476d-a27b-03f8df696cf9', NULL, NULL, '2026-01-09T05:22:39.282782+00:00', NULL) ON CONFLICT (id) DO NOTHING;
INSERT INTO public.profiles (id, full_name, avatar_url, updated_at, mobile_number) VALUES ('52690ceb-4248-45aa-ac21-3c96845cbfbe', NULL, NULL, '2026-01-09T05:23:00.389803+00:00', NULL) ON CONFLICT (id) DO NOTHING;
INSERT INTO public.profiles (id, full_name, avatar_url, updated_at, mobile_number) VALUES ('45a930d8-25b7-4a78-aaa0-af578e70c9bf', NULL, NULL, '2026-01-09T06:43:03.490991+00:00', NULL) ON CONFLICT (id) DO NOTHING;

COMMIT;