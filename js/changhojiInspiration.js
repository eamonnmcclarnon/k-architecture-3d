/**
 * Real Historical & Modern Changhoji / Munsal (창호지 / 문살) Inspiration Gallery
 * Fetches verified public-domain / CC Korean lattice & hanok window photos via Wikimedia Commons API,
 * plus lets teachers/students load local reference photos from their computer.
 */

const CATEGORIES = [
  {
    id: 'kkotsal',
    label: '🌸 Kkot-sal Flower Doors',
    badge: 'Temple Architecture',
    preset: 'kkotsal',
    intro: 'Korean Buddhist temples feature famous Kkot-sal (꽃살문) wooden lattice doors carved with lotus and plum flowers!',
    queries: [
      '꽃살문',
      'flower lattice door Korea',
      'Korean temple lattice door',
      'Naesosa door lattice'
    ],
    mustMatch: /(꽃살|문살|창호|door|window|lattice|temple|hanok|naesosa|korea|절|한옥|창)/i,
    excludeMatch: /(map|logo|flag|diagram|chart|portrait|person|food|coin|stamp)/i
  },
  {
    id: 'hanok',
    label: '🪟 Hanok Changhoji',
    badge: 'Hanok Windows',
    preset: 'ttisal',
    intro: 'Classic hanok sliding doors (띠살문) pair rhythmic wooden grids with warm glowing hanji paper (창호지)!',
    queries: [
      '한옥 창호지',
      '한옥 문살',
      'hanok window paper',
      'hanok lattice door'
    ],
    mustMatch: /(창호|문살|한옥|창문|hanok|window|door|lattice|paper|hanji|korea)/i,
    excludeMatch: /(map|logo|flag|diagram|chart|portrait|person|food|coin|stamp)/i
  },
  {
    id: 'palace',
    label: '🏛️ Palace Lattice',
    badge: 'Royal Palaces',
    preset: 'diamond',
    intro: 'Royal palaces like Gyeongbokgung and Changdeokgung use intricate geometric latticework (살창) painted in Dancheong colors!',
    queries: [
      '경복궁 창호',
      '창덕궁 창살',
      'Gyeongbokgung window lattice',
      'Changdeokgung door lattice'
    ],
    mustMatch: /(창호|창살|문살|경복궁|창덕궁|궁|window|door|lattice|palace|gyeongbok|changdeok|hanok)/i,
    excludeMatch: /(map|logo|flag|diagram|chart|portrait|person|food|coin|stamp)/i
  }
];

const cache = new Map();
const localPhotos = [];

function cleanFileTitle(rawTitle) {
  return rawTitle
    .replace(/^File:/i, '')
    .replace(/\.[a-z0-9]+$/i, '')
    .replace(/_/g, ' ')
    .trim();
}

function stripHTML(html) {
  if (!html) return '';
  const div = document.createElement('div');
  div.innerHTML = html;
  return (div.textContent || div.innerText || '').replace(/\s+/g, ' ').trim();
}

async function searchWikimedia(query, limit = 8) {
  const params = new URLSearchParams({
    action: 'query',
    format: 'json',
    origin: '*',
    generator: 'search',
    gsrnamespace: '6',
    gsrlimit: String(limit),
    gsrsearch: query,
    prop: 'imageinfo',
    iiprop: 'url|mime|extmetadata',
    iiurlwidth: '640'
  });

  const resp = await fetch(`https://commons.wikimedia.org/w/api.php?${params.toString()}`);
  if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
  const data = await resp.json();
  const pages = data?.query?.pages ? Object.values(data.query.pages) : [];

  return pages
    .map((p) => {
      const info = p.imageinfo?.[0];
      if (!info || !info.thumburl) return null;
      if (info.mime && (!info.mime.startsWith('image/') || info.mime === 'image/svg+xml')) {
        return null;
      }
      const title = cleanFileTitle(p.title || '');
      const desc = stripHTML(info.extmetadata?.ImageDescription?.value || '');
      return {
        id: p.pageid,
        title,
        desc: desc.length > 120 ? `${desc.slice(0, 117)}…` : desc,
        thumb: info.thumburl,
        fullUrl: info.url || info.thumburl,
        sourceUrl: info.descriptionurl || ''
      };
    })
    .filter(Boolean);
}

async function loadCategoryImages(categoryId) {
  if (cache.has(categoryId)) return cache.get(categoryId);
  const cat = CATEGORIES.find((c) => c.id === categoryId);
  if (!cat) return [];

  const seen = new Set();
  const results = [];

  for (const q of cat.queries) {
    try {
      const items = await searchWikimedia(q, 6);
      for (const item of items) {
        if (seen.has(item.id)) continue;
        const haystack = `${item.title} ${item.desc}`;
        if (cat.mustMatch && !cat.mustMatch.test(haystack)) continue;
        if (cat.excludeMatch && cat.excludeMatch.test(haystack)) continue;
        seen.add(item.id);
        results.push(item);
      }
      if (results.length >= 9) break;
    } catch (err) {
      console.warn('Changhoji inspiration query failed:', q, err);
    }
  }

  cache.set(categoryId, results);
  return results;
}

export function initChanghojiInspiration({ onSelectPreset, showToast }) {
  const modal = document.getElementById('inspiration-modal');
  const openBtn = document.getElementById('btn-inspiration');
  const closeBtn = document.getElementById('btn-close-insp');
  const tabsEl = document.getElementById('insp-tabs');
  const introEl = document.getElementById('insp-intro');
  const gridEl = document.getElementById('insp-grid');
  const tryBtn = document.getElementById('btn-insp-try-preset');
  const uploadInput = document.getElementById('inp-local-photo');
  const uploadBtn = document.getElementById('btn-add-local-photo');

  const lightbox = document.getElementById('insp-lightbox');
  const lbImg = document.getElementById('lb-img');
  const lbTitle = document.getElementById('lb-title');
  const lbDesc = document.getElementById('lb-desc');
  const lbLink = document.getElementById('lb-link');
  const lbClose = document.getElementById('lb-close');

  if (!modal || !openBtn) return;

  let activeCatId = 'kkotsal';

  function renderTabs() {
    tabsEl.innerHTML = '';
    const allTabs = [
      ...CATEGORIES,
      ...(localPhotos.length > 0
        ? [{ id: 'local', label: `📁 Class Photos (${localPhotos.length})`, badge: 'Teacher Uploads', preset: null, intro: 'Photos added from your computer for today’s class!' }]
        : [])
    ];
    for (const cat of allTabs) {
      const btn = document.createElement('button');
      btn.className = `insp-tab-btn ${cat.id === activeCatId ? 'active' : ''}`;
      btn.textContent = cat.label;
      btn.addEventListener('click', () => {
        activeCatId = cat.id;
        renderTabs();
        renderGallery();
      });
      tabsEl.appendChild(btn);
    }
  }

  function openLightbox(item) {
    lbImg.src = item.fullUrl || item.thumb;
    lbTitle.textContent = item.title;
    lbDesc.textContent = item.desc || '';
    if (item.sourceUrl) {
      lbLink.href = item.sourceUrl;
      lbLink.classList.remove('hidden');
    } else {
      lbLink.classList.add('hidden');
    }
    lightbox.classList.remove('hidden');
  }

  function renderCards(items, badgeText) {
    gridEl.innerHTML = '';
    if (!items || items.length === 0) {
      gridEl.innerHTML = `
        <div class="insp-empty">
          <div style="font-size:32px;margin-bottom:6px;">🪟</div>
          <strong>Couldn't load online photos right now.</strong>
          <p>Check your internet connection, or click <strong>📁 Add Local Photo</strong> below to load your own reference pictures!</p>
        </div>
      `;
      return;
    }

    for (const item of items.slice(0, 9)) {
      const card = document.createElement('div');
      card.className = 'insp-photo-card';
      card.innerHTML = `
        <div class="insp-img-wrap">
          <img src="${item.thumb}" alt="${item.title}" loading="lazy" />
          <span class="insp-photo-badge">${badgeText}</span>
        </div>
        <div class="insp-photo-meta">
          <div class="insp-photo-title" title="${item.title}">${item.title}</div>
          ${item.desc ? `<div class="insp-photo-desc">${item.desc}</div>` : ''}
        </div>
      `;
      card.addEventListener('click', () => openLightbox(item));
      gridEl.appendChild(card);
    }
  }

  async function renderGallery() {
    if (activeCatId === 'local') {
      introEl.textContent = 'Photos added from your computer for today’s K-Architecture class!';
      tryBtn.classList.add('hidden');
      renderCards(localPhotos, 'Class Photo');
      return;
    }

    const cat = CATEGORIES.find((c) => c.id === activeCatId) || CATEGORIES[0];
    introEl.textContent = cat.intro;

    if (cat.preset) {
      tryBtn.classList.remove('hidden');
      tryBtn.textContent = `✨ Try ${cat.label.split(' ').slice(1).join(' ')} Starter`;
      tryBtn.dataset.preset = cat.preset;
    } else {
      tryBtn.classList.add('hidden');
    }

    gridEl.innerHTML = `
      <div class="insp-loading">
        <div class="spinner"></div>
        <div>Loading real Korean Changhoji &amp; lattice photos…</div>
      </div>
    `;

    const items = await loadCategoryImages(cat.id);
    if (activeCatId !== cat.id) return;
    renderCards(items, cat.badge);
  }

  openBtn.addEventListener('click', () => {
    modal.classList.remove('hidden');
    renderTabs();
    renderGallery();
  });

  closeBtn.addEventListener('click', () => modal.classList.add('hidden'));
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.add('hidden');
  });

  lbClose.addEventListener('click', () => lightbox.classList.add('hidden'));
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) lightbox.classList.add('hidden');
  });

  tryBtn.addEventListener('click', () => {
    const presetKey = tryBtn.dataset.preset;
    if (presetKey && onSelectPreset) {
      onSelectPreset(presetKey);
      modal.classList.add('hidden');
    }
  });

  uploadBtn.addEventListener('click', () => uploadInput.click());
  uploadInput.addEventListener('change', (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    files.forEach((file) => {
      const url = URL.createObjectURL(file);
      localPhotos.unshift({
        id: `local_${Date.now()}_${Math.random()}`,
        title: file.name.replace(/\.[^.]+$/, ''),
        desc: 'Uploaded reference photo',
        thumb: url,
        fullUrl: url,
        sourceUrl: ''
      });
    });
    activeCatId = 'local';
    renderTabs();
    renderGallery();
    uploadInput.value = '';
    if (showToast) showToast(`📁 Added ${files.length} photo${files.length > 1 ? 's' : ''} to Inspiration!`);
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!lightbox.classList.contains('hidden')) lightbox.classList.add('hidden');
      else if (!modal.classList.contains('hidden')) modal.classList.add('hidden');
    }
  });
}
