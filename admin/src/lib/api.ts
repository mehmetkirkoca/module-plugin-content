const API_BASE = '/api/v1/content';

function authHeaders(): Record<string, string> {
  const token = (window as unknown as Record<string, string>)['__CMS_TOKEN__'];
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export interface Post {
  id:          string;
  title:       string;
  slug:        string;
  status:      string;
  content?:    unknown;
  authorId:    string;
  publishedAt: string | null;
  createdAt:   string;
}

export interface Category {
  id:       string;
  name:     string;
  slug:     string;
  parentId: string | null;
}

export async function fetchPosts(): Promise<Post[]> {
  const res = await fetch(`${API_BASE}/posts`, { headers: authHeaders() });
  const data = await res.json() as { posts: Post[] };
  return data.posts ?? [];
}

export async function createPost(body: { title: string; slug: string; content?: unknown }): Promise<void> {
  const res = await fetch(`${API_BASE}/posts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const e = await res.json() as { message?: string };
    throw new Error(e.message ?? 'Error creating post');
  }
}

export async function publishPost(id: string): Promise<void> {
  await fetch(`${API_BASE}/posts/${id}/publish`, {
    method: 'POST',
    headers: authHeaders(),
  });
}

export async function deletePost(id: string): Promise<void> {
  await fetch(`${API_BASE}/posts/${id}`, {
    method: 'DELETE',
    headers: authHeaders(),
  });
}

export async function fetchCategories(): Promise<Category[]> {
  const res = await fetch(`${API_BASE}/categories`, { headers: authHeaders() });
  const data = await res.json() as { categories: Category[] };
  return data.categories ?? [];
}

export async function createCategory(body: { name: string; slug: string }): Promise<void> {
  const res = await fetch(`${API_BASE}/categories`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const e = await res.json() as { message?: string };
    throw new Error(e.message ?? 'Error creating category');
  }
}

export async function deleteCategory(id: string): Promise<void> {
  await fetch(`${API_BASE}/categories/${id}`, {
    method: 'DELETE',
    headers: authHeaders(),
  });
}
