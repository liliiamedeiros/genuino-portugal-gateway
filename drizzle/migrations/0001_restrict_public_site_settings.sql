DROP POLICY "Anyone can view site settings" ON public.site_settings;
DROP POLICY "Admins and editors can manage site settings" ON public.site_settings;
CREATE POLICY "Visitors can read public portfolio settings" ON public.site_settings
FOR SELECT TO anon
USING (category = 'portfolio' AND key IN ('projects_per_page', 'default_sort'));
CREATE POLICY "Signed-in users can read permitted site settings" ON public.site_settings
FOR SELECT TO authenticated
USING ((category = 'portfolio' AND key IN ('projects_per_page', 'default_sort')) OR (select public.has_role((select auth.uid()), 'admin')) OR (select public.has_role((select auth.uid()), 'editor')));
CREATE POLICY "Admins and editors can insert site settings" ON public.site_settings
FOR INSERT TO authenticated
WITH CHECK ((select public.has_role((select auth.uid()), 'admin')) OR (select public.has_role((select auth.uid()), 'editor')));
CREATE POLICY "Admins and editors can update site settings" ON public.site_settings
FOR UPDATE TO authenticated
USING ((select public.has_role((select auth.uid()), 'admin')) OR (select public.has_role((select auth.uid()), 'editor')))
WITH CHECK ((select public.has_role((select auth.uid()), 'admin')) OR (select public.has_role((select auth.uid()), 'editor')));
CREATE POLICY "Admins and editors can delete site settings" ON public.site_settings
FOR DELETE TO authenticated
USING ((select public.has_role((select auth.uid()), 'admin')) OR (select public.has_role((select auth.uid()), 'editor')));
COMMENT ON POLICY "Visitors can read public portfolio settings" ON public.site_settings IS 'Only the two settings consumed by the public portfolio are public; other current and future settings remain restricted.';