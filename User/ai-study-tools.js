const SUBJECT_SLUGS = [
  'applied-linear-algebra',
  'calculas',
  'computer-architecture-and-organization',
  'computer-networks',
  'data-structures-and-algorithms',
  'database-management-system',
  'design-and-analysis-of-algorithm',
  'digital-logic-design',
  'discrete-mathematics-and-graph-theory',
  'electric-circuits-and-systems',
  'engineering-chemistry',
  'introduction-to-computational-chemistry',
  'lateral-thinking',
  'microprocessors-and-microcontrollers',
  'object-oriented-programming-with-c',
  'operating-systems',
  'parallel-and-distributed-computing',
  'probability-statistics-and-reliability',
  'python-programming',
  'theory-of-computation-and-compiler-design',
  'transform-techniques-and-difference-equations'
];

const MAX_PDF_BYTES = 15 * 1024 * 1024;
const MAX_PDF_PAGES = 30;
const MAX_SOURCE_CHARS = 100000;

function getElement(id) {
  return document.getElementById(id);
}

function setStatus(message, isError) {
  const status = getElement('statusMessage');
  status.textContent = message;
  status.classList.toggle('error', Boolean(isError));
}

function setBusy(isBusy) {
  getElement('summarizeButton').disabled = isBusy;
  getElement('questionsButton').disabled = isBusy;
}

function setSourceMode(mode) {
  getElement('uploadSource').hidden = mode !== 'upload';
  getElement('resourceSource').hidden = mode !== 'resource';
}

function isPdfResource(resource) {
  if (!resource || typeof resource.fileUrl !== 'string') return false;
  try {
    const url = new URL(resource.fileUrl, window.location.origin);
    return url.origin === window.location.origin &&
      url.pathname.startsWith('/User/materials/') &&
      url.pathname.toLowerCase().endsWith('.pdf');
  } catch {
    return false;
  }
}

async function loadSubjects() {
  const subjectSelect = getElement('subjectSelect');
  const subjectResults = await Promise.allSettled(SUBJECT_SLUGS.map(async slug => {
    const response = await fetch(`../content/materials/${slug}.json`);
    if (!response.ok) throw new Error(`Could not load ${slug}`);
    const data = await response.json();
    return { slug, subject: data.subject, resources: data.resources };
  }));
  const subjects = subjectResults
    .filter(result => result.status === 'fulfilled')
    .map(result => result.value)
    .filter(entry => typeof entry.subject === 'string' && Array.isArray(entry.resources))
    .sort((left, right) => left.subject.localeCompare(right.subject));

  subjectSelect.replaceChildren(new Option('Choose a subject', ''));
  subjects.forEach(entry => {
    const option = new Option(entry.subject, entry.slug);
    subjectSelect.add(option);
  });
  if (subjects.length === 0) {
    subjectSelect.replaceChildren(new Option('Course resources could not be loaded', ''));
    setStatus('Could not load course resources. You can still upload a PDF.', true);
  }
}

async function loadResources(slug) {
  const resourceSelect = getElement('resourceSelect');
  resourceSelect.disabled = true;
  resourceSelect.replaceChildren(new Option('Loading PDFs...', ''));
  if (!slug) {
    resourceSelect.replaceChildren(new Option('Choose a subject first', ''));
    return;
  }

  const response = await fetch(`../content/materials/${slug}.json`);
  if (!response.ok) throw new Error('Could not load resources for this subject.');
  const data = await response.json();
  const resources = (Array.isArray(data.resources) ? data.resources : [])
    .filter(isPdfResource);

  resourceSelect.replaceChildren(new Option(
    resources.length ? 'Choose a course PDF' : 'No course PDFs available',
    ''
  ));
  resources.forEach((resource, index) => {
    const option = new Option(resource.fileName || `PDF ${index + 1}`, resource.fileUrl);
    resourceSelect.add(option);
  });
  resourceSelect.disabled = resources.length === 0;
}

async function getSelectedPdf() {
  const sourceMode = document.querySelector('input[name="sourceMode"]:checked').value;
  if (sourceMode === 'upload') {
    const file = getElement('pdfUpload').files[0];
    if (!file) throw new Error('Choose a PDF file first.');
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      throw new Error('Please select a PDF file.');
    }
    if (file.size > MAX_PDF_BYTES) throw new Error('PDFs must be 15 MB or smaller.');
    return file;
  }

  const fileUrl = getElement('resourceSelect').value;
  if (!fileUrl) throw new Error('Choose a course PDF first.');
  const url = new URL(fileUrl, window.location.origin);
  if (url.origin !== window.location.origin || !url.pathname.startsWith('/User/materials/')) {
    throw new Error('This course PDF URL is not allowed.');
  }
  const response = await fetch(url.href);
  if (!response.ok) throw new Error(`Could not download the selected PDF (${response.status}).`);
  const blob = await response.blob();
  if (blob.size > MAX_PDF_BYTES) throw new Error('PDFs must be 15 MB or smaller.');
  return new File([blob], url.pathname.split('/').pop() || 'course-resource.pdf', {
    type: 'application/pdf'
  });
}

async function extractPdfText(file) {
  if (!window.pdfjsLib) throw new Error('PDF reader could not load. Refresh the page and try again.');
  window.pdfjsLib.GlobalWorkerOptions.workerSrc =
    'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  const documentTask = window.pdfjsLib.getDocument({ data: await file.arrayBuffer() });
  const pdf = await documentTask.promise;
  const pageCount = Math.min(pdf.numPages, MAX_PDF_PAGES);
  const pages = [];

  for (let pageNumber = 1; pageNumber <= pageCount; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber);
    const content = await page.getTextContent();
    pages.push(content.items.map(item => item.str || '').join(' '));
    if (pages.join('\n').length >= MAX_SOURCE_CHARS) break;
  }

  const text = pages.join('\n\n').replace(/[ \t]+/g, ' ').trim().slice(0, MAX_SOURCE_CHARS);
  if (text.length < 100) {
    throw new Error('Very little selectable text was found. Scanned/image-only PDFs need OCR before use.');
  }
  return {
    text,
    wasTruncated: pdf.numPages > MAX_PDF_PAGES || text.length >= MAX_SOURCE_CHARS
  };
}

async function requestAiResult(action, text) {
  const response = await fetch('/api/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, text })
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.error || `AI request failed (${response.status}).`);
  }
  if (typeof payload.result !== 'string' || !payload.result.trim()) {
    throw new Error('The AI service returned an empty result. Please try again.');
  }
  return payload.result;
}

async function runTool(action) {
  setBusy(true);
  getElement('resultCard').hidden = true;
  setStatus('Reading PDF text...', false);

  try {
    const file = await getSelectedPdf();
    const extracted = await extractPdfText(file);
    setStatus('Generating your result with Gemini...', false);
    const result = await requestAiResult(action, extracted.text);
    getElement('resultContent').textContent = result;
    getElement('resultCard').hidden = false;
    setStatus(
      extracted.wasTruncated
        ? `Done. Only the first ${MAX_PDF_PAGES} pages or ${MAX_SOURCE_CHARS.toLocaleString()} characters were used.`
        : 'Done.',
      false
    );
    getElement('resultCard').scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (error) {
    setStatus(error.message || 'The request failed. Please try again.', true);
  } finally {
    setBusy(false);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('input[name="sourceMode"]').forEach(input => {
    input.addEventListener('change', () => setSourceMode(input.value));
  });

  getElement('subjectSelect').addEventListener('change', async event => {
    try {
      await loadResources(event.target.value);
      setStatus('', false);
    } catch (error) {
      setStatus(error.message, true);
    }
  });

  getElement('summarizeButton').addEventListener('click', () => runTool('summarize'));
  getElement('questionsButton').addEventListener('click', () => runTool('questions'));
  getElement('copyButton').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(getElement('resultContent').textContent);
      setStatus('Result copied to clipboard.', false);
    } catch {
      setStatus('Could not access the clipboard. Select and copy the result manually.', true);
    }
  });

  loadSubjects().catch(error => {
    setStatus(error.message || 'Could not load course resources.', true);
  });
});
