const esbuild = require('esbuild');
const fs = require('fs');
const path = require('path');

(async () => {
  const root = path.resolve(__dirname, '..');
  const clientDist = path.join(root, 'client', 'dist');
  const jsFiles = [];

  // Find all .js files in client/dist
  function findJsFiles(dir) {
    if (!fs.existsSync(dir)) return;
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        findJsFiles(fullPath);
      } else if (entry.name.endsWith('.js')) {
        jsFiles.push(fullPath);
      }
    }
  }

  findJsFiles(clientDist);
  if (jsFiles.length === 0) {
    console.log('No .js files found in client/dist — skipping obfuscation');
    process.exit(0);
  }

  console.log(`Obfuscating ${jsFiles.length} client JS files...`);
  
  for (const file of jsFiles) {
    try {
      const code = fs.readFileSync(file, 'utf8');
      const obfuscated = require('javascript-obfuscator').obfuscate(code, {
        compact: true,
        selfDefending: true,
        controlFlowFlattening: true,
        deadCodeInjection: true,
        stringArray: true,
        stringArrayEncoding: 'base64',
        stringArrayThreshold: 0.75,
      });
      fs.writeFileSync(file, obfuscated.getObfuscatedCode());
      console.log(`  ✓ ${path.relative(root, file)}`);
    } catch (err) {
      console.error(`  ✗ ${path.relative(root, file)}: ${err.message}`);
    }
  }

  console.log('Client obfuscation completed.');
})().catch(err => { console.error(err); process.exit(1); });
