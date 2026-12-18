import { describe, expect, it } from 'vitest';
import { ADMIN_NAV, isCurrentSection, visibleNav } from './nav';

const keys = (permissions: readonly string[] | null) =>
  visibleNav(permissions).map((group) => [group.key, group.sections.map((s) => s.key)]);

describe('visibleNav', () => {
  it('shows every link while the permissions are not known', () => {
    expect(visibleNav(null)).toEqual(ADMIN_NAV);
  });

  it('leaves out links the staff member may not open, and groups left empty', () => {
    expect(keys([])).toEqual([
      ['overview', ['overview']],
      ['academics', ['classes', 'doubts']],
    ]);
  });

  it('shows a link once its permission is held', () => {
    expect(keys(['student.view'])).toEqual([
      ['overview', ['overview']],
      ['people', ['students']],
      ['academics', ['classes', 'doubts']],
    ]);
    expect(keys(['student.view', 'payment.view']).map(([group]) => group)).toEqual([
      'overview',
      'people',
      'academics',
      'money',
    ]);
  });

  it('checks permission codes, never role names', () => {
    expect(keys(['super_admin']).map(([group]) => group)).toEqual(['overview', 'academics']);
  });
});

describe('isCurrentSection', () => {
  const overview = { key: 'overview', href: '/admin', exact: true } as const;
  const students = { key: 'students', href: '/admin/students' } as const;

  it('matches the overview only on its own page', () => {
    expect(isCurrentSection('/admin', overview)).toBe(true);
    expect(isCurrentSection('/admin/students', overview)).toBe(false);
  });

  it('matches a section and the pages under it, not look-alike paths', () => {
    expect(isCurrentSection('/admin/students', students)).toBe(true);
    expect(isCurrentSection('/admin/students/abc', students)).toBe(true);
    expect(isCurrentSection('/admin/students-old', students)).toBe(false);
  });
});
