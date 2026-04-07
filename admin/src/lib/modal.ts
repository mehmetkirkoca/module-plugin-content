import { BTN_GHOST, BTN_PRIMARY } from './styles.js';

export function createModal(titleText: string, bodyHTML: string, footerHTML: string): HTMLElement {
  const el = document.createElement('div');
  el.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.4);display:flex;align-items:center;justify-content:center;z-index:9999;';
  el.innerHTML =
    '<div style="background:#fff;border-radius:10px;padding:24px;width:480px;max-width:95vw;box-shadow:0 20px 60px rgba(0,0,0,.2);">' +
      '<h3 style="font-size:1rem;font-weight:600;margin:0 0 16px">' + titleText + '</h3>' +
      '<div id="modal-body">' + bodyHTML + '</div>' +
      '<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:20px">' + footerHTML + '</div>' +
    '</div>';
  document.body.appendChild(el);
  el.addEventListener('click', (e) => { if (e.target === el) el.remove(); });
  return el;
}

export { BTN_GHOST, BTN_PRIMARY };
