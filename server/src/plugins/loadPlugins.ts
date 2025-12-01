import fs from 'fs';
import path from 'path';
import { logger } from '../utils/logger';

type HookRegFn = (event: string, handler: (payload: any) => Promise<void> | void) => void;

interface RegistryEntry {
  id: string;
  name?: string;
  version?: string;
  local?: boolean;
  path?: string;
  npm?: string;
}

export const loadPlugins = async (opts: { invoiceHookRegister: HookRegFn; dalHookRegister: HookRegFn }) => {
  const repoRoot = process.cwd();
  const registryFile = path.join(repoRoot, 'plugins', 'registry.json');
  if (!fs.existsSync(registryFile)) {
    logger.info('No plugins/registry.json found — skipping plugin load');
    return;
  }

  let registry: { plugins: RegistryEntry[] } = { plugins: [] };
  try {
    registry = JSON.parse(fs.readFileSync(registryFile, 'utf8'));
  } catch (err) {
    logger.error('Failed to parse plugins/registry.json', err);
    return;
  }

  for (const entry of registry.plugins) {
    try {
      let mod: any = null;
      if (entry.local && entry.path) {
        // prefer compiled dist, fallback to src
        const candidateDist = path.join(repoRoot, entry.path, 'dist', 'index.js');
        const candidateSrc = path.join(repoRoot, entry.path, 'src', 'index.ts');
        const candidateSrcJs = path.join(repoRoot, entry.path, 'src', 'index.js');
        if (fs.existsSync(candidateDist)) mod = await import(candidateDist);
        else if (fs.existsSync(candidateSrcJs)) mod = await import(candidateSrcJs);
        else if (fs.existsSync(candidateSrc)) mod = await import(candidateSrc);
        else {
          // try plugin root index.js
          const candidateRoot = path.join(repoRoot, entry.path, 'index.js');
          if (fs.existsSync(candidateRoot)) mod = await import(candidateRoot);
        }
      } else if (entry.npm) {
        // load from node_modules
        mod = await import(entry.npm);
      }

      if (!mod) {
        logger.warn('Plugin module not found', { id: entry.id, path: entry.path, npm: entry.npm });
        continue;
      }

      const register = mod.default?.register ?? mod.register ?? mod.default ?? mod;
      if (typeof register !== 'function') {
        logger.warn('Plugin does not export register function', { id: entry.id });
        continue;
      }

      // call register with minimal API
      await Promise.resolve(
        register({
          registerHook: (event: string, handler: any) => {
            try {
              opts.invoiceHookRegister(event, handler);
            } catch (e) {
              try {
                opts.dalHookRegister(event, handler);
              } catch (_e) {
                logger.warn('Plugin tried to register unsupported hook', { plugin: entry.id, event });
              }
            }
          },
          log: (msg: string, meta?: any) => logger.info(`[plugin:${entry.id}] ${msg}`, meta),
          exposeAuditLog: undefined
        })
      );

      logger.info('Loaded plugin', { id: entry.id, name: entry.name });
    } catch (err) {
      logger.error('Failed to load plugin', { id: entry.id, error: err });
    }
  }
};
