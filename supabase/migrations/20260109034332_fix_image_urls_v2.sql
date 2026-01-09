BEGIN;

UPDATE public.products 
SET image_url = 'https://images.unsplash.com/photo-1609592424109-dd9892f1b177?auto=format&fit=crop&w=1200&q=70'
WHERE image_url LIKE '%photo-1609091839311-d536801ff14d%';

UPDATE public.products 
SET image_url = 'https://images.unsplash.com/photo-1584108662319-675c333d4123?auto=format&fit=crop&w=1200&q=70'
WHERE image_url LIKE '%photo-1580302521144-1870fd2269bc%';

UPDATE public.products 
SET image_url = 'https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2?auto=format&fit=crop&w=1200&q=70'
WHERE image_url LIKE '%photo-1520639889313-7272a74b1c73%';

COMMIT;