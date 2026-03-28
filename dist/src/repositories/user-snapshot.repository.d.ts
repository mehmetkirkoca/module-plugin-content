export declare const userSnapshotRepository: {
    upsert(data: {
        id: string;
        email: string;
        name: string;
        role: string;
    }): Promise<void>;
    findById(id: string): Promise<{
        id: string;
        email: string;
        name: string;
        role: string;
        updatedAt: Date;
    }>;
};
