const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const src = path.join(__dirname, '..', 'server', 'dist');
const tmp = path.join(__dirname, '..', 'server', '.tmp-obf');

function rimraf(p) {
  if (fs.existsSync(p)) {
    fs.rmSync(p, { recursive: true, force: true });
  }
}

function copyRecursive(srcDir, destDir) {
  if (!fs.existsSync(destDir)) fs.mkdirSync(destDir, { recursive: true });
  const entries = fs.readdirSync(srcDir, { withFileTypes: true });
  for (const entry of entries) {
    const s = path.join(srcDir, entry.name);
    const d = path.join(destDir, entry.name);
    if (entry.isDirectory()) copyRecursive(s, d);
    else fs.copyFileSync(s, d);
  }
}

try {
  console.log('Obfuscation: preparing tmp directory', tmp);
  rimraf(tmp);
  fs.mkdirSync(tmp, { recursive: true });

  const cmd = `npx javascript-obfuscator "${src.replace(/\\/g, '/')}" --output "${tmp.replace(/\\/g, '/')}" --compact true --self-defending true --control-flow-flattening true --dead-code-injection true --string-array true --string-array-encoding base64 --string-array-threshold 0.75`;
  console.log('Obfuscation: running command');
  execSync(cmd, { stdio: 'inherit' });

  console.log('Obfuscation: backing up original dist to dist.orig');
  const backup = path.join(__dirname, '..', 'server', 'dist.orig');
  rimraf(backup);
  fs.renameSync(src, backup);

  console.log('Obfuscation: moving obfuscated files into dist');
  fs.renameSync(tmp, src);

  console.log('Obfuscation: completed. Original dist backed up at server/dist.orig');
} catch (err) {
  console.error('Obfuscation failed:', err);
  process.exit(1);
}
