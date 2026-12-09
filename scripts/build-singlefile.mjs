import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { build } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const tempDistDir = path.resolve(rootDir, 'dist-single-tmp');
const outDir = path.resolve(rootDir, 'standalone');
const localCopyDir = path.resolve(rootDir, '..', '单文件离线版');

function mockPwaRegisterPlugin() {
  const virtualId = 'virtual:pwa-register';
  const resolvedId = `\0${virtualId}`;
  return {
    name: 'mock-pwa-register-for-singlefile',
    resolveId(id) {
      if (id === virtualId) return resolvedId;
      return null;
    },
    load(id) {
      if (id === resolvedId) {
        return 'export function registerSW() { return () => {}; }\n';
      }
      return null;
    },
  };
}

async function main() {
  fs.rmSync(tempDistDir, { recursive: true, force: true });

  await build({
    root: rootDir,
    base: './',
    plugins: [react(), tailwindcss(), mockPwaRegisterPlugin()],
    resolve: {
      alias: {
        '@': rootDir,
      },
    },
    build: {
      outDir: tempDistDir,
      emptyOutDir: true,
      assetsInlineLimit: 100 * 1024 * 1024,
      cssCodeSplit: false,
      copyPublicDir: false,
      rollupOptions: {
        output: {
          format: 'iife',
          inlineDynamicImports: true,
          entryFileNames: 'bundle.js',
          assetFileNames: 'bundle.[ext]',
        },
      },
    },
  });

  const htmlPath = path.join(tempDistDir, 'index.html');
  let html = fs.readFileSync(htmlPath, 'utf8');

  // Remove external Google Fonts and local PWA icon links so offline file:// opens cleanly without 404/timeouts
  html = html.replace(/<link[^>]*fonts\.googleapis\.com[^>]*>\s*/gi, '');
  html = html.replace(/<link[^>]*fonts\.gstatic\.com[^>]*>\s*/gi, '');
  html = html.replace(
    /<link[^>]*rel=["'](?:apple-touch-icon|icon|manifest)["'][^>]*>\s*/gi,
    ''
  );

  // Inline stylesheet(s)
  html = html.replace(
    /<link\s+rel="stylesheet"[^>]*href="([^"]+\.css)"[^>]*>/gi,
    (_match, href) => {
      const cssFile = path.resolve(tempDistDir, href.replace(/^\.\//, ''));
      const css = fs.readFileSync(cssFile, 'utf8').replace(/<\/style/gi, '<\\/style');
      return `<style>\n${css}\n</style>`;
    }
  );

  // Strip head module script tag and inject IIFE script safely right before </body>
  let inlinedScript = '';
  html = html.replace(
    /<script[^>]*src="([^"]+\.js)"[^>]*><\/script>/gi,
    (_match, src) => {
      const jsFile = path.resolve(tempDistDir, src.replace(/^\.\//, ''));
      const js = fs.readFileSync(jsFile, 'utf8').replace(/<\/script/gi, '<\\/script');
      inlinedScript = `<script>\n${js}\n</script>`;
      return '';
    }
  );

  if (!inlinedScript) {
    throw new Error('Failed to locate built JS bundle to inline.');
  }

  html = html.replace('</body>', () => `${inlinedScript}\n  </body>`);

  fs.mkdirSync(outDir, { recursive: true });
  const repoOutFile = path.join(outDir, 'index.html');
  fs.writeFileSync(repoOutFile, html, 'utf8');

  fs.mkdirSync(localCopyDir, { recursive: true });
  const localOutFile = path.join(localCopyDir, 'index.html');
  fs.writeFileSync(localOutFile, html, 'utf8');

  fs.rmSync(tempDistDir, { recursive: true, force: true });

  const sizeMB = (Buffer.byteLength(html, 'utf8') / (1024 * 1024)).toFixed(2);
  console.log(`Single-file HTML generated: ${repoOutFile} (${sizeMB} MB)`);
  console.log(`Local copy written: ${localOutFile} (${sizeMB} MB)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
