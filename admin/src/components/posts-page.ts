import { fetchPosts, createPost, publishPost, deletePost, type Post } from '../lib/api.js';
import { createModal } from '../lib/modal.js';
import { BTN_PRIMARY, BTN_GHOST, BTN_DANGER, INPUT, LABEL } from '../lib/styles.js';

export class ContentPostsPage extends HTMLElement {
  connectedCallback(): void {
    this.render();
    void this.loadPosts();
  }

  private render(): void {
    this.innerHTML =
      '<div style="padding:24px">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:20px">' +
          '<h2 style="font-size:1.25rem;font-weight:600;margin:0">Posts</h2>' +
          `<button id="new-post-btn" style="${BTN_PRIMARY}">+ New Post</button>` +
        '</div>' +
        '<div id="posts-list">Loading...</div>' +
      '</div>';

    this.querySelector('#new-post-btn')!.addEventListener('click', () => this.openNewPostModal());
  }

  private async loadPosts(): Promise<void> {
    const posts = await fetchPosts();
    const el = this.querySelector('#posts-list');
    if (!el) return;

    if (posts.length === 0) {
      el.innerHTML = '<p style="color:#6b7280;font-size:0.875rem">No posts yet.</p>';
      return;
    }

    el.innerHTML =
      '<table style="width:100%;border-collapse:collapse;font-size:0.875rem">' +
      '<thead><tr style="border-bottom:1px solid #e5e7eb">' +
        '<th style="text-align:left;padding:8px 0;font-weight:500">Title</th>' +
        '<th style="text-align:left;padding:8px 0;font-weight:500">Status</th>' +
        '<th style="padding:8px 0"></th>' +
      '</tr></thead><tbody>' +
      posts.map((p) => this.renderPostRow(p)).join('') +
      '</tbody></table>';

    el.querySelectorAll<HTMLButtonElement>('.pub-btn').forEach((btn) =>
      btn.addEventListener('click', () => void this.handlePublish(btn.dataset['id']!))
    );
    el.querySelectorAll<HTMLButtonElement>('.del-btn').forEach((btn) =>
      btn.addEventListener('click', () => void this.handleDelete(btn.dataset['id']!))
    );
  }

  private renderPostRow(p: Post): string {
    const statusBg    = p.status === 'published' ? '#dcfce7' : '#f3f4f6';
    const statusColor = p.status === 'published' ? '#166534' : '#374151';
    const publishBtn  = p.status !== 'published'
      ? `<button class="pub-btn" data-id="${p.id}" style="${BTN_GHOST}">Publish</button>`
      : '';

    return `<tr style="border-bottom:1px solid #f3f4f6">` +
      `<td style="padding:8px 0">${p.title}</td>` +
      `<td style="padding:8px 0"><span style="font-size:0.75rem;padding:2px 8px;border-radius:9999px;background:${statusBg};color:${statusColor}">${p.status}</span></td>` +
      `<td style="padding:8px 0;text-align:right;display:flex;gap:6px;justify-content:flex-end">` +
        publishBtn +
        `<button class="del-btn" data-id="${p.id}" style="${BTN_DANGER}">Delete</button>` +
      `</td>` +
    `</tr>`;
  }

  private openNewPostModal(): void {
    const bodyHTML =
      `<div style="margin-bottom:12px"><label style="${LABEL}">Title *</label><input id="f-title" placeholder="Post title" style="${INPUT}"></div>` +
      `<div style="margin-bottom:12px"><label style="${LABEL}">Slug *</label><input id="f-slug" placeholder="post-slug" style="${INPUT}"></div>` +
      `<div><label style="${LABEL}">Content (JSON)</label><textarea id="f-content" rows="3" placeholder='{"blocks":[]}' style="${INPUT}resize:vertical;"></textarea></div>`;

    const footerHTML =
      `<button id="m-cancel" style="${BTN_GHOST}">Cancel</button>` +
      `<button id="m-save" style="${BTN_PRIMARY}">Create</button>`;

    const m = createModal('New Post', bodyHTML, footerHTML);

    const titleEl = m.querySelector<HTMLInputElement>('#f-title')!;
    const slugEl  = m.querySelector<HTMLInputElement & { _touched?: boolean }>('#f-slug')!;

    titleEl.focus();
    titleEl.addEventListener('input', () => {
      if (!slugEl._touched) {
        slugEl.value = titleEl.value.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
      }
    });
    slugEl.addEventListener('input', () => { slugEl._touched = true; });
    m.querySelector('#m-cancel')!.addEventListener('click', () => m.remove());
    m.querySelector('#m-save')!.addEventListener('click', () => void this.handleCreate(m));
  }

  private async handleCreate(m: HTMLElement): Promise<void> {
    const title = m.querySelector<HTMLInputElement>('#f-title')!.value.trim();
    const slug  = m.querySelector<HTMLInputElement>('#f-slug')!.value.trim();
    const raw   = m.querySelector<HTMLTextAreaElement>('#f-content')!.value.trim();

    if (!title || !slug) { alert('Title and slug are required'); return; }

    let content: unknown;
    try { content = raw ? JSON.parse(raw) : undefined; }
    catch { alert('Content must be valid JSON'); return; }

    try {
      await createPost({ title, slug, content });
      m.remove();
      void this.loadPosts();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error');
    }
  }

  private async handlePublish(id: string): Promise<void> {
    await publishPost(id);
    void this.loadPosts();
  }

  private async handleDelete(id: string): Promise<void> {
    if (!confirm('Delete this post?')) return;
    await deletePost(id);
    void this.loadPosts();
  }
}
