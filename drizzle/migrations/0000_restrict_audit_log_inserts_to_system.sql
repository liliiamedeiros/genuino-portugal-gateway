DROP POLICY IF EXISTS "System can insert audit logs" ON public.audit_access_logs;
CREATE POLICY "System can insert audit logs" ON public.audit_access_logs
FOR INSERT TO service_role WITH CHECK (true);
REVOKE INSERT ON public.audit_access_logs FROM PUBLIC, anon, authenticated;
GRANT INSERT ON public.audit_access_logs TO service_role;
COMMENT ON POLICY "System can insert audit logs" ON public.audit_access_logs IS 'Audit records are created only by trusted system processes; user sessions cannot insert arbitrary audit rows. Security-definer audit triggers retain their existing behavior.';