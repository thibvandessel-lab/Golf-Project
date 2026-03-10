/**
 * Golf Group — Helpers
 */

/** Course handicap from Handicap Index and slope (USGA: CH = HI × Slope/113) */
function courseHandicap(handicapIndex, slope) {
  if (!handicapIndex || !slope) return 0;
  return Math.round((parseFloat(handicapIndex) || 0) * ((parseFloat(slope) || 113) / 113));
}

function strokesOnHole(handicap, holeIndex, pct = 100) {
  if (!handicap || handicap <= 0) return 0;
  const hcp = parseFloat(handicap) || 0;
  const idx = parseInt(holeIndex, 10) || 18;
  const diff = hcp - idx + 1;
  if (diff <= 0) return 0;
  const raw = Math.ceil(diff / 18);
  return Math.round(raw * (pct / 100));
}

function el(tag, attrs = {}, children = []) {
  const e = document.createElement(tag);
  Object.entries(attrs).forEach(([k, v]) => {
    if (k === 'className') e.className = v;
    else if (k === 'dataset') Object.assign(e.dataset, v);
    else if (k === 'textContent') e.textContent = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2).toLowerCase(), v);
    else if (v != null) e.setAttribute(k, v);
  });
  children.forEach(c => {
    const node = typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c;
    if (node) e.appendChild(node);
  });
  return e;
}

function $ (sel, parent = document) { return parent.querySelector(sel); }
function $$(sel, parent = document) { return [...parent.querySelectorAll(sel)]; }

function show(el) { if (el) el.classList.remove('hidden'); }
function hide(el) { if (el) el.classList.add('hidden'); }
