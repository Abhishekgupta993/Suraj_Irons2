import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 4000;
const DATA_FILE = path.join(__dirname, 'database.json');
const BACKUP_DIR = path.join(__dirname, 'backups');
const DIST_DIR = path.resolve(__dirname, '..', 'dist');

const VALID_COLLECTIONS = new Set([
  'users',
  'products',
  'orders',
  'quotes',
  'invoices',
  'reviews',
  'coupons',
  'settings',
]);

// Ensure folders exist
if (!fs.existsSync(BACKUP_DIR)) {
  fs.mkdirSync(BACKUP_DIR, { recursive: true });
}

function readDatabase() {
  try {
    if (!fs.existsSync(DATA_FILE)) return null;
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('[DB] Failed to read database.json:', err.message);
    return null;
  }
}

function writeDatabaseAtomic(dbObj) {
  const payload = {
    schemaVersion: '1.0',
    updatedAt: new Date().toISOString(),
    collections: dbObj.collections || {},
  };
  const tmpFile = `${DATA_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(payload, null, 2), 'utf8');
  fs.renameSync(tmpFile, DATA_FILE);
  maybeCreateDailyBackup(payload);
  return payload;
}

function maybeCreateDailyBackup(payload) {
  try {
    const today = new Date().toISOString().slice(0, 10);
    const backupFile = path.join(BACKUP_DIR, `backup-${today}.json`);
    if (!fs.existsSync(backupFile)) {
      fs.writeFileSync(backupFile, JSON.stringify(payload, null, 2), 'utf8');
      // Keep only latest 14 daily backups
      const files = fs
        .readdirSync(BACKUP_DIR)
        .filter((f) => f.startsWith('backup-') && f.endsWith('.json'))
        .sort();
      while (files.length > 14) {
        const oldest = files.shift();
        fs.unlinkSync(path.join(BACKUP_DIR, oldest));
      }
    }
  } catch (err) {
    console.warn('[DB] Backup skipped:', err.message);
  }
}

function parseJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    const MAX_BYTES = 15 * 1024 * 1024; // 15 MB for reference photo uploads
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > MAX_BYTES) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch (err) {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
};

function serveStatic(reqPath, res) {
  if (!fs.existsSync(DIST_DIR)) return false;
  let safePath = reqPath === '/' ? '/index.html' : reqPath;
  safePath = path.normalize(safePath).replace(/^(\.\.(\/|\\|$))+/, '');
  let fullPath = path.join(DIST_DIR, safePath);
  if (!fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
    fullPath = path.join(DIST_DIR, 'index.html');
  }
  const ext = path.extname(fullPath).toLowerCase();
  res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
  fs.createReadStream(fullPath).pipe(res);
  return true;
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://localhost:${PORT}`);
  const pathname = url.pathname;

  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,POST,PUT,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    });
    res.end();
    return;
  }

  try {
    // Health & status check
    if (req.method === 'GET' && pathname === '/api/health') {
      const db = readDatabase();
      const cols = db?.collections || {};
      sendJson(res, 200, {
        ok: true,
        storage: 'server-disk-json',
        dbFile: 'server/database.json',
        initialized: Boolean(db),
        updatedAt: db?.updatedAt || null,
        counts: {
          users: Array.isArray(cols.users) ? cols.users.length : 0,
          products: Array.isArray(cols.products) ? cols.products.length : 0,
          orders: Array.isArray(cols.orders) ? cols.orders.length : 0,
          quotes: Array.isArray(cols.quotes) ? cols.quotes.length : 0,
          invoices: Array.isArray(cols.invoices) ? cols.invoices.length : 0,
          reviews: Array.isArray(cols.reviews) ? cols.reviews.length : 0,
          coupons: Array.isArray(cols.coupons) ? cols.coupons.length : 0,
        },
      });
      return;
    }

    // Fetch full database
    if (req.method === 'GET' && pathname === '/api/data') {
      const db = readDatabase();
      if (!db) {
        sendJson(res, 200, { initialized: false, collections: null, updatedAt: null });
        return;
      }
      sendJson(res, 200, {
        initialized: true,
        updatedAt: db.updatedAt,
        collections: db.collections || {},
      });
      return;
    }

    // Initialize or restore full database
    if (req.method === 'POST' && (pathname === '/api/data/init' || pathname === '/api/data/restore')) {
      const body = await parseJsonBody(req);
      const existing = readDatabase();
      if (pathname === '/api/data/init' && existing?.collections) {
        sendJson(res, 200, { ok: true, skipped: true, updatedAt: existing.updatedAt });
        return;
      }
      const incoming = body.collections || body;
      if (!incoming || typeof incoming !== 'object') {
        sendJson(res, 400, { ok: false, error: 'Invalid collections object' });
        return;
      }
      const filtered = {};
      for (const key of VALID_COLLECTIONS) {
        if (incoming[key] !== undefined) filtered[key] = incoming[key];
      }
      const saved = writeDatabaseAtomic({ collections: filtered });
      sendJson(res, 200, { ok: true, updatedAt: saved.updatedAt });
      return;
    }

    // Save a single collection atomically
    if (req.method === 'PUT' && pathname.startsWith('/api/data/')) {
      const collection = pathname.replace('/api/data/', '').trim();
      if (!VALID_COLLECTIONS.has(collection)) {
        sendJson(res, 400, { ok: false, error: `Unknown collection: ${collection}` });
        return;
      }
      const body = await parseJsonBody(req);
      const current = readDatabase() || { collections: {} };
      current.collections = current.collections || {};
      current.collections[collection] = body.data;
      const saved = writeDatabaseAtomic(current);
      sendJson(res, 200, { ok: true, collection, updatedAt: saved.updatedAt });
      return;
    }

    // Download full JSON backup
    if (req.method === 'GET' && pathname === '/api/backup') {
      const db = readDatabase() || { schemaVersion: '1.0', updatedAt: new Date().toISOString(), collections: {} };
      const filename = `suraj-workshop-backup-${new Date().toISOString().slice(0, 10)}.json`;
      res.writeHead(200, {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Access-Control-Allow-Origin': '*',
      });
      res.end(JSON.stringify(db, null, 2));
      return;
    }

    // Serve built frontend when running production standalone server
    if (!pathname.startsWith('/api/')) {
      if (serveStatic(pathname, res)) return;
    }

    sendJson(res, 404, { ok: false, error: 'Route not found' });
  } catch (err) {
    console.error('[DB Server Error]', err);
    sendJson(res, 500, { ok: false, error: err.message || 'Internal server error' });
  }
});

const HOST = process.env.HOST || '0.0.0.0';
server.listen(PORT, HOST, () => {
  console.log(`\n✅ Suraj Works Permanent Database Server running at http://localhost:${PORT}`);
  console.log(`💾 Storing data permanently in: ${DATA_FILE}`);
  console.log(`🗂️  Daily auto-backups saved in: ${BACKUP_DIR}\n`);
});
