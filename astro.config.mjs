import { defineConfig } from 'astro/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.csv': 'text/csv; charset=utf-8',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
};

/**
 * Serves `./projects` in dev and copies `./projects` into `dist/projects` on build,
 * keeping the root `projects/` directory completely untouched.
 */
function copyProjectsIntegration() {
  const projectsDir = path.resolve(process.cwd(), 'projects');

  return {
    name: 'static-projects-passthrough',
    hooks: {
      'astro:server:setup'({ server }) {
        server.middlewares.use('/projects', (req, res, next) => {
          const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
          const target = path.resolve(projectsDir, `.${urlPath}`);
          if (!target.startsWith(projectsDir)) {
            res.statusCode = 403;
            res.end('Forbidden');
            return;
          }

          let filePath = target;
          if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
            if (!urlPath.endsWith('/')) {
              res.statusCode = 301;
              res.setHeader('Location', `/projects${urlPath}/`);
              res.end();
              return;
            }
            filePath = path.join(filePath, 'index.html');
          }

          if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
            const ext = path.extname(filePath).toLowerCase();
            res.setHeader('Content-Type', MIME_TYPES[ext] || 'application/octet-stream');
            fs.createReadStream(filePath).pipe(res);
            return;
          }

          next();
        });
      },
      'astro:build:done'({ dir }) {
        const outDir = fileURLToPath(dir);
        if (fs.existsSync(projectsDir)) {
          fs.cpSync(projectsDir, path.join(outDir, 'projects'), { recursive: true });
        }
      },
    },
  };
}

export default defineConfig({
  output: 'static',
  build: {
    format: 'file',
  },
  integrations: [copyProjectsIntegration()],
});
