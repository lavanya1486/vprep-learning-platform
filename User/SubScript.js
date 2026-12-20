const STATIC_MATERIALS_BASE = '../content/materials';

// ========== UTILITIES ==========

function formatDate(dateString) {
  if (!dateString) return "Unknown";

  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return "Unknown";
    }

    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');

    return `${day}/${month}/${year} ${hours}:${minutes}`;
  } catch (e) {
    console.error('Date formatting error:', e);
    return "Unknown";
  }
}

function getTypeTag(type) {
  const labels = {
    notes: 'Notes',
    assignment: 'Assignment',
    pyq: 'PYQ'
  };
  const label = labels[type] || labels.notes;
  return `<span class="material-type-tag">${label}</span>`;
}

function closePdfViewer() {
  const viewerSection = document.getElementById('viewerSection');
  const pdfFrame = document.getElementById('pdfFrame');
  if (viewerSection) viewerSection.style.display = 'none';
  if (pdfFrame) pdfFrame.src = '';
}

function viewMaterial(fileUrl) {
  const file = new URL(fileUrl, window.location.href);
  const officeExtensions = ['.doc', '.docx', '.ppt', '.pptx', '.xls', '.xlsx'];
  const isOfficeFile = officeExtensions.some(extension =>
    file.pathname.toLowerCase().endsWith(extension)
  );

  if (isOfficeFile) {
    const viewer = new URL('https://view.officeapps.live.com/op/embed.aspx');
    viewer.searchParams.set('src', file.href);
    window.open(viewer.href, '_blank', 'noopener,noreferrer');
    return;
  }

  window.open(file.href, '_blank', 'noopener,noreferrer');
}


function downloadPdf(fileUrl, fileName) {
  const link = document.createElement('a');
  link.href = fileUrl;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
}

function toggleMenu() {
  const navLinks = document.querySelector('.navLinks');
  const hamburger = document.querySelector('.hamburger');
  if (navLinks) {
    navLinks.classList.toggle('active');
  }
  if (hamburger) {
    const isExpanded = hamburger.getAttribute('aria-expanded') === 'true';
    hamburger.setAttribute('aria-expanded', String(!isExpanded));
  }
}

function applySubjectTheme(isDark) {
  document.body.classList.toggle('dark-theme', isDark);
  const button = document.querySelector('.theme-toggle');
  if (!button) return;
  button.textContent = isDark ? '☀' : '☾';
  button.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
}

function addAiStudyToolsNavLink() {
  const navLinks = document.querySelector('.navLinks');
  if (!navLinks || navLinks.querySelector('a[href="ai-study-tools.html"]')) return;

  const item = document.createElement('li');
  const link = document.createElement('a');
  link.href = 'ai-study-tools.html';
  link.textContent = 'AI Study Tools';
  item.appendChild(link);
  navLinks.appendChild(item);
}

function addSubjectThemeToggle() {
  const nav = document.getElementById('navBar');
  const hamburger = nav && nav.querySelector('.hamburger');
  if (!nav || !hamburger) return;

  const button = document.createElement('button');
  button.className = 'theme-toggle';
  button.type = 'button';
  button.title = 'Toggle color theme';
  button.addEventListener('click', () => {
    const isDark = !document.body.classList.contains('dark-theme');
    localStorage.setItem('vprep-theme', isDark ? 'dark' : 'light');
    applySubjectTheme(isDark);
  });
  nav.insertBefore(button, hamburger);
  applySubjectTheme(localStorage.getItem('vprep-theme') === 'dark');
}

async function checkViewsAllowed() {
  return { allowed: true, remaining: null };
}

// ==================== MAIN FUNCTIONS ====================

function detectSubjectName() {
  const heading = document.querySelector('h1.heading');
  if (heading) {
    return heading.textContent.trim();
  }

  const title = document.title.replace(' Materials', '').trim();
  return title || 'Unknown Subject';
}

async function loadMaterials(subjectName) {
  if (!document.getElementById('materialsBody')) return;

  const info = document.getElementById('materialsInfo');
  const noMaterials = document.getElementById('noMaterials');
  const tbody = document.getElementById('materialsBody');

  if (info) info.textContent = `Loading materials for ${subjectName}...`;
  if (tbody) tbody.innerHTML = '';

  try {
    const slug = subjectName
      .toLowerCase()
      .replace(/&/g, 'and')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const res = await fetch(`${STATIC_MATERIALS_BASE}/${slug}.json`);

    if (res.status === 404) {
      window.allFiles = [];
    } else if (!res.ok) {
      throw new Error(`Materials file failed: ${res.status}`);
    } else {
      const data = await res.json();
      window.allFiles = Array.isArray(data) ? data : (data.resources || []);
    }

    if (!window.allFiles || window.allFiles.length === 0) {
      if (info) info.textContent = '';
      if (noMaterials) noMaterials.style.display = 'block';
      return;
    }
    if (noMaterials) noMaterials.style.display = 'none';
    if (info) info.textContent = '';
    renderTable();
  } catch (error) {
    console.error('Error loading materials:', error);
    if (info) {
      info.textContent = `Error loading materials: ${error.message}`;
    }
    if (noMaterials) noMaterials.style.display = 'block';
  }
}

function renderTable() {
  const tbody = document.getElementById('materialsBody');
  const typeFilter = document.getElementById('typeFilter');

  if (!tbody || !typeFilter || !window.allFiles) return;

  tbody.innerHTML = '';

  const filterValue = typeFilter.value;
  const filtered = window.allFiles.filter(f => {
    if (filterValue === 'all') return true;
    return (f.fileType || '').toLowerCase() === filterValue.toLowerCase();
  });

  if (filtered.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="3" style="text-align: center; padding: 20px;">
          No materials found for this filter
        </td>
      </tr>
    `;
    return;
  }

  filtered.forEach(f => {
    const tr = document.createElement('tr');
    const uploaded = f.uploadDate ? formatDate(f.uploadDate) : '—';
    const type = (f.fileType || 'notes').toLowerCase();
    const typeTag = getTypeTag(type);

    tr.innerHTML = `
      <td>
        ${f.fileName}
        <div style="font-size: 0.8rem; color: #888; margin-top: 4px;">
          ${uploaded}
        </div>
      </td>
      <td>${typeTag}</td>
      <td>
        <button type="button" class="view-btn"
                onclick="viewMaterial('${f.fileUrl}')">
          View
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

// ==================== EVENT LISTENERS ====================
document.addEventListener('DOMContentLoaded', () => {
  const subjectName = detectSubjectName();
  console.log('ðŸ“š Loading materials for:', subjectName);
  loadMaterials(subjectName);

  addAiStudyToolsNavLink();
  addSubjectThemeToggle();

  const typeFilter = document.getElementById('typeFilter');
  if (typeFilter) {
    typeFilter.addEventListener('change', () => renderTable());
  }
});
