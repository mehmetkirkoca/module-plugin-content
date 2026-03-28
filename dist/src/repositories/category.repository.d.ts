export type CreateCategoryData = {
    name: string;
    slug: string;
    parentId?: string;
};
export type UpdateCategoryData = Partial<CreateCategoryData>;
export declare const categoryRepository: {
    list(): Promise<{
        id: string;
        name: string;
        updatedAt: Date;
        slug: string;
        parentId: string | null;
        createdAt: Date;
    }[]>;
    findById(id: string): Promise<{
        id: string;
        name: string;
        updatedAt: Date;
        slug: string;
        parentId: string | null;
        createdAt: Date;
    }>;
    findBySlug(slug: string): Promise<{
        id: string;
        name: string;
        updatedAt: Date;
        slug: string;
        parentId: string | null;
        createdAt: Date;
    }>;
    create(data: CreateCategoryData): Promise<{
        id: string;
        name: string;
        updatedAt: Date;
        slug: string;
        parentId: string | null;
        createdAt: Date;
    }>;
    update(id: string, data: UpdateCategoryData): Promise<{
        id: string;
        name: string;
        slug: string;
        parentId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }>;
    delete(id: string): Promise<void>;
};
