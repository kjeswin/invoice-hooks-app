const esbuild = require('esbuild');
const fs = require('fs');
const path = require('path');

(async () => {
  const root = path.resolve(__dirname, '..');
  const distOrig = path.join(root, 'server', 'dist.orig');
  const dist = path.join(root, 'server', 'dist');
  const entry = fs.existsSync(path.join(distOrig, 'index.js')) ? path.join(distOrig, 'index.js') : path.join(dist, 'index.js');

  console.log('Bundling entry:', entry);
  await esbuild.build({
    entryPoints: [entry],
    bundle: true,
    platform: 'node',
    target: ['node18'],
    format: 'cjs',
    outfile: path.join(dist, 'bundle.js'),
    // Mark optional native DB drivers as external so esbuild doesn't fail resolving them
    external: ['pg','better-sqlite3','mysql2','mysql','sqlite3','oracledb','tedious','pg-query-stream'],
    sourcemap: false,
    legalComments: 'none',
  });

  // Copy plugins folder (if present in repo root) into server/dist/plugins
//   const srcPlugins = path.join(root, 'plugins');
//   const destPlugins = path.join(dist, 'plugins');
//   if (fs.existsSync(srcPlugins)) {
//     try {
//       if (fs.existsSync(destPlugins)) fs.rmSync(destPlugins, { recursive: true, force: true });
//       fs.cpSync(srcPlugins, destPlugins, { recursive: true });
//       console.log('Copied plugins to', destPlugins);
//     } catch (err) {
//       console.warn('Failed to copy plugins:', err.message || err);
//     }
//   } else {
//     console.log('No plugins folder found at', srcPlugins);
//   }

  console.log('Bundle written to', path.join(dist, 'bundle.js'));
})().catch(err => { console.error(err); process.exit(1); });
