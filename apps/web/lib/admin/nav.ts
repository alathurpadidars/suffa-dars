// The super admin's sidebar, grouped as in the approved prototype (design/prototypes/admin:
// Overview, People, Academics, Money, …). Only pages that exist are listed: add a section
// here when its page is built (#39 adds Users, Enrolments and the Audit log).

export type AdminSectionKey = 'overview' | 'students' | 'classes' | 'doubts' | 'payments';
export type AdminGroupKey = 'overview' | 'people' | 'academics' | 'money';

export type AdminSection = {
  key: AdminSectionKey;
  href: string;
  /** Current only on this exact address, not on the pages under it. */
  exact?: boolean;
  /**
   * The permission the page's API needs (@suffa/contracts/staff). Without it the link is
   * left out. Hiding a link is only a courtesy: the API refuses the data itself.
   */
  permission?: string;
};

export type AdminGroup = { key: AdminGroupKey; sections: readonly AdminSection[] };

export const ADMIN_NAV: readonly AdminGroup[] = [
  { key: 'overview', sections: [{ key: 'overview', href: '/admin', exact: true }] },
  {
    key: 'people',
    sections: [{ key: 'students', href: '/admin/students', permission: 'student.view' }],
  },
  {
    key: 'academics',
    // Still on the browser's sample data, with no API permission to check yet.
    sections: [
      { key: 'classes', href: '/admin/classes' },
      { key: 'doubts', href: '/admin/doubts' },
    ],
  },
  {
    key: 'money',
    sections: [{ key: 'payments', href: '/admin/payments', permission: 'payment.view' }],
  },
];

/**
 * The groups and links a staff member sees. `permissions` is null while they are not
 * known (loading, signed out, the API not reachable): then every link shows, and each page
 * says what is wrong. A group with no link left is left out.
 */
export function visibleNav(permissions: readonly string[] | null): AdminGroup[] {
  return ADMIN_NAV.map((group) => ({
    ...group,
    sections: group.sections.filter(
      (section) =>
        permissions === null ||
        section.permission === undefined ||
        permissions.includes(section.permission),
    ),
  })).filter((group) => group.sections.length > 0);
}

/** Whether a link is the page being shown (or, unless `exact`, a page under it). */
export function isCurrentSection(pathname: string, section: AdminSection): boolean {
  if (section.exact) return pathname === section.href;
  return pathname === section.href || pathname.startsWith(`${section.href}/`);
}
