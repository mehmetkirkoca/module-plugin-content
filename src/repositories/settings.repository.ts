import { eq } from 'drizzle-orm';
import { db } from '../../db/client.js';
import { pluginSettings } from '../../db/schema.js';

export const settingsRepository = {
  async get<T = unknown>(key: string): Promise<T | null> {
    const [row] = await db
      .select()
      .from(pluginSettings)
      .where(eq(pluginSettings.key, key))
      .limit(1);
    return (row?.value ?? null) as T | null;
  },

  async set<T = unknown>(key: string, value: T): Promise<void> {
    await db
      .insert(pluginSettings)
      .values({ key, value: value as never })
      .onConflictDoUpdate({
        target: pluginSettings.key,
        set: { value: value as never, updatedAt: new Date() },
      });
  },

  async getAll<T = Record<string, unknown>>(): Promise<T> {
    const rows = await db.select().from(pluginSettings);
    return Object.fromEntries(rows.map((r) => [r.key, r.value])) as T;
  },
};
