import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

interface CatalogItem {
  id: string;
  drive_id: string;
  title: string;
  kind: 'video' | 'image';
  hd: boolean;
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const catalogPath = path.resolve(__dirname, 'data', 'catalog.json');
let catalog: CatalogItem[] = [];

try {
  const raw = fs.readFileSync(catalogPath, 'utf-8');
  catalog = JSON.parse(raw) as CatalogItem[];
} catch (error) {
  console.error('Failed to load catalog.json:', error);
}

const hasImages = catalog.some((item) => item.kind === 'image');

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.get('/api/videos', (req, res) => {
    const rawOffset = Number.parseInt(String(req.query.offset ?? '0'), 10);
    const rawLimit = Number.parseInt(String(req.query.limit ?? '24'), 10);
    const offset = Number.isFinite(rawOffset) && rawOffset >= 0 ? rawOffset : 0;
    const limit = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, 60) : 24;
    const query = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
    const kind = typeof req.query.kind === 'string' ? req.query.kind : '';

    let filtered = catalog;

    if (kind === 'video' || kind === 'image') {
      filtered = filtered.filter((item) => item.kind === kind);
    }

    if (query) {
      filtered = filtered.filter((item) => item.title.toLowerCase().includes(query));
    }

    const items = filtered.slice(offset, offset + limit);

    res.json({
      total: filtered.length,
      items,
      has_images: hasImages,
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
