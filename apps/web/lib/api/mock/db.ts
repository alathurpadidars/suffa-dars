import { ApiError } from '../api-error';
import { type SampleData, sampleData } from './sample-data';

// ---------------------------------------------------------------------------
// DEVELOPMENT-ONLY stand-in for the API's database. One JSON document in the
// browser's localStorage, shared by every mock adapter: a class published in admin
// appears on the website, a doubt asked by a student appears in admin.
// Delete the whole mock folder once the API serves these endpoints (apps/web/README.md).
// ---------------------------------------------------------------------------

/** The part of the Web Storage API the mock needs (localStorage, or a Map in tests). */
export type KeyValueStorage = Pick<Storage, 'getItem' | 'setItem'>;

export const MOCK_STORAGE_KEY = 'suffa.dev.mock-db.v2';

/** Code of the error the mock throws when "make saving fail" is switched on. */
export const MOCK_SAVE_FAILED = 'MOCK_SAVE_FAILED';

export type MockSession = {
  /** The signed-in student, or null. */
  studentId: string | null;
  /** A code was "sent" and not yet entered. */
  challenge: { id: string; phone: string | null; email: string | null } | null;
  /** The code was right but the account is new: the profile step comes next. */
  newAccount: { phone: string | null; email: string | null } | null;
};

export type MockState = SampleData & {
  version: 2;
  session: MockSession;
  /** The development staff member may see women's-track data (women_track.view). */
  staffCanSeeWomenTrack: boolean;
  failSaves: boolean;
};

export type MockOptions = {
  storage: KeyValueStorage;
  /** Delay for every call, so loading and saving states are visible while developing. */
  latencyMs?: number;
  now?: () => Date;
  newId?: () => string;
};

export type MockDb = {
  read(): MockState;
  /** Change the state and save it. Nothing is saved if `change` throws. */
  update<T>(change: (state: MockState) => T): T;
  /** Wait like a network call would. */
  settle(): Promise<void>;
  /** Throw the simulated failure if "make saving fail" is on. Call before saving. */
  assertSavesWork(): void;
  now(): Date;
  newId(): string;
};

export function emptySession(): MockSession {
  return { studentId: null, challenge: null, newAccount: null };
}

export function freshState(now: Date): MockState {
  return {
    version: 2,
    ...sampleData(now),
    session: emptySession(),
    staffCanSeeWomenTrack: true,
    failSaves: false,
  };
}

export function createMockDb(options: MockOptions): MockDb {
  const {
    storage,
    latencyMs = 0,
    now = () => new Date(),
    newId = () => crypto.randomUUID(),
  } = options;

  function write(state: MockState): void {
    storage.setItem(MOCK_STORAGE_KEY, JSON.stringify(state));
  }

  function read(): MockState {
    const raw = storage.getItem(MOCK_STORAGE_KEY);
    if (raw) {
      try {
        const state = JSON.parse(raw) as MockState;
        if (state.version === 2 && Array.isArray(state.classes)) return state;
      } catch {
        // Unreadable data: start again from the sample data below.
      }
    }
    const fresh = freshState(now());
    write(fresh);
    return fresh;
  }

  return {
    read,
    update(change) {
      const state = structuredClone(read());
      const result = change(state);
      write(state);
      return result;
    },
    settle: () =>
      latencyMs > 0 ? new Promise((resolve) => setTimeout(resolve, latencyMs)) : Promise.resolve(),
    assertSavesWork() {
      if (read().failSaves) {
        throw new ApiError({
          title: 'Saving failed (simulated)',
          status: 503,
          code: MOCK_SAVE_FAILED,
          detail: 'The development mock was asked to make saving fail.',
        });
      }
    },
    now,
    newId,
  };
}

/** The mock's development controls (the yellow banner in admin). */
export function mockControls(db: MockDb) {
  return {
    resetToSampleData() {
      const { session, staffCanSeeWomenTrack, failSaves } = db.read();
      db.update((state) => {
        Object.assign(state, freshState(db.now()), { session, staffCanSeeWomenTrack, failSaves });
      });
    },
    removeAllClasses() {
      db.update((state) => {
        state.classes = [];
        state.doubts = [];
      });
    },
    failSaves: () => db.read().failSaves,
    setFailSaves(on: boolean) {
      db.update((state) => {
        state.failSaves = on;
      });
    },
    staffCanSeeWomenTrack: () => db.read().staffCanSeeWomenTrack,
    setStaffCanSeeWomenTrack(on: boolean) {
      db.update((state) => {
        state.staffCanSeeWomenTrack = on;
      });
    },
  };
}
export type MockControls = ReturnType<typeof mockControls>;
