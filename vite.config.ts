/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  // 1. Load Vite environment variables
  const env = loadEnv(mode, process.cwd(), '');
  for (const key of Object.keys(env)) {
    if (process.env[key] === undefined) {
      process.env[key] = env[key];
    }
  }

  // 2. Load .env.local if present for local server-side Gemini execution
  const envLocalPath = path.resolve(process.cwd(), '.env.local');
  if (fs.existsSync(envLocalPath)) {
    const lines = fs.readFileSync(envLocalPath, 'utf-8').split('\n');
    for (const line of lines) {
      const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
      if (match && match[1]) {
        const key = match[1];
        let val = match[2] ?? '';
        val = val.trim().replace(/^['"]|['"]$/g, '');
        process.env[key] = val;
      }
    }
  }

  return {
    plugins: [
      react(),
      {
        name: 'local-api-plan-bridge',
        configureServer(server) {
          server.middlewares.use(async (req, res, next) => {
            const urlPath = req.url ? req.url.split('?')[0] : '';
            if (urlPath === '/api/plan') {
              let bodyStr = '';
              req.on('data', (chunk: Buffer) => {
                bodyStr += chunk.toString();
              });

              req.on('end', async () => {
                try {
                  const body = bodyStr ? JSON.parse(bodyStr) : undefined;
                  const module = await server.ssrLoadModule('/api/plan.ts');
                  const handler = module.default;

                  // Create Vercel-compatible mock response
                  const vercelRes = Object.assign(res, {
                    status(statusCode: number) {
                      res.statusCode = statusCode;
                      return vercelRes;
                    },
                    json(data: unknown) {
                      res.setHeader('Content-Type', 'application/json');
                      res.end(JSON.stringify(data));
                      return vercelRes;
                    },
                    send(data: unknown) {
                      if (typeof data === 'object') {
                        res.setHeader('Content-Type', 'application/json');
                        res.end(JSON.stringify(data));
                      } else {
                        res.end(String(data));
                      }
                      return vercelRes;
                    },
                  });

                  const vercelReq = Object.assign(req, {
                    body,
                    query: {},
                    cookies: {},
                  });

                  await handler(vercelReq, vercelRes);
                } catch (err: unknown) {
                  const errorMsg =
                    err instanceof Error ? err.message : 'Internal Server Error';
                  if (!res.headersSent) {
                    res.statusCode = 500;
                    res.setHeader('Content-Type', 'application/json');
                    res.end(JSON.stringify({ error: errorMsg }));
                  }
                }
              });
            } else {
              next();
            }
          });
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    test: {
      globals: true,
      environment: 'jsdom',
      setupFiles: ['./src/test/setup.ts'],
      include: ['src/**/*.test.{ts,tsx}', 'tests/**/*.test.{ts,tsx}'],
    },
  };
});
