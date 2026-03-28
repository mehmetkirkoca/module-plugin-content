import { userSnapshotRepository } from '../repositories/user-snapshot.repository.js';
export function registerUserHandlers(eventBus) {
    eventBus.onSync('core:user:created:v1', async ({ userId, email, name, role }) => {
        await userSnapshotRepository.upsert({ id: userId, email, name, role });
    });
    eventBus.onSync('core:user:updated:v1', async ({ userId, email, name, role }) => {
        await userSnapshotRepository.upsert({ id: userId, email, name, role });
    });
}
//# sourceMappingURL=user-updated.handler.js.map