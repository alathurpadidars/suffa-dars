import fp from 'fastify-plugin';

/**
 * What modules tell each other once a change is saved (`<module>.<past-tense
 * verb>`, docs/04-architecture.md). Each module adds its own events to this
 * interface in its events.ts:
 *
 *   declare module '../../core/events' {
 *     interface DomainEvents { 'payment.confirmed': PaymentConfirmed }
 *   }
 *
 * For now the events run in the API itself, after the response: an API
 * restart loses the ones still running. The worker (pg-boss, phase 1 plan)
 * will carry them later, with retries. Handlers must be safe to run twice.
 */
// biome-ignore lint/suspicious/noEmptyInterface: each module adds its events (see above)
export interface DomainEvents {}

export type EventName = keyof DomainEvents;
type Handler<K extends EventName> = (payload: DomainEvents[K]) => Promise<void>;

export interface EventBus {
  /**
   * Call only after the transaction that made the change has committed. The
   * handlers run in the background; a failure is logged, never thrown.
   */
  emit<K extends EventName>(name: K, payload: DomainEvents[K]): void;
  on<K extends EventName>(name: K, handler: Handler<K>): void;
  /** Waits until every handler started so far has finished (tests, shutdown). */
  idle(): Promise<void>;
}

export function createEventBus(log: { error(details: object, message: string): void }): EventBus {
  const handlers = new Map<string, ((payload: unknown) => Promise<void>)[]>();
  const running = new Set<Promise<void>>();
  return {
    on(name, handler) {
      handlers.set(name, [...(handlers.get(name) ?? []), handler as (p: unknown) => Promise<void>]);
    },
    emit(name, payload) {
      for (const handler of handlers.get(name) ?? []) {
        const run: Promise<void> = Promise.resolve()
          .then(() => handler(payload))
          .catch((err: unknown) => log.error({ err, event: name }, 'An event handler failed'))
          .finally(() => running.delete(run));
        running.add(run);
      }
    },
    async idle() {
      while (running.size > 0) await Promise.all([...running]);
    },
  };
}

declare module 'fastify' {
  interface FastifyInstance {
    /** Events between modules (src/core/events.ts). */
    events: EventBus;
  }
}

/** Makes `app.events` available to every module; closing the API waits for running handlers. */
export const eventsPlugin = fp(
  async (app) => {
    const bus = createEventBus(app.log);
    app.decorate('events', bus);
    app.addHook('onClose', async () => {
      await bus.idle();
    });
  },
  { name: 'suffa-events' },
);
