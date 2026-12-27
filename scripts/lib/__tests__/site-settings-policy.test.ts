import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const sql = readFileSync(resolve(process.cwd(), 'drizzle/migrations/0001_restrict_public_site_settings.sql'), 'utf8');
const policies = [...sql.matchAll(/CREATE POLICY "([^"]+)" ON public\.site_settings\s+FOR (SELECT|INSERT|UPDATE|DELETE) TO (anon|authenticated)\s+([^;]+);/g)];

describe('site settings access rules', () => {
  it('exposes only the two public portfolio settings to visitors', () => {
    const visitor = policies.filter(p => p[3] === 'anon');
    expect(visitor).toHaveLength(1);
    expect(visitor[0][2]).toBe('SELECT');
    expect(visitor[0][4]).toBe("USING (category = 'portfolio' AND key IN ('projects_per_page', 'default_sort'))");
    expect(sql).toContain('DROP POLICY "Anyone can view site settings"');
    expect(sql).not.toMatch(/USING\s*\(true\)/i);
  });

  it('keeps full management limited to the existing admin and editor roles', () => {
    expect(sql).toContain('DROP POLICY "Admins and editors can manage site settings"');
    const signedIn = policies.filter(p => p[3] === 'authenticated');
    expect(signedIn.map(p => p[2]).sort()).toEqual(['DELETE', 'INSERT', 'SELECT', 'UPDATE']);
    for (const policy of signedIn) {
      expect(policy[4]).toContain("public.has_role((select auth.uid()), 'admin')");
      expect(policy[4]).toContain("public.has_role((select auth.uid()), 'editor')");
      if (policy[2] !== 'SELECT') expect(policy[4]).not.toContain('projects_per_page');
      if (['INSERT', 'UPDATE'].includes(policy[2])) expect(policy[4]).toContain('WITH CHECK');
    }
    expect(signedIn.find(p => p[2] === 'SELECT')?.[4]).toContain("category = 'portfolio' AND key IN ('projects_per_page', 'default_sort')");
  });
});