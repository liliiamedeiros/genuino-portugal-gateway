import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const sql = readFileSync(resolve(process.cwd(), 'drizzle/migrations/0002_restrict_project_image_listing_to_staff.sql'), 'utf8');

describe('project image listing security', () => {
  it('removes the rule allowing visitors and ordinary accounts to list all images', () => {
    expect(sql).toContain('DROP POLICY "Public can read project image files" ON storage.objects;');
    expect(sql).toContain('ALTER POLICY "Staff can list project-images" ON storage.objects TO authenticated;');
    expect(sql).not.toMatch(/CREATE POLICY[^;]+TO\s+(?:public|anon)/i);
  });

  it('preserves staff role checks, public image links and all write rules', () => {
    // Changing only the role list preserves the staff policy's existing USING predicate.
    expect(sql).not.toMatch(/ALTER POLICY[^;]+USING/i);
    expect(sql).not.toMatch(/DROP POLICY "(?:Staff can list|Admins and editors|Staff can update)/);
    expect(sql).not.toMatch(/(?:UPDATE|DELETE FROM)\s+storage\.(?:buckets|objects)/i);
    expect(sql).not.toMatch(/(?:REVOKE|GRANT)\s+(?:INSERT|UPDATE|DELETE)/i);
  });
});