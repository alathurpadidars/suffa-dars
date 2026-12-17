import { createMockDb, type MockDb, mockControls } from './db';

let db: MockDb | undefined;

/** The mock database in this browser's localStorage. Browser only, development only. */
export function browserMockDb(): MockDb {
  if (typeof window === 'undefined') {
    throw new Error('The development mock runs in the browser only.');
  }
  db ??= createMockDb({ storage: window.localStorage, latencyMs: 250 });
  return db;
}

/** Controls for the development banner: reset, empty, fail saves, women's-track access. */
export function browserMockControls() {
  return mockControls(browserMockDb());
}
