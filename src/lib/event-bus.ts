import { randomUUID } from 'node:crypto';
import type { EventBus, EventHandler, EventName, BaseEvent } from '@module-cms/sdk';

type HandlerMap = Map<EventName, EventHandler[]>;

export class PluginEventBus implements EventBus {
  private readonly handlers: HandlerMap = new Map();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private queue: any = null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private worker: any = null;

  constructor(private readonly redisUrl: string) {}

  async initialize(): Promise<void> {
    const { Queue, Worker } = await import('bullmq');
    const connection = this.parseRedisUrl(this.redisUrl);

    this.queue = new Queue('cms-events', { connection });

    this.worker = new Worker(
      'cms-events',
      async (job: { data: { eventName: string; payload: Record<string, unknown>; meta: BaseEvent } }) => {
        const { eventName, payload, meta } = job.data;
        const list = this.handlers.get(eventName) ?? [];
        await Promise.allSettled(list.map((h) => h(payload, meta)));
      },
      { connection },
    );

    this.worker.on('failed', (job: unknown, err: Error) => {
      console.error(`[PluginEventBus] Job failed: ${JSON.stringify(job)}`, err);
    });
  }

  onSync<T extends object>(event: EventName, handler: EventHandler<T>): void {
    this.on(event, handler);
  }

  on<T extends object>(event: EventName, handler: EventHandler<T>): void {
    if (!this.handlers.has(event)) this.handlers.set(event, []);
    this.handlers.get(event)!.push(handler as EventHandler);
  }

  off(event: EventName, handler: EventHandler): void {
    const list = this.handlers.get(event);
    if (!list) return;
    const idx = list.indexOf(handler);
    if (idx !== -1) list.splice(idx, 1);
  }

  async emit<T extends object>(event: EventName, payload: T): Promise<BaseEvent> {
    const meta: BaseEvent = {
      eventId: randomUUID(),
      eventName: event,
      traceId: randomUUID(),
      timestamp: new Date().toISOString(),
      version: 1,
    };
    if (this.queue) {
      await this.queue.add(event, { eventName: event, payload, meta }, {
        attempts: 3,
        backoff: { type: 'exponential', delay: 1000 },
        removeOnComplete: 100,
        removeOnFail: 50,
      });
    }
    return meta;
  }

  async close(): Promise<void> {
    await this.worker?.close();
    await this.queue?.close();
  }

  private parseRedisUrl(url: string) {
    const parsed = new URL(url);
    return {
      host: parsed.hostname,
      port: parseInt(parsed.port || '6379', 10),
      password: parsed.password || undefined,
      db: parseInt(parsed.pathname.slice(1) || '0', 10),
    };
  }
}
