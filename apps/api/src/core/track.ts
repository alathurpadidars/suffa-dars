import type { Track } from '@suffa/contracts/common';
import { inArray, type SQL } from 'drizzle-orm';
import type { PgColumn } from 'drizzle-orm/pg-core';
import { ApiProblem } from './errors';
import { hasPermission, type RequestUser } from './permissions';

/**
 * Women's-track privacy (AGENTS.md rule 6). Staff without `women_track.view`
 * never receive a women's-track student, payment or doubt: lists leave them out,
 * a request by id answers 404 (not 403, so it does not even confirm the record
 * exists), and creating one is refused. Rows whose track is not known yet (no
 * gender) are treated like women's-track rows: hidden unless permitted.
 */

/** The tracks `user` may see in staff views. */
export function visibleTracks(user: RequestUser | null): Track[] {
  return hasPermission(user, 'women_track.view') ? ['men', 'women'] : ['men'];
}

/**
 * The WHERE condition every repository adds to a staff query on rows with a
 * track column. Returns undefined when everything is visible.
 *   db.select().from(users).where(and(..., trackFilter(users.track, user)))
 */
export function trackFilter(column: PgColumn, user: RequestUser | null): SQL | undefined {
  if (hasPermission(user, 'women_track.view')) return undefined;
  return inArray(column, visibleTracks(user));
}

/** For one record fetched by id: 404 when its track is hidden from `user`. */
export function assertTrackVisible(user: RequestUser | null, track: Track | null) {
  if (hasPermission(user, 'women_track.view')) return;
  if (track === null || !visibleTracks(user).includes(track)) {
    throw ApiProblem.notFound();
  }
}
