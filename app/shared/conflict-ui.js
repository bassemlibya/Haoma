// shared/conflict-ui.js
// Conflict resolution UI. Browser-only; no-ops outside a DOM environment.
// Phase 3.

const MODAL_ID = 'haoma-conflict-modal';

export function ensureStyles() {
  if (typeof document === 'undefined') return;
  if (document.getElementById('haoma-conflict-style')) return;
  const s = document.createElement('style');
  s.id = 'haoma-conflict-style';
  s.textContent = `
    #${MODAL_ID}{position:fixed;inset:0;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;z-index:9999}
    #${MODAL_ID} .box{background:#fff;border-radius:12px;padding:16px;max-width:520px;width:92%;box-shadow:0 10px 30px rgba(0,0,0,.2)}
    #${MODAL_ID} h3{margin:0 0 8px}
    #${MODAL_ID} .row{display:flex;gap:8px;margin-top:12px;flex-wrap:wrap}
    #${MODAL_ID} button{padding:8px 12px;border-radius:8px;border:1px solid #ccc;background:#f1e7fb;cursor:pointer}
    #${MODAL_ID} button.primary{background:#9b51e0;color:#fff;border-color:#9b51e0}
    #${MODAL_ID} pre{background:#f7f4fb;padding:8px;border-radius:8px;max-height:160px;overflow:auto;font-size:12px}
  `;
  document.head.appendChild(s);
}

export function showConflict(conflict, { onResolve } = {}) {
  if (typeof document === 'undefined') return null;
  ensureStyles();
  hideConflict();
  const wrap = document.createElement('div');
  wrap.id = MODAL_ID;
  const box = document.createElement('div');
  box.className = 'box';
  const title = document.createElement('h3');
  title.textContent = 'تعارض في المزامنة — ' + (conflict && conflict.entity ? conflict.entity : '');
  box.appendChild(title);
  const desc = document.createElement('p');
  desc.textContent = 'تم اكتشاف تغيير على الخادم يتعارض مع تعديلك المحلي. اختر طريقة المعالجة:';
  box.appendChild(desc);
  const localPre = document.createElement('pre');
  localPre.textContent = 'محلي: ' + JSON.stringify(conflict && conflict.local, null, 2);
  box.appendChild(localPre);
  const serverPre = document.createElement('pre');
  serverPre.textContent = 'خادم: ' + JSON.stringify(conflict && conflict.server, null, 2);
  box.appendChild(serverPre);
  const row = document.createElement('div');
  row.className = 'row';
  const mkBtn = (label, res, primary) => {
    const b = document.createElement('button');
    if (primary) b.className = 'primary';
    b.textContent = label;
    b.addEventListener('click', () => {
      hideConflict();
      if (typeof onResolve === 'function') try { onResolve(res, conflict); } catch (e) {}
    });
    return b;
  };
  row.appendChild(mkBtn('الاحتفاظ بالمحلي', 'keep_local', true));
  row.appendChild(mkBtn('الاحتفاظ بنسخة الخادم', 'keep_server'));
  row.appendChild(mkBtn('تجاهل', 'dismiss'));
  box.appendChild(row);
  wrap.appendChild(box);
  document.body.appendChild(wrap);
  return wrap;
}

export function hideConflict() {
  if (typeof document === 'undefined') return;
  const el = document.getElementById(MODAL_ID);
  if (el && el.parentNode) el.parentNode.removeChild(el);
}

export default { ensureStyles, showConflict, hideConflict };