import express from 'express';
import path from 'node:path';
import { queryCatalog } from './lib/catalog.ts';

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.get('/api/videos', (req, res) => {
  const result = queryCatalog({
    offset: typeof req.query.offset === 'string' ? req.query.offset : undefined,
    limit: typeof req.query.limit === 'string' ? req.query.limit : undefined,
    q: typeof req.query.q === 'string' ? req.query.q : undefined,
    kind: typeof req.query.kind === 'string' ? req.query.kind : undefined,
  });

  res.json(result);
});

async function configureApp() {
  if (process.env.NODE_ENV !== 'production' && !process.env.VERCEL) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(import.meta.dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  if (!process.env.VERCEL) {
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  }
}

void configureApp();

export default app;
