export type PostStatus = 'draft' | 'published' | 'archived';
export interface CreatePostData {
    title: string;
    slug: string;
    content?: unknown;
    excerpt?: string;
    authorId: string;
    status?: PostStatus;
    categoryIds?: string[];
    tagIds?: string[];
}
export interface UpdatePostData {
    title?: string;
    slug?: string;
    content?: unknown;
    excerpt?: string;
    status?: PostStatus;
    categoryIds?: string[];
    tagIds?: string[];
}
export interface ListPostsParams {
    page?: number;
    perPage?: number;
    status?: PostStatus;
    authorId?: string;
    categoryId?: string;
}
export declare const postRepository: {
    list(params?: ListPostsParams): Promise<{
        posts: {
            content: unknown;
            id: string;
            updatedAt: Date;
            slug: string;
            createdAt: Date;
            title: string;
            excerpt: string | null;
            status: string;
            authorId: string;
            publishedAt: Date | null;
        }[];
        total: number;
    }>;
    findById(id: string): Promise<{
        content: unknown;
        id: string;
        updatedAt: Date;
        slug: string;
        createdAt: Date;
        title: string;
        excerpt: string | null;
        status: string;
        authorId: string;
        publishedAt: Date | null;
    }>;
    findBySlug(slug: string): Promise<{
        content: unknown;
        id: string;
        updatedAt: Date;
        slug: string;
        createdAt: Date;
        title: string;
        excerpt: string | null;
        status: string;
        authorId: string;
        publishedAt: Date | null;
    }>;
    create(data: CreatePostData): Promise<{
        content: unknown;
        id: string;
        updatedAt: Date;
        slug: string;
        createdAt: Date;
        title: string;
        excerpt: string | null;
        status: string;
        authorId: string;
        publishedAt: Date | null;
    }>;
    update(id: string, data: UpdatePostData): Promise<{
        id: string;
        title: string;
        slug: string;
        content: unknown;
        excerpt: string | null;
        status: string;
        authorId: string;
        publishedAt: Date | null;
        createdAt: Date;
        updatedAt: Date;
    } | null>;
    publish(id: string): Promise<{
        id: string;
        title: string;
        slug: string;
        content: unknown;
        excerpt: string | null;
        status: string;
        authorId: string;
        publishedAt: Date | null;
        createdAt: Date;
        updatedAt: Date;
    }>;
    unpublish(id: string): Promise<{
        id: string;
        title: string;
        slug: string;
        content: unknown;
        excerpt: string | null;
        status: string;
        authorId: string;
        publishedAt: Date | null;
        createdAt: Date;
        updatedAt: Date;
    }>;
    delete(id: string): Promise<void>;
};
