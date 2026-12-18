// Events this module sends to other modules (`recording.<past-tense verb>`, src/core/events.ts).

/** A recording finished uploading and can be played (#92 uses it to tell students later). */
export type RecordingReady = {
  recordingId: string;
  lessonId: string;
  format: 'video' | 'audio';
};

declare module '../../core/events' {
  interface DomainEvents {
    'recording.ready': RecordingReady;
  }
}

export const mediaEvents = { ready: 'recording.ready' } as const;
