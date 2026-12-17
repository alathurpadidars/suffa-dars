/**
 * Development never touches production (AGENTS.md rule 10). Every `db:*` command
 * calls this first, and refuses any database that is not on the dev server or on
 * this computer. Change the allowed list only in a reviewed pull request.
 */

/** Names of the dev server on the tailnet, and this computer. */
const DEV_HOSTS = new Set(['localhost', '127.0.0.1', '::1', 'ramshad-pc', 'suffa-dev']);

/** Tailscale addresses are in 100.64.0.0/10; MagicDNS full names end in .ts.net. */
function isTailnetHost(host: string) {
  if (host.endsWith('.ts.net')) return true;
  const parts = host.split('.');
  if (parts.length !== 4 || parts.some((part) => !/^\d{1,3}$/.test(part))) return false;
  const [first, second] = parts.map(Number) as [number, number, number, number];
  return first === 100 && second >= 64 && second <= 127;
}

/** The dev server's database for everyone; never wiped by one person's reset. */
export const SHARED_DATABASE = 'suffa_shared';

export class DevDatabaseGuardError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DevDatabaseGuardError';
  }
}

export type DevDatabase = { host: string; database: string };

/**
 * Checks that `url` points at a development database and returns its host and name.
 * `destructive: true` (db:reset) also refuses the shared database.
 */
export function assertDevDatabase(
  url: string | undefined,
  { destructive = false }: { destructive?: boolean } = {},
): DevDatabase {
  if (!url) {
    throw new DevDatabaseGuardError(
      'DATABASE_URL is not set. Paste your lines from the dev server into the .env at the root of your checkout (see .env.example).',
    );
  }
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new DevDatabaseGuardError('DATABASE_URL is not a valid address.');
  }
  if (parsed.protocol !== 'postgres:' && parsed.protocol !== 'postgresql:') {
    throw new DevDatabaseGuardError('DATABASE_URL must start with postgres://');
  }
  const host = parsed.hostname.replace(/^\[|\]$/g, '').toLowerCase();
  const database = decodeURIComponent(parsed.pathname.replace(/^\//, ''));
  if (!DEV_HOSTS.has(host) && !isTailnetHost(host)) {
    throw new DevDatabaseGuardError(
      `Refusing to use the database on "${host}": the db commands only work on the dev server or this computer (AGENTS.md rule 10).`,
    );
  }
  if (destructive && database === SHARED_DATABASE) {
    throw new DevDatabaseGuardError(
      `Refusing to reset "${SHARED_DATABASE}": everyone uses it. Reset your own database instead.`,
    );
  }
  return { host, database };
}
