"use strict";
(() => {
  // src/lib/api.ts
  var API_BASE = "/api/v1/content";
  function authHeaders() {
    const token = window["__CMS_TOKEN__"];
    return token ? { Authorization: `Bearer ${token}` } : {};
  }
  async function fetchPosts() {
    const res = await fetch(`${API_BASE}/posts`, { headers: authHeaders() });
    const data = await res.json();
    return data.posts ?? [];
  }
  async function createPost(body) {
    const res = await fetch(`${API_BASE}/posts`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...authHeaders() },
      body: JSON.stringify(body)
    });
    if (!res.ok) {
      const e = await res.json();
      throw new Error(e.message ?? "Error creating post");
    }
  }
  async function publishPost(id) {
    await fetch(`${API_BASE}/posts/${id}/publish`, {
      method: "POST",
      headers: authHeaders()
    });
  }
  async function deletePost(id) {
    await fetch(`${API_BASE}/posts/${id}`, {
      method: "DELETE",
      headers: authHeaders()
    });
  }
  async function fetchCategories() {
    const res = await fetch(`${API_BASE}/categories`, { headers: authHeaders() });
    const data = await res.json();
    return data.categories ?? [];
  }
  async function createCategory(body) {
    const res = await fetch(`${API_BASE}/categories`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...authHeaders() },
      body: JSON.stringify(body)
    });
    if (!res.ok) {
      const e = await res.json();
      throw new Error(e.message ?? "Error creating category");
    }
  }
  async function deleteCategory(id) {
    await fetch(`${API_BASE}/categories/${id}`, {
      method: "DELETE",
      headers: authHeaders()
    });
  }

  // src/lib/styles.ts
  var BTN = "display:inline-flex;align-items:center;gap:6px;padding:6px 14px;border-radius:6px;font-size:0.875rem;font-weight:500;cursor:pointer;border:none;";
  var BTN_PRIMARY = BTN + "background:#2563eb;color:#fff;";
  var BTN_GHOST = BTN + "background:#f3f4f6;color:#374151;";
  var BTN_DANGER = BTN + "background:#fee2e2;color:#b91c1c;";
  var INPUT = "width:100%;padding:7px 10px;border:1px solid #d1d5db;border-radius:6px;font-size:0.875rem;box-sizing:border-box;";
  var LABEL = "display:block;font-size:0.75rem;font-weight:500;color:#374151;margin-bottom:4px;";

  // src/lib/modal.ts
  function createModal(titleText, bodyHTML, footerHTML) {
    const el = document.createElement("div");
    el.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,.4);display:flex;align-items:center;justify-content:center;z-index:9999;";
    el.innerHTML = '<div style="background:#fff;border-radius:10px;padding:24px;width:480px;max-width:95vw;box-shadow:0 20px 60px rgba(0,0,0,.2);"><h3 style="font-size:1rem;font-weight:600;margin:0 0 16px">' + titleText + '</h3><div id="modal-body">' + bodyHTML + '</div><div style="display:flex;gap:8px;justify-content:flex-end;margin-top:20px">' + footerHTML + "</div></div>";
    document.body.appendChild(el);
    el.addEventListener("click", (e) => {
      if (e.target === el) el.remove();
    });
    return el;
  }

  // src/components/posts-page.ts
  var ContentPostsPage = class extends HTMLElement {
    connectedCallback() {
      this.render();
      void this.loadPosts();
    }
    render() {
      this.innerHTML = `<div style="padding:24px"><div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:20px"><h2 style="font-size:1.25rem;font-weight:600;margin:0">Posts</h2><button id="new-post-btn" style="${BTN_PRIMARY}">+ New Post</button></div><div id="posts-list">Loading...</div></div>`;
      this.querySelector("#new-post-btn").addEventListener("click", () => this.openNewPostModal());
    }
    async loadPosts() {
      const posts = await fetchPosts();
      const el = this.querySelector("#posts-list");
      if (!el) return;
      if (posts.length === 0) {
        el.innerHTML = '<p style="color:#6b7280;font-size:0.875rem">No posts yet.</p>';
        return;
      }
      el.innerHTML = '<table style="width:100%;border-collapse:collapse;font-size:0.875rem"><thead><tr style="border-bottom:1px solid #e5e7eb"><th style="text-align:left;padding:8px 0;font-weight:500">Title</th><th style="text-align:left;padding:8px 0;font-weight:500">Status</th><th style="padding:8px 0"></th></tr></thead><tbody>' + posts.map((p) => this.renderPostRow(p)).join("") + "</tbody></table>";
      el.querySelectorAll(".pub-btn").forEach(
        (btn) => btn.addEventListener("click", () => void this.handlePublish(btn.dataset["id"]))
      );
      el.querySelectorAll(".del-btn").forEach(
        (btn) => btn.addEventListener("click", () => void this.handleDelete(btn.dataset["id"]))
      );
    }
    renderPostRow(p) {
      const statusBg = p.status === "published" ? "#dcfce7" : "#f3f4f6";
      const statusColor = p.status === "published" ? "#166534" : "#374151";
      const publishBtn = p.status !== "published" ? `<button class="pub-btn" data-id="${p.id}" style="${BTN_GHOST}">Publish</button>` : "";
      return `<tr style="border-bottom:1px solid #f3f4f6"><td style="padding:8px 0">${p.title}</td><td style="padding:8px 0"><span style="font-size:0.75rem;padding:2px 8px;border-radius:9999px;background:${statusBg};color:${statusColor}">${p.status}</span></td><td style="padding:8px 0;text-align:right;display:flex;gap:6px;justify-content:flex-end">` + publishBtn + `<button class="del-btn" data-id="${p.id}" style="${BTN_DANGER}">Delete</button></td></tr>`;
    }
    openNewPostModal() {
      const bodyHTML = `<div style="margin-bottom:12px"><label style="${LABEL}">Title *</label><input id="f-title" placeholder="Post title" style="${INPUT}"></div><div style="margin-bottom:12px"><label style="${LABEL}">Slug *</label><input id="f-slug" placeholder="post-slug" style="${INPUT}"></div><div><label style="${LABEL}">Content (JSON)</label><textarea id="f-content" rows="3" placeholder='{"blocks":[]}' style="${INPUT}resize:vertical;"></textarea></div>`;
      const footerHTML = `<button id="m-cancel" style="${BTN_GHOST}">Cancel</button><button id="m-save" style="${BTN_PRIMARY}">Create</button>`;
      const m = createModal("New Post", bodyHTML, footerHTML);
      const titleEl = m.querySelector("#f-title");
      const slugEl = m.querySelector("#f-slug");
      titleEl.focus();
      titleEl.addEventListener("input", () => {
        if (!slugEl._touched) {
          slugEl.value = titleEl.value.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
        }
      });
      slugEl.addEventListener("input", () => {
        slugEl._touched = true;
      });
      m.querySelector("#m-cancel").addEventListener("click", () => m.remove());
      m.querySelector("#m-save").addEventListener("click", () => void this.handleCreate(m));
    }
    async handleCreate(m) {
      const title = m.querySelector("#f-title").value.trim();
      const slug = m.querySelector("#f-slug").value.trim();
      const raw = m.querySelector("#f-content").value.trim();
      if (!title || !slug) {
        alert("Title and slug are required");
        return;
      }
      let content;
      try {
        content = raw ? JSON.parse(raw) : void 0;
      } catch {
        alert("Content must be valid JSON");
        return;
      }
      try {
        await createPost({ title, slug, content });
        m.remove();
        void this.loadPosts();
      } catch (err) {
        alert(err instanceof Error ? err.message : "Error");
      }
    }
    async handlePublish(id) {
      await publishPost(id);
      void this.loadPosts();
    }
    async handleDelete(id) {
      if (!confirm("Delete this post?")) return;
      await deletePost(id);
      void this.loadPosts();
    }
  };

  // src/components/categories-page.ts
  var ContentCategoriesPage = class extends HTMLElement {
    connectedCallback() {
      this.render();
      void this.loadCategories();
    }
    render() {
      this.innerHTML = `<div style="padding:24px"><div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:20px"><h2 style="font-size:1.25rem;font-weight:600;margin:0">Categories</h2><button id="new-cat-btn" style="${BTN_PRIMARY}">+ New Category</button></div><div id="categories-list">Loading...</div></div>`;
      this.querySelector("#new-cat-btn").addEventListener("click", () => this.openNewCatModal());
    }
    async loadCategories() {
      const cats = await fetchCategories();
      const el = this.querySelector("#categories-list");
      if (!el) return;
      if (cats.length === 0) {
        el.innerHTML = '<p style="color:#6b7280;font-size:0.875rem">No categories yet.</p>';
        return;
      }
      el.innerHTML = '<ul style="font-size:0.875rem;list-style:none;padding:0;margin:0">' + cats.map((c) => this.renderCategoryItem(c)).join("") + "</ul>";
      el.querySelectorAll(".del-cat-btn").forEach(
        (btn) => btn.addEventListener("click", () => void this.handleDelete(btn.dataset["id"]))
      );
    }
    renderCategoryItem(c) {
      return `<li style="display:flex;align-items:center;justify-content:space-between;padding:8px 0;border-bottom:1px solid #f3f4f6"><span>${c.name} <span style="color:#9ca3af">/${c.slug}</span></span><button class="del-cat-btn" data-id="${c.id}" style="${BTN_DANGER}">Delete</button></li>`;
    }
    openNewCatModal() {
      const bodyHTML = `<div style="margin-bottom:12px"><label style="${LABEL}">Name *</label><input id="f-name" placeholder="Category name" style="${INPUT}"></div><div><label style="${LABEL}">Slug *</label><input id="f-slug" placeholder="category-slug" style="${INPUT}"></div>`;
      const footerHTML = `<button id="m-cancel" style="${BTN_GHOST}">Cancel</button><button id="m-save" style="${BTN_PRIMARY}">Create</button>`;
      const m = createModal("New Category", bodyHTML, footerHTML);
      const nameEl = m.querySelector("#f-name");
      const slugEl = m.querySelector("#f-slug");
      nameEl.focus();
      nameEl.addEventListener("input", () => {
        if (!slugEl._touched) {
          slugEl.value = nameEl.value.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
        }
      });
      slugEl.addEventListener("input", () => {
        slugEl._touched = true;
      });
      m.querySelector("#m-cancel").addEventListener("click", () => m.remove());
      m.querySelector("#m-save").addEventListener("click", () => void this.handleCreate(m));
    }
    async handleCreate(m) {
      const name = m.querySelector("#f-name").value.trim();
      const slug = m.querySelector("#f-slug").value.trim();
      if (!name || !slug) {
        alert("Name and slug are required");
        return;
      }
      try {
        await createCategory({ name, slug });
        m.remove();
        void this.loadCategories();
      } catch (err) {
        alert(err instanceof Error ? err.message : "Error");
      }
    }
    async handleDelete(id) {
      if (!confirm("Delete this category?")) return;
      await deleteCategory(id);
      void this.loadCategories();
    }
  };

  // src/index.ts
  customElements.define("content-posts-page", ContentPostsPage);
  customElements.define("content-categories-page", ContentCategoriesPage);
})();
