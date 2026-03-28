import { eq } from 'drizzle-orm';
import { db } from '../../db/client.js';
import { categories } from '../../db/schema.js';
export const categoryRepository = {
    async list() {
        return db.select().from(categories).orderBy(categories.name);
    },
    async findById(id) {
        const [row] = await db.select().from(categories).where(eq(categories.id, id)).limit(1);
        return row ?? null;
    },
    async findBySlug(slug) {
        const [row] = await db.select().from(categories).where(eq(categories.slug, slug)).limit(1);
        return row ?? null;
    },
    async create(data) {
        const [row] = await db.insert(categories).values(data).returning();
        return row;
    },
    async update(id, data) {
        const [row] = await db.update(categories)
            .set({ ...data, updatedAt: new Date() })
            .where(eq(categories.id, id))
            .returning();
        return row ?? null;
    },
    async delete(id) {
        await db.delete(categories).where(eq(categories.id, id));
    },
};
//# sourceMappingURL=category.repository.js.map