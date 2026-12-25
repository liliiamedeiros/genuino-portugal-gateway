import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const migration = readFileSync(
  resolve(process.cwd(), "drizzle/migrations/0000_restrict_audit_log_inserts_to_system.sql"),
  "utf8",
);

describe("audit log insert security migration", () => {
  it("removes direct insert access from visitor and signed-in sessions", () => {
    expect(migration).toMatch(
      /DROP POLICY IF EXISTS "System can insert audit logs" ON public\.audit_access_logs;/,
    );
    expect(migration).toMatch(
      /REVOKE INSERT ON public\.audit_access_logs FROM PUBLIC, anon, authenticated;/,
    );
    const policy = migration.match(
      /CREATE POLICY "System can insert audit logs" ON public\.audit_access_logs\s+FOR INSERT TO ([^;]+);/,
    );
    expect(policy?.[1]).toBe("service_role WITH CHECK (true)");
    expect(migration).not.toMatch(/GRANT INSERT[^;]+TO[^;]*(?:PUBLIC|anon|authenticated)/);
  });

  it("preserves system inserts and does not change audit readers or triggers", () => {
    expect(migration).toMatch(
      /GRANT INSERT ON public\.audit_access_logs TO service_role;/,
    );
    expect(migration).not.toMatch(/(?:DROP|ALTER)\s+(?:FUNCTION|TRIGGER)/i);
    expect(migration).not.toMatch(/REVOKE\s+(?:ALL|SELECT)/i);
    expect(migration).not.toContain('DROP POLICY "Super admins can view audit logs"');
  });
});