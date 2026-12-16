/**
 * Real Historical & Modern Sumaksae Inspiration Gallery
 * Fetches verified public-domain / CC museum & hanok photos via the Wikimedia Commons API,
 * plus lets teachers/students load local reference photos from their computer.
 */

const CATEGORIES = [
  {
    id: 'smile',
    label: '😊 Silla Smile',
    badge: 'Historical Museum',
    preset: 'smile',
    intro: 'The famous "Smile of Silla" (얼굴무늬 수막새) was sculpted by hand over 1,300 years ago in Gyeongju!',
    queries: [
      '얼굴무늬 수막새',
      'Roof-end tile human face Silla',
      'Smile of Silla Gyeongju tile',
      '인면문 수막새'
    ]
  },
  {
    id: 'lotus',
    label: '🪷 Lotus Tiles',
    badge: 'Historical Museum',
    preset: 'lotus',
    intro: 'Lotus flower Sumaksae (연꽃무늬 수막새) from Baekje, Goguryeo, and Silla temples — notice the symmetry and pearl dots!',
    queries: [
      '연꽃무늬 수막새',
      '수막새 연화문',
      'Roof-end tile lotus Korea',
      'lotus roof tile Baekje Silla'
    ]
  },
  {
    id: 'dokkaebi',
    label: '👹 Dokkaebi & Guardians',
    badge: 'Historical Museum',
    preset: 'dokkaebi',
    intro: 'Fierce guardian roof tiles (귀면와 / 도깨비 기와) sat on palace and temple roofs to protect buildings from bad luck!',
    queries: [
      '귀면와',
      '도깨비무늬 기와',
      'Gwimyeonwa',
      'Silla monster tile Gyeongju',
      'Baekje monster tile'
    ],
    mustMatch: /(귀면|도깨비|기와|막새|수막새|gwimyeon|roof|tile|terracotta|eave|silla|baekje|gyeongju|goguryeo)/i,
    excludeMatch: /(flag|map|logo|stamp|coin|book|poster|person|portrait|cosplay|game|anime|drawing|diagram|sketch|chart)/i
  },
  {
    id: 'modern',
    label: '🏛️ Real Hanok Roofs',
    badge: 'Current Architecture',
    preset: 'lotus',
    intro: 'Look along the curved roof edges (처마) of Korean palaces and hanok villages today — every round end cap is a Sumaksae!',
    queries: [
      '수막새 지붕',
      '한옥 기와 처마',
      'Gyeongbokgung roof tiles',
      'Bukchon hanok roof'
    ]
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
      const credit = stripHTML(info.extmetadata?.Artist?.value || info.extmetadata?.Credit?.value || 'Wikimedia Commons');
      return {
        id: p.pageid,
        title,
        desc: desc.length > 120 ? `${desc.slice(0, 117)}…` : desc,
        thumb: info.thumburl,
        fullUrl: info.url || info.thumburl,
        sourceUrl: info.descriptionurl || '',
        credit: credit.length > 50 ? `${credit.slice(0, 47)}…` : credit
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
      // Try next query if one fails
      console.warn('Inspiration query failed:', q, err);
    }
  }

  cache.set(categoryId, results);
  return results;
}

export function initInspirationModal({ onSelectPreset, showToast }) {
  const modal = document.getElementById('inspiration-modal');
  const openBtn = document.getElementById('btn-inspiration');
  const closeBtn = document.getElementById('btn-close-insp');
  const tabsEl = document.getElementById('insp-tabs');
  const introEl = document.getElementById('insp-intro');
  const gridEl = document.getElementById('insp-grid');
  const tryBtn = document.getElementById('btn-insp-try-preset');
  const uploadInput = document.getElementById('inp-local-photo');
  const uploadBtn = document.getElementById('btn-add-local-photo');

  // Lightbox elements
  const lightbox = document.getElementById('insp-lightbox');
  const lbImg = document.getElementById('lb-img');
  const lbTitle = document.getElementById('lb-title');
  const lbDesc = document.getElementById('lb-desc');
  const lbLink = document.getElementById('lb-link');
  const lbClose = document.getElementById('lb-close');

  if (!modal || !openBtn) return;

  let activeCatId = 'smile';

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
          <div style="font-size:32px;margin-bottom:6px;">🏛️</div>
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
        <div>Loading real Korean Sumaksae photos from Wikimedia Commons…</div>
      </div>
    `;

    const items = await loadCategoryImages(cat.id);
    if (activeCatId !== cat.id) return; // user switched tabs while loading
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
      if (!lightbox.classList.contains('hidden')) {
        lightbox.classList.add('hidden');
      } else if (!modal.classList.contains('hidden')) {
        modal.classList.add('hidden');
      }
    }
  });
}
