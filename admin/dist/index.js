const API_BASE = '/api/v1/content';

const BTN = 'display:inline-flex;align-items:center;gap:6px;padding:6px 14px;border-radius:6px;font-size:0.875rem;font-weight:500;cursor:pointer;border:none;';
const BTN_PRIMARY = BTN + 'background:#2563eb;color:#fff;';
const BTN_GHOST  = BTN + 'background:#f3f4f6;color:#374151;';
const BTN_DANGER = BTN + 'background:#fee2e2;color:#b91c1c;';

const INPUT = 'width:100%;padding:7px 10px;border:1px solid #d1d5db;border-radius:6px;font-size:0.875rem;box-sizing:border-box;';
const LABEL = 'display:block;font-size:0.75rem;font-weight:500;color:#374151;margin-bottom:4px;';

function modal(titleText, bodyHTML, footerHTML) {
  const el = document.createElement('div');
  el.style = 'position:fixed;inset:0;background:rgba(0,0,0,.4);display:flex;align-items:center;justify-content:center;z-index:9999;';
  el.innerHTML = '<div style="background:#fff;border-radius:10px;padding:24px;width:480px;max-width:95vw;box-shadow:0 20px 60px rgba(0,0,0,.2);">' +
    '<h3 style="font-size:1rem;font-weight:600;margin:0 0 16px">' + titleText + '</h3>' +
    '<div id="modal-body">' + bodyHTML + '</div>' +
    '<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:20px">' + footerHTML + '</div>' +
    '</div>';
  document.body.appendChild(el);
  el.addEventListener('click', (e) => { if (e.target === el) el.remove(); });
  return el;
}

class ContentPostsPage extends HTMLElement {
  connectedCallback() {
    this.render();
    this.loadPosts();
  }

  render() {
    this.innerHTML =
      '<div style="padding:24px">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:20px">' +
          '<h2 style="font-size:1.25rem;font-weight:600;margin:0">Posts</h2>' +
          '<button id="new-post-btn" style="' + BTN_PRIMARY + '">+ New Post</button>' +
        '</div>' +
        '<div id="posts-list">Loading...</div>' +
      '</div>';
    this.querySelector('#new-post-btn').addEventListener('click', () => this.openNewPostModal());
  }

  async loadPosts() {
    const token = window.__CMS_TOKEN__;
    const res = await fetch(API_BASE + '/posts', {
      headers: token ? { Authorization: 'Bearer ' + token } : {},
    });
    const data = await res.json();
    const posts = data.posts ?? [];
    const el = this.querySelector('#posts-list');
    if (!el) return;
    if (posts.length === 0) {
      el.innerHTML = '<p style="color:#6b7280;font-size:0.875rem">No posts yet.</p>';
    } else {
      el.innerHTML =
        '<table style="width:100%;border-collapse:collapse;font-size:0.875rem">' +
        '<thead><tr style="border-bottom:1px solid #e5e7eb">' +
          '<th style="text-align:left;padding:8px 0;font-weight:500">Title</th>' +
          '<th style="text-align:left;padding:8px 0;font-weight:500">Status</th>' +
          '<th style="padding:8px 0"></th>' +
        '</tr></thead><tbody>' +
        posts.map(function(p) {
          return '<tr style="border-bottom:1px solid #f3f4f6" data-id="' + p.id + '">' +
            '<td style="padding:8px 0">' + p.title + '</td>' +
            '<td style="padding:8px 0"><span style="font-size:0.75rem;padding:2px 8px;border-radius:9999px;background:' + (p.status==='published'?'#dcfce7':'#f3f4f6') + ';color:' + (p.status==='published'?'#166534':'#374151') + '">' + p.status + '</span></td>' +
            '<td style="padding:8px 0;text-align:right;display:flex;gap:6px;justify-content:flex-end">' +
              (p.status !== 'published' ? '<button class="pub-btn" data-id="' + p.id + '" style="' + BTN_GHOST + '">Publish</button>' : '') +
              '<button class="del-btn" data-id="' + p.id + '" style="' + BTN_DANGER + '">Delete</button>' +
            '</td>' +
          '</tr>';
        }).join('') +
        '</tbody></table>';

      el.querySelectorAll('.pub-btn').forEach(btn => btn.addEventListener('click', () => this.publish(btn.dataset.id)));
      el.querySelectorAll('.del-btn').forEach(btn => btn.addEventListener('click', () => this.deletePost(btn.dataset.id)));
    }
  }

  openNewPostModal() {
    const m = modal('New Post',
      '<div style="margin-bottom:12px"><label style="' + LABEL + '">Title *</label><input id="f-title" placeholder="Post title" style="' + INPUT + '"></div>' +
      '<div style="margin-bottom:12px"><label style="' + LABEL + '">Slug *</label><input id="f-slug" placeholder="post-slug" style="' + INPUT + '"></div>' +
      '<div><label style="' + LABEL + '">Content (JSON)</label><textarea id="f-content" rows="3" placeholder=\'{"blocks":[]}\' style="' + INPUT + 'resize:vertical;"></textarea></div>',
      '<button id="m-cancel" style="' + BTN_GHOST + '">Cancel</button><button id="m-save" style="' + BTN_PRIMARY + '">Create</button>'
    );

    const titleEl = m.querySelector('#f-title');
    titleEl.focus();
    titleEl.addEventListener('input', () => {
      const slug = m.querySelector('#f-slug');
      if (!slug._touched) slug.value = titleEl.value.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
    });
    m.querySelector('#f-slug').addEventListener('input', function() { this._touched = true; });
    m.querySelector('#m-cancel').addEventListener('click', () => m.remove());
    m.querySelector('#m-save').addEventListener('click', () => this.createPost(m));
  }

  async createPost(m) {
    const title   = m.querySelector('#f-title').value.trim();
    const slug    = m.querySelector('#f-slug').value.trim();
    const raw     = m.querySelector('#f-content').value.trim();
    let content;
    try { content = raw ? JSON.parse(raw) : undefined; } catch { alert('Content must be valid JSON'); return; }
    if (!title || !slug) { alert('Title and slug are required'); return; }

    const token = window.__CMS_TOKEN__;
    const res = await fetch(API_BASE + '/posts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
      body: JSON.stringify({ title, slug, content }),
    });
    if (!res.ok) { const e = await res.json(); alert(e.message ?? 'Error'); return; }
    m.remove();
    this.loadPosts();
  }

  async publish(id) {
    const token = window.__CMS_TOKEN__;
    await fetch(API_BASE + '/posts/' + id + '/publish', {
      method: 'POST',
      headers: token ? { Authorization: 'Bearer ' + token } : {},
    });
    this.loadPosts();
  }

  async deletePost(id) {
    if (!confirm('Delete this post?')) return;
    const token = window.__CMS_TOKEN__;
    await fetch(API_BASE + '/posts/' + id, {
      method: 'DELETE',
      headers: token ? { Authorization: 'Bearer ' + token } : {},
    });
    this.loadPosts();
  }
}

class ContentCategoriesPage extends HTMLElement {
  connectedCallback() {
    this.render();
    this.loadCategories();
  }

  render() {
    this.innerHTML =
      '<div style="padding:24px">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:20px">' +
          '<h2 style="font-size:1.25rem;font-weight:600;margin:0">Categories</h2>' +
          '<button id="new-cat-btn" style="' + BTN_PRIMARY + '">+ New Category</button>' +
        '</div>' +
        '<div id="categories-list">Loading...</div>' +
      '</div>';
    this.querySelector('#new-cat-btn').addEventListener('click', () => this.openNewCatModal());
  }

  async loadCategories() {
    const token = window.__CMS_TOKEN__;
    const res = await fetch(API_BASE + '/categories', {
      headers: token ? { Authorization: 'Bearer ' + token } : {},
    });
    const data = await res.json();
    const cats = data.categories ?? [];
    const el = this.querySelector('#categories-list');
    if (!el) return;
    if (cats.length === 0) {
      el.innerHTML = '<p style="color:#6b7280;font-size:0.875rem">No categories yet.</p>';
    } else {
      el.innerHTML =
        '<ul style="font-size:0.875rem;list-style:none;padding:0;margin:0">' +
        cats.map(function(c) {
          return '<li style="display:flex;align-items:center;justify-content:space-between;padding:8px 0;border-bottom:1px solid #f3f4f6">' +
            '<span>' + c.name + ' <span style="color:#9ca3af">/' + c.slug + '</span></span>' +
            '<button class="del-cat-btn" data-id="' + c.id + '" style="' + BTN_DANGER + '">Delete</button>' +
          '</li>';
        }).join('') + '</ul>';
      el.querySelectorAll('.del-cat-btn').forEach(btn => btn.addEventListener('click', () => this.deleteCategory(btn.dataset.id)));
    }
  }

  openNewCatModal() {
    const m = modal('New Category',
      '<div style="margin-bottom:12px"><label style="' + LABEL + '">Name *</label><input id="f-name" placeholder="Category name" style="' + INPUT + '"></div>' +
      '<div><label style="' + LABEL + '">Slug *</label><input id="f-slug" placeholder="category-slug" style="' + INPUT + '"></div>',
      '<button id="m-cancel" style="' + BTN_GHOST + '">Cancel</button><button id="m-save" style="' + BTN_PRIMARY + '">Create</button>'
    );
    const nameEl = m.querySelector('#f-name');
    nameEl.focus();
    nameEl.addEventListener('input', () => {
      const slug = m.querySelector('#f-slug');
      if (!slug._touched) slug.value = nameEl.value.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
    });
    m.querySelector('#f-slug').addEventListener('input', function() { this._touched = true; });
    m.querySelector('#m-cancel').addEventListener('click', () => m.remove());
    m.querySelector('#m-save').addEventListener('click', () => this.createCategory(m));
  }

  async createCategory(m) {
    const name = m.querySelector('#f-name').value.trim();
    const slug = m.querySelector('#f-slug').value.trim();
    if (!name || !slug) { alert('Name and slug are required'); return; }
    const token = window.__CMS_TOKEN__;
    const res = await fetch(API_BASE + '/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
      body: JSON.stringify({ name, slug }),
    });
    if (!res.ok) { const e = await res.json(); alert(e.message ?? 'Error'); return; }
    m.remove();
    this.loadCategories();
  }

  async deleteCategory(id) {
    if (!confirm('Delete this category?')) return;
    const token = window.__CMS_TOKEN__;
    await fetch(API_BASE + '/categories/' + id, {
      method: 'DELETE',
      headers: token ? { Authorization: 'Bearer ' + token } : {},
    });
    this.loadCategories();
  }
}

customElements.define('content-posts-page', ContentPostsPage);
customElements.define('content-categories-page', ContentCategoriesPage);
