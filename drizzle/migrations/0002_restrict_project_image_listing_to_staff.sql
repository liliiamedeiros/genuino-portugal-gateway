DROP POLICY "Public can read project image files" ON storage.objects;
ALTER POLICY "Staff can list project-images" ON storage.objects TO authenticated;
COMMENT ON POLICY "Staff can list project-images" ON storage.objects IS 'Only signed-in staff with an existing admin, super_admin or editor role may list project images. Public image URLs remain available through the public bucket.';