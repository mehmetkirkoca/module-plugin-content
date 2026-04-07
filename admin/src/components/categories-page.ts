import { fetchCategories, createCategory, deleteCategory, type Category } from '../lib/api.js';
import { createModal } from '../lib/modal.js';
import { BTN_PRIMARY, BTN_GHOST, BTN_DANGER, INPUT, LABEL } from '../lib/styles.js';

export class ContentCategoriesPage extends HTMLElement {
  connectedCallback(): void {
    this.render();
    void this.loadCategories();
  }

  private render(): void {
    this.innerHTML =
      '<div style="padding:24px">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:20px">' +
          '<h2 style="font-size:1.25rem;font-weight:600;margin:0">Categories</h2>' +
          `<button id="new-cat-btn" style="${BTN_PRIMARY}">+ New Category</button>` +
        '</div>' +
        '<div id="categories-list">Loading...</div>' +
      '</div>';

    this.querySelector('#new-cat-btn')!.addEventListener('click', () => this.openNewCatModal());
  }

  private async loadCategories(): Promise<void> {
    const cats = await fetchCategories();
    const el = this.querySelector('#categories-list');
    if (!el) return;

    if (cats.length === 0) {
      el.innerHTML = '<p style="color:#6b7280;font-size:0.875rem">No categories yet.</p>';
      return;
    }

    el.innerHTML =
      '<ul style="font-size:0.875rem;list-style:none;padding:0;margin:0">' +
      cats.map((c) => this.renderCategoryItem(c)).join('') +
      '</ul>';

    el.querySelectorAll<HTMLButtonElement>('.del-cat-btn').forEach((btn) =>
      btn.addEventListener('click', () => void this.handleDelete(btn.dataset['id']!))
    );
  }

  private renderCategoryItem(c: Category): string {
    return `<li style="display:flex;align-items:center;justify-content:space-between;padding:8px 0;border-bottom:1px solid #f3f4f6">` +
      `<span>${c.name} <span style="color:#9ca3af">/${c.slug}</span></span>` +
      `<button class="del-cat-btn" data-id="${c.id}" style="${BTN_DANGER}">Delete</button>` +
    `</li>`;
  }

  private openNewCatModal(): void {
    const bodyHTML =
      `<div style="margin-bottom:12px"><label style="${LABEL}">Name *</label><input id="f-name" placeholder="Category name" style="${INPUT}"></div>` +
      `<div><label style="${LABEL}">Slug *</label><input id="f-slug" placeholder="category-slug" style="${INPUT}"></div>`;

    const footerHTML =
      `<button id="m-cancel" style="${BTN_GHOST}">Cancel</button>` +
      `<button id="m-save" style="${BTN_PRIMARY}">Create</button>`;

    const m = createModal('New Category', bodyHTML, footerHTML);

    const nameEl = m.querySelector<HTMLInputElement>('#f-name')!;
    const slugEl  = m.querySelector<HTMLInputElement & { _touched?: boolean }>('#f-slug')!;

    nameEl.focus();
    nameEl.addEventListener('input', () => {
      if (!slugEl._touched) {
        slugEl.value = nameEl.value.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
      }
    });
    slugEl.addEventListener('input', () => { slugEl._touched = true; });
    m.querySelector('#m-cancel')!.addEventListener('click', () => m.remove());
    m.querySelector('#m-save')!.addEventListener('click', () => void this.handleCreate(m));
  }

  private async handleCreate(m: HTMLElement): Promise<void> {
    const name = m.querySelector<HTMLInputElement>('#f-name')!.value.trim();
    const slug = m.querySelector<HTMLInputElement>('#f-slug')!.value.trim();

    if (!name || !slug) { alert('Name and slug are required'); return; }

    try {
      await createCategory({ name, slug });
      m.remove();
      void this.loadCategories();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error');
    }
  }

  private async handleDelete(id: string): Promise<void> {
    if (!confirm('Delete this category?')) return;
    await deleteCategory(id);
    void this.loadCategories();
  }
}
