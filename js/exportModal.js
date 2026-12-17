import { exportGroupToBinarySTL } from './stlExporter.js';
import { TEACHER_UPLOAD_URL } from './uploadConfig.js';

/**
 * Chunk-safe ArrayBuffer -> Base64 encoder for binary STL files.
 */
function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode.apply(null, chunk);
  }
  return btoa(binary);
}

function sanitizeSegment(str) {
  return (str || '')
    .trim()
    .replace(/[^a-zA-Z0-9_\-\uAC00-\uD7A3 ]/g, '')
    .replace(/\s+/g, '-')
    .slice(0, 32);
}

/**
 * Shared 2-option Export STL Modal (Download Locally + Send to Teacher Google Drive).
 */
export function initExportModal({
  activity,
  getRootGroup,
  getBaseSlug,
  beforeExport,
  afterExport,
  showToast
}) {
  const openBtn = document.getElementById('btn-export-stl');
  const modal = document.getElementById('export-modal');
  const closeBtn = document.getElementById('btn-close-export');
  const nameInput = document.getElementById('inp-student-name');
  const classInput = document.getElementById('inp-student-class');
  const titleInput = document.getElementById('inp-design-title');
  const previewEl = document.getElementById('export-filename-preview');
  const downloadBtn = document.getElementById('btn-export-local');
  const uploadBtn = document.getElementById('btn-export-upload');
  const statusEl = document.getElementById('export-status');

  if (!openBtn || !modal) return;

  // Remember student name & class across exports in the same browser
  try {
    nameInput.value = localStorage.getItem('karch_student_name') || '';
    classInput.value = localStorage.getItem('karch_student_class') || '';
  } catch {
    // ignore storage restrictions
  }

  function buildFilename() {
    const student = sanitizeSegment(nameInput.value);
    const title = sanitizeSegment(titleInput?.value || '');
    const fallback = sanitizeSegment(activity) || 'design';
    const parts = [student, title || fallback].filter(Boolean);
    return `${parts.join('-')}.stl`;
  }

  function updatePreview() {
    previewEl.textContent = buildFilename();
  }

  function setStatus(type, html) {
    if (!html) {
      statusEl.className = 'export-status hidden';
      statusEl.innerHTML = '';
      return;
    }
    statusEl.className = `export-status ${type}`;
    statusEl.innerHTML = html;
  }

  function generateSTLBuffer() {
    if (beforeExport) beforeExport();
    try {
      return exportGroupToBinarySTL(getRootGroup());
    } finally {
      if (afterExport) afterExport();
    }
  }

  nameInput.addEventListener('input', () => {
    updatePreview();
    setStatus('', '');
    try { localStorage.setItem('karch_student_name', nameInput.value); } catch {}
  });

  if (titleInput) {
    titleInput.addEventListener('input', () => {
      updatePreview();
      setStatus('', '');
    });
  }

  classInput.addEventListener('input', () => {
    try { localStorage.setItem('karch_student_class', classInput.value); } catch {}
  });

  openBtn.addEventListener('click', () => {
    updatePreview();
    setStatus('', '');
    modal.classList.remove('hidden');
    if (!nameInput.value.trim()) {
      setTimeout(() => nameInput.focus(), 50);
    }
  });

  closeBtn.addEventListener('click', () => modal.classList.add('hidden'));
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.add('hidden');
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
      modal.classList.add('hidden');
    }
  });

  // Option 1: Local Download
  downloadBtn.addEventListener('click', () => {
    const filename = buildFilename();
    const buffer = generateSTLBuffer();
    const blob = new Blob([buffer], { type: 'application/octet-stream' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);

    setStatus('success', `✅ Downloaded <strong>${filename}</strong> to your computer!`);
    if (showToast) showToast(`⬇️ Downloaded ${filename}!`);
  });

  // Option 2: Upload to Teacher's Google Drive
  uploadBtn.addEventListener('click', async () => {
    const studentName = nameInput.value.trim();
    if (!studentName) {
      setStatus('error', '✏️ Please type your <strong>Name</strong> first so your teacher knows whose 3D print this is!');
      nameInput.focus();
      return;
    }

    if (!TEACHER_UPLOAD_URL || !TEACHER_UPLOAD_URL.startsWith('http')) {
      setStatus(
        'warn',
        '⚙️ Teacher upload link is not connected yet. Paste your Google Apps Script URL into <code>js/uploadConfig.js</code> (or use <strong>Download to Computer</strong> for now).'
      );
      return;
    }

    const filename = buildFilename();
    uploadBtn.disabled = true;
    downloadBtn.disabled = true;
    setStatus('loading', '☁️ Uploading your 3D model to your teacher’s Google Drive…');

    try {
      const buffer = generateSTLBuffer();
      const stlBase64 = arrayBufferToBase64(buffer);

      const resp = await fetch(TEACHER_UPLOAD_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          studentName,
          className: classInput.value.trim(),
          activity,
          filename,
          stlBase64
        })
      });

      const result = await resp.json().catch(() => ({ ok: resp.ok }));
      if (!resp.ok || result.ok === false) {
        throw new Error(result.error || `HTTP ${resp.status}`);
      }

      setStatus('success', `🎉 Sent <strong>${result.fileName || filename}</strong> straight to your teacher!`);
      if (showToast) showToast(`☁️ Uploaded ${filename} to Teacher!`);
    } catch (err) {
      console.error('Upload failed:', err);
      setStatus(
        'error',
        `❌ Upload couldn't finish (${err.message}). Try again or click <strong>Download to Computer</strong> as a backup!`
      );
    } finally {
      uploadBtn.disabled = false;
      downloadBtn.disabled = false;
    }
  });
}
