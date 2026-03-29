const API_BASE = '/api/v1/content';
class ContentPostsPage extends HTMLElement {
  connectedCallback() {
    this.innerHTML = '<div style="padding:24px"><h2 style="font-size:1.25rem;font-weight:600;margin-bottom:16px">Posts</h2><div id="posts-list">Loading...</div></div>';
    this.loadPosts();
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
      el.innerHTML = '<table style="width:100%;border-collapse:collapse;font-size:0.875rem"><thead><tr style="border-bottom:1px solid #e5e7eb"><th style="text-align:left;padding:8px 0;font-weight:500">Title</th><th style="text-align:left;padding:8px 0;font-weight:500">Status</th></tr></thead><tbody>' + posts.map(function(p){return '<tr style="border-bottom:1px solid #f3f4f6"><td style="padding:8px 0">' + p.title + '</td><td style="padding:8px 0"><span style="font-size:0.75rem;padding:2px 8px;border-radius:9999px;background:' + (p.status==='published'?'#dcfce7':'#f3f4f6') + ';color:' + (p.status==='published'?'#166534':'#374151') + '">' + p.status + '</span></td></tr>';}).join('') + '</tbody></table>';
    }
  }
}
class ContentCategoriesPage extends HTMLElement {
  connectedCallback() {
    this.innerHTML = '<div style="padding:24px"><h2 style="font-size:1.25rem;font-weight:600;margin-bottom:16px">Categories</h2><div id="categories-list">Loading...</div></div>';
    this.loadCategories();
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
      el.innerHTML = '<ul style="font-size:0.875rem">' + cats.map(function(c){return '<li style="padding:6px 0;border-bottom:1px solid #f3f4f6">' + c.name + ' <span style="color:#9ca3af">/' + c.slug + '</span></li>';}).join('') + '</ul>';
    }
  }
}
customElements.define('content-posts-page', ContentPostsPage);
customElements.define('content-categories-page', ContentCategoriesPage);
