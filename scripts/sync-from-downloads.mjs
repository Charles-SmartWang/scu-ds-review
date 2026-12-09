import { execSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const downloadsDir = path.join(os.homedir(), 'Downloads');
const repoUrl = 'https://github.com/Charles-SmartWang/scu-ds-review.git';
const pagesUrl = 'https://charles-smartwang.github.io/scu-ds-review/';
const EXPECTED_APP_MARKER = '数据结构与算法设计';

function logStep(step, msg) {
  console.log(`\n[${step}] ${msg}`);
}

function run(cmd, cwd = rootDir) {
  execSync(cmd, { cwd, stdio: 'inherit', shell: true });
}

function runWithRetry(cmd, cwd = rootDir, retries = 3) {
  for (let i = 1; i <= retries; i++) {
    try {
      run(cmd, cwd);
      return;
    } catch (err) {
      if (i === retries) throw err;
      console.log(`网络波动，2 秒后自动第 ${i + 1} 次重试: ${cmd}`);
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 2000);
    }
  }
}

function readZipMetadataName(zipPath) {
  const psScript = `
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    $z = [System.IO.Compression.ZipFile]::OpenRead('${zipPath.replace(/'/g, "''")}')
    try {
      $e = $z.GetEntry('metadata.json')
      if ($e) {
        $r = New-Object System.IO.StreamReader($e.Open(), [System.Text.Encoding]::UTF8)
        Write-Output $r.ReadToEnd()
        $r.Close()
      }
    } finally { $z.Dispose() }
  `;
  const res = spawnSync('powershell', ['-NoProfile', '-Command', psScript], {
    encoding: 'utf8',
  });
  if (res.status !== 0 || !res.stdout.trim()) return null;
  try {
    const meta = JSON.parse(res.stdout.trim());
    return typeof meta.name === 'string' ? meta.name : null;
  } catch {
    return null;
  }
}

function findLatestExportZip() {
  if (!fs.existsSync(downloadsDir)) {
    throw new Error(`未找到下载目录：${downloadsDir}`);
  }
  const zips = fs
    .readdirSync(downloadsDir)
    .filter((f) => f.toLowerCase().endsWith('.zip'))
    .map((f) => {
      const fullPath = path.join(downloadsDir, f);
      return { name: f, fullPath, mtimeMs: fs.statSync(fullPath).mtimeMs };
    })
    .sort((a, b) => b.mtimeMs - a.mtimeMs);

  for (const z of zips) {
    const appName = readZipMetadataName(z.fullPath);
    if (appName && appName.includes(EXPECTED_APP_MARKER)) {
      return z;
    }
  }
  throw new Error(
    `在 ${downloadsDir} 中未找到包含“${EXPECTED_APP_MARKER}”的 AI Studio 导出包 (.zip)。`
  );
}

function extractZip(zipPath, destDir) {
  fs.rmSync(destDir, { recursive: true, force: true });
  fs.mkdirSync(destDir, { recursive: true });
  const psScript = `
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    [System.IO.Compression.ZipFile]::ExtractToDirectory('${zipPath.replace(/'/g, "''")}', '${destDir.replace(/'/g, "''")}')
  `;
  const res = spawnSync('powershell', ['-NoProfile', '-Command', psScript], {
    stdio: 'inherit',
  });
  if (res.status !== 0) {
    throw new Error('解压导出包失败');
  }
}

function mergePackageJson(srcPkgPath, destPkgPath) {
  const srcPkg = JSON.parse(fs.readFileSync(srcPkgPath, 'utf8'));
  const oldPkg = fs.existsSync(destPkgPath)
    ? JSON.parse(fs.readFileSync(destPkgPath, 'utf8'))
    : {};

  const depsChanged =
    JSON.stringify(srcPkg.dependencies || {}) !==
      JSON.stringify(oldPkg.dependencies || {}) ||
    JSON.stringify(srcPkg.devDependencies || {}) !==
      JSON.stringify(oldPkg.devDependencies || {});

  srcPkg.scripts = {
    ...(srcPkg.scripts || {}),
    'build:single': 'node scripts/build-singlefile.mjs',
    'sync:github': 'node scripts/sync-from-downloads.mjs',
  };

  fs.writeFileSync(destPkgPath, `${JSON.stringify(srcPkg, null, 2)}\n`, 'utf8');
  return depsChanged;
}

function syncViteConfig(srcPath, destPath) {
  let content = fs.readFileSync(srcPath, 'utf8');
  if (!/\bbase\s*:/.test(content)) {
    content = content.replace(
      /(defineConfig\s*\([^)]*\)\s*=>\s*\{\s*return\s*\{)/,
      `$1\n    base: './',`
    );
  }
  // Adapt root-relative PWA paths to work under GitHub Pages subpaths (/scu-ds-review/)
  content = content
    .replace(/(\bid\s*:\s*)['"]\/['"]/g, "$1'./'")
    .replace(/(\bstart_url\s*:\s*)['"]\/['"]/g, "$1'./'")
    .replace(/(\bscope\s*:\s*)['"]\/['"]/g, "$1'./'")
    .replace(/(\bsrc\s*:\s*)['"]\/(pwa-[^'"]+)['"]/g, "$1'./$2'");
  fs.writeFileSync(destPath, content, 'utf8');
}

function syncIndexHtml(srcPath, destPath) {
  let content = fs.readFileSync(srcPath, 'utf8');
  content = content.replace(
    /(href=(["']))\/(apple-touch-icon\.png|icon\.svg|pwa-[^"']+)\2/gi,
    '$1./$3$2'
  );
  fs.writeFileSync(destPath, content, 'utf8');
}

function syncSourceFiles(extractedDir) {
  // Replace clean source directories (preserve node_modules, .git, scripts, standalone, README.md, .gitignore)
  for (const dirName of ['src', 'public']) {
    const srcSub = path.join(extractedDir, dirName);
    const destSub = path.join(rootDir, dirName);
    if (fs.existsSync(srcSub)) {
      fs.rmSync(destSub, { recursive: true, force: true });
      fs.cpSync(srcSub, destSub, { recursive: true, force: true });
    }
  }

  for (const fileName of [
    'metadata.json',
    'tsconfig.json',
    'bun.lock',
    '.env.example',
  ]) {
    const srcFile = path.join(extractedDir, fileName);
    const destFile = path.join(rootDir, fileName);
    if (fs.existsSync(srcFile)) {
      fs.copyFileSync(srcFile, destFile);
    }
  }

  const srcIndex = path.join(extractedDir, 'index.html');
  if (fs.existsSync(srcIndex)) {
    syncIndexHtml(srcIndex, path.join(rootDir, 'index.html'));
  }

  const srcVite = path.join(extractedDir, 'vite.config.ts');
  if (fs.existsSync(srcVite)) {
    syncViteConfig(srcVite, path.join(rootDir, 'vite.config.ts'));
  }

  const srcPkg = path.join(extractedDir, 'package.json');
  return fs.existsSync(srcPkg)
    ? mergePackageJson(srcPkg, path.join(rootDir, 'package.json'))
    : false;
}

function deployGhPages() {
  const distDir = path.join(rootDir, 'dist');
  const tmpPages = path.join(os.tmpdir(), 'scu-ds-review-gh-pages-sync');
  fs.rmSync(tmpPages, { recursive: true, force: true });
  fs.cpSync(distDir, tmpPages, { recursive: true, force: true });

  const unusedAistudio = path.join(tmpPages, 'assets', 'aistudio');
  if (fs.existsSync(unusedAistudio)) {
    fs.rmSync(unusedAistudio, { recursive: true, force: true });
  }
  fs.writeFileSync(path.join(tmpPages, '.nojekyll'), '', 'ascii');

  run('git init -b gh-pages', tmpPages);
  run('git config user.name "Charles-SmartWang"', tmpPages);
  run(
    'git config user.email "Charles-SmartWang@users.noreply.github.com"',
    tmpPages
  );
  run('git add -A', tmpPages);
  run('git commit -m "deploy: sync GitHub Pages build"', tmpPages);
  runWithRetry(`git push -f "${repoUrl}" gh-pages`, tmpPages);

  fs.rmSync(tmpPages, { recursive: true, force: true });
}

function main() {
  logStep('1/6', '正在下载目录寻找最新的《数据结构与算法设计》导出包...');
  const latestZip = findLatestExportZip();
  console.log(`已定位最新导出包：${latestZip.name}`);

  const tmpExtract = path.join(os.tmpdir(), 'scu-ds-sync-extract');
  logStep('2/6', '正在解压并合并源码（自动保留 GitHub 发布与单文件配置）...');
  extractZip(latestZip.fullPath, tmpExtract);
  const depsChanged = syncSourceFiles(tmpExtract);
  fs.rmSync(tmpExtract, { recursive: true, force: true });

  if (depsChanged || !fs.existsSync(path.join(rootDir, 'node_modules'))) {
    logStep('3/6', '检测到依赖变更，正在安装依赖...');
    run(
      'npm install --registry=https://registry.npmmirror.com --no-audit --no-fund --legacy-peer-deps'
    );
  } else {
    logStep('3/6', '依赖无变化，直接复用本地 node_modules');
  }

  logStep('4/6', '正在进行类型检查与生产构建（含单文件离线版）...');
  run('npm run lint');
  run('npm run build');
  run('npm run build:single');

  logStep('5/6', '正在提交源码与单文件离线版到 GitHub (main)...');
  run('git add -A');
  const status = execSync('git status --porcelain', {
    cwd: rootDir,
    encoding: 'utf8',
  }).trim();
  if (status) {
    run(`git commit -m "chore: sync update (${latestZip.name})"`);
  } else {
    console.log('源码与构建产物与工作区一致，检查是否有待推送提交...');
  }
  const aheadCount = execSync('git rev-list --count origin/main..HEAD', {
    cwd: rootDir,
    encoding: 'utf8',
  }).trim();
  if (aheadCount !== '0') {
    runWithRetry('git push origin main');
  } else {
    console.log('main 分支已是最新，无需推送。');
  }

  logStep('6/7', '正在更新 GitHub Pages 线上站点 (gh-pages)...');
  deployGhPages();

  logStep('7/7', '正在刷新 Release 单文件离线版下载附件...');
  try {
    runWithRetry(
      'gh release upload v2026.12.09 "standalone/index.html" --clobber',
      rootDir
    );
  } catch (err) {
    console.warn('[提示] Release 附件更新跳过或失败:', err?.message || err);
  }

  console.log('\n==================================================');
  console.log('  全部同步完成！线上与离线版均已更新至最新版本');
  console.log(`  在线地址：${pagesUrl}`);
  console.log(
    `  离线单文件：${path.resolve(rootDir, '..', '单文件离线版', 'index.html')}`
  );
  console.log('  提示：GitHub Pages 约 20~60 秒完成刷新，届时强刷网页即可。');
  console.log('==================================================');
}

try {
  main();
} catch (err) {
  console.error('\n[同步失败]', err?.message || err);
  process.exit(1);
}
