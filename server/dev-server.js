const fs = require('node:fs/promises');
const http = require('node:http');
const path = require('node:path');
const { handleAiRequest } = require('./ai-handler');

const ROOT = path.resolve(__dirname, '..');
const MAX_REQUEST_BYTES = 512 * 1024;
const CONTENT_TYPES = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.pdf': 'application/pdf',
  '.png': 'image/png',
  '.svg': 'image/svg+xml'
};

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, {
    'Cache-Control': 'no-store',
    'Content-Type': 'application/json; charset=utf-8'
  });
  response.end(JSON.stringify(payload));
}

async function readRequestBody(request) {
  const chunks = [];
  let bytesRead = 0;
  for await (const chunk of request) {
    bytesRead += chunk.length;
    if (bytesRead > MAX_REQUEST_BYTES) {
      const error = new Error('Request body exceeds the 512 KB limit.');
      error.statusCode = 413;
      throw error;
    }
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString('utf8');
}

async function serveStaticFile(request, response, pathname) {
  let decodedPath;
  try {
    decodedPath = decodeURIComponent(pathname);
  } catch {
    response.writeHead(400).end('Invalid URL path.');
    return;
  }

  const filePath = path.resolve(ROOT, `.${decodedPath}`);
  const relativePath = path.relative(ROOT, filePath);
  if (
    relativePath.startsWith('..') ||
    path.isAbsolute(relativePath) ||
    relativePath.split(path.sep).some(part => part.startsWith('.'))
  ) {
    response.writeHead(404).end('Not found.');
    return;
  }

  let resolvedPath = filePath;
  if (decodedPath === '/') resolvedPath = path.join(ROOT, 'index.html');

  try {
    const stats = await fs.stat(resolvedPath);
    if (stats.isDirectory()) resolvedPath = path.join(resolvedPath, 'index.html');
    const contents = await fs.readFile(resolvedPath);
    response.writeHead(200, {
      'Content-Length': contents.length,
      'Content-Type': CONTENT_TYPES[path.extname(resolvedPath).toLowerCase()] || 'application/octet-stream',
      'X-Content-Type-Options': 'nosniff'
    });
    response.end(request.method === 'HEAD' ? undefined : contents);
  } catch (error) {
    if (error.code === 'ENOENT' || error.code === 'EISDIR') {
      response.writeHead(404).end('Not found.');
      return;
    }
    console.error('Static file request failed:', error);
    response.writeHead(500).end('Could not serve this file.');
  }
}

const server = http.createServer(async (request, response) => {
  let pathname;
  try {
    pathname = new URL(request.url, 'http://localhost').pathname;
  } catch {
    response.writeHead(400).end('Invalid request URL.');
    return;
  }

  if (pathname === '/api/generate') {
    try {
      const body = request.method === 'POST' ? await readRequestBody(request) : undefined;
      const result = await handleAiRequest(request.method, body);
      sendJson(response, result.statusCode, result.payload);
    } catch (error) {
      const statusCode = error.statusCode || 500;
      if (statusCode === 500) console.error('AI API request failed:', error);
      sendJson(response, statusCode, {
        error: statusCode === 413 ? error.message : 'The AI request could not be processed.'
      });
    }
    return;
  }

  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end('Method not allowed.');
    return;
  }
  await serveStaticFile(request, response, pathname);
});

const port = Number(process.env.PORT || 3000);
server.listen(port, '127.0.0.1', () => {
  console.log(`VPrep local server listening at http://127.0.0.1:${port}`);
  console.log(`Open http://127.0.0.1:${port}/User/VPrepMain.html`);
});
