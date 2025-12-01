# Immutable Core + Plugin Architecture

## Overview

This project implements a **secure, immutable core** with a **plugin-based extension model**:

- **Core** (@invoice-hooks/core) — compiled, obfuscated, read-only npm package
- **Plugins** — extend behavior via versioned, stable hook contracts
- **SDK** — plugin development toolkit with types and utilities
- **CI/CD** — enforces immutability and automates obfuscation + publishing

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                  Your Application (server/)                  │
│  - Consumes @invoice-hooks/core (npm install)               │
│  - Loads plugins from plugins/ folder                        │
│  - Cannot edit core, only extend via hooks                   │
└─────────────────────────────────────────────────────────────┘
                             ↑
                    ┌────────┴────────┐
                    │                 │
            ┌───────▼────────┐  ┌────▼─────────┐
            │   Core Package │  │   Plugins    │
            │  (@org/core)   │  │   Registry   │
            │                │  │              │
            │ • Obfuscated   │  │ • audit      │
            │ • Immutable    │  │ • email      │
            │ • Versioned    │  │ • webhooks   │
            │ • Read-only    │  │ • custom     │
            └────────────────┘  └──────────────┘
                    ↑                   ↑
                    │                   │
          ┌─────────┴────────────┬──────┴──────────┐
          │                      │                 │
    ┌─────▼─────┐         ┌─────▼────────┐  ┌────▼───────┐
    │  Hook API │         │ Plugin SDK   │  │   CI/CD    │
    │           │         │              │  │            │
    │ Contracts │         │ • Types      │  │ • Tests    │
    │ Stable    │         │ • Utils      │  │ • Build    │
    │ Versioned │         │ • Examples   │  │ • Publish  │
    └───────────┘         └──────────────┘  └────────────┘
```

## Key Features

### 1. **Immutable Core**
- Core code compiled to JavaScript and **obfuscated** using `javascript-obfuscator`
- Published as a private npm package (`@invoice-hooks/core`)
- Source code NOT distributed; only dist/ (obfuscated)
- Developers cannot modify core; they import it as a read-only dependency

### 2. **Stable Hook API**
- Hooks defined in `HOOKS.md` with guaranteed stability (semver)
- Hooks are the **only** public extension surface
- Plugin SDK provides TypeScript types for hooks
- Hook payloads immutable within major versions

### 3. **Plugin System**
- Plugins are separate npm packages or local modules
- Registered via plugin-sdk `definePlugin()` helper
- Loaded at startup and registered to hook managers
- Each plugin is isolated and can be enabled/disabled

### 4. **CI/CD Protection**
- GitHub Actions workflow prevents direct edits to `server/src` in PRs
- Core commits only allowed from maintainers (controlled branch protection)
- Auto-builds, obfuscates, and publishes on version bump
- Plugins are built and tested in same workflow

### 5. **Developer Experience**
- Developers write plugins using plugin-sdk
- Plugins hook into `invoice:beforeCreate`, `invoice:afterCreate`, etc.
- No need to understand core internals (obfuscated anyway)
- Plugin examples provided in `plugins/vetted/`

## File Structure

```
invoice-hooks-app/
├── server-core/               # ← IMMUTABLE CORE (published to npm)
│   ├── src/                   # Source (compiled & obfuscated)
│   ├── dist/                  # Compiled, obfuscated, read-only
│   ├── scripts/
│   │   └── obfuscate.js       # Obfuscation script
│   ├── package.json           # @invoice-hooks/core package
│   └── tsconfig.json
│
├── server/                    # Consumer app (this is editable)
│   ├── src/
│   │   └── index.ts           # Imports @invoice-hooks/core
│   ├── plugins/               # ← Plugins go here
│   │   ├── example-plugin.ts
│   │   └── custom-plugin.ts
│   └── package.json           # Depends on @invoice-hooks/core
│
├── plugins/                   # Plugin registry & vetted plugins
│   ├── registry.json          # Registry of all available plugins
│   ├── sdk/                   # Plugin SDK (types, utils)
│   └── vetted/                # Vetted, official plugins
│       ├── audit-logger/
│       ├── email-notifier/
│       └── webhook-dispatcher/
│
├── plugin-sdk/                # SDK for plugin authors
│   ├── src/
│   │   ├── types.ts
│   │   └── index.ts
│   ├── dist/                  # Built SDK types
│   └── package.json           # @invoice-hooks/plugin-sdk
│
├── HOOKS.md                   # Hook contracts (stable API)
├── CORE-PROTECTION.md         # This file
├── .github/
│   └── workflows/
│       └── core-release.yml   # CI/CD workflow
└── README.md
```

## Workflow: Extending the App

### As a Developer (Extending via Plugins)

1. **Create a plugin** in `server/plugins/`:
```typescript
// server/plugins/my-custom-plugin.ts
import { definePlugin } from '../../plugin-sdk/src/types';

export default definePlugin((api) => {
  api.registerHook('invoice:afterCreate', async (ctx) => {
    api.log?.('Custom behavior: invoice created', ctx.invoice.id);
  });
});
```

2. **Load it** (automatic via plugin loader in `server/src/app.ts`)

3. **That's it!** Core behavior unchanged, your plugin extends it.

### As a Core Maintainer (Publishing a New Core Version)

1. **Make changes** to `server-core/src/` (in a feature branch)
2. **Code review** (protected branch, requires approval)
3. **Merge to main** and tag version:
```bash
git tag @invoice-hooks/core@1.1.0
git push origin @invoice-hooks/core@1.1.0
```
4. **CI builds, obfuscates, and publishes** automatically
5. **Consumers update** their `package.json`:
```json
{
  "dependencies": {
    "@invoice-hooks/core": "^1.1.0"
  }
}
```

## Security & Obfuscation

### What Gets Obfuscated?
- All `.js` files in `server-core/dist/`
- Control flow flattening
- String array encoding (base64)
- Variable renaming to hex (`a`, `b`, `c` → `0x1a2b`, etc.)
- Dead code injection

### What Doesn't?
- Hook contracts (published in `HOOKS.md`)
- TypeScript types (published in `.d.ts` files)
- Public APIs (function signatures)
- Error messages (important for debugging)

### Why Obfuscate?
- **Discourages reverse engineering** of internal logic
- **Protects IP** — core algorithms not visible
- **Enforces architectural constraint** — developers can't "just patch" core
- **Makes plugins the only extension mechanism**

### Is It Hack-Proof?
No. Obfuscation is **not** encryption. A determined attacker can reverse it. For true security:
- Use closed-source compiled binaries (Go, Rust)
- Run core in a separate, isolated service
- Use APIs with authentication/authorization

Obfuscation here serves to **discourage casual modification** and **enforce best practices**.

## Hook Versioning

### Semantic Versioning for Hooks

```
@invoice-hooks/core@1.2.3
                    ↑
                  PATCH: Bug fixes, no hook changes
              
@invoice-hooks/core@1.2.0
                  ↑
                MINOR: New hooks or hook payload extensions
            
@invoice-hooks/core@2.0.0
              ↑
            MAJOR: Breaking hook changes (rare)
```

### Compatibility

- A plugin written for 1.0.0 works with 1.x.y (backward compatible)
- Upgrading core is safe within major version
- Breaking changes only in major versions (document in CHANGELOG)

## Enforcement via CI/CD

### GitHub Actions Checks

1. **Protect-core** — Blocks PRs that edit `server/src/`
2. **Build-and-obfuscate** — Builds and obfuscates core
3. **Test-plugins** — Validates plugins can load and compile

### Branch Protection Rules (Recommended)

```
Require branches to be up to date before merging
Require pull request reviews before merging (2 required)
Dismiss stale pull request approvals when new commits are pushed
Require approval of reviews from code owners

CODEOWNERS:
  server-core/ @maintainers-only
  .github/     @maintainers-only
```

## Deployment

### Local Development
```bash
npm --prefix server install
npm --prefix client install
npm --prefix server run dev    # Runs with local plugins
npm --prefix client run dev
```

### Production
```bash
# 1. Update core dependency
npm install @invoice-hooks/core@latest

# 2. Deploy plugins (separate from core)
npm run build

# 3. Start server (imports core from node_modules)
npm start
```

Core is immutable; only plugins are deployed with your app.

## Monitoring & Auditing

### Plugin Audit Logging
- All plugin hook invocations are logged (in production)
- Errors in plugins are caught and reported
- Slow/failing plugins can be disabled

### Example Audit Entry
```json
{
  "timestamp": "2025-12-01T10:30:00Z",
  "event": "plugin:invoked",
  "pluginId": "audit-logger",
  "hook": "invoice:afterCreate",
  "duration": 45,
  "status": "success"
}
```

## FAQ

**Q: Why can't we just edit server/src?**  
A: Because the core needs to be stable and verifiable. Edits in production bypass security review and versioning.

**Q: Can we revert the obfuscation?**  
A: Yes, but it requires a new core release and all consumers to update.

**Q: What if a plugin breaks the app?**  
A: Plugins run in an isolated hook system; they can't corrupt core state. Worst case: unload the plugin and redeploy.

**Q: How do we add new hooks?**  
A: Open an issue or PR in the core repo. New hooks are added in minor versions. Document in `HOOKS.md`.

**Q: Can plugins access the database directly?**  
A: No. Plugins receive hook payloads and can only call core APIs (via `api` param). Database access is mediated by core.

---

## Next Steps

1. **Publish core package** to GitHub Packages or private npm registry
2. **Update consumer servers** to install `@invoice-hooks/core`
3. **Train developers** on plugin system (point to `HOOKS.md` and examples)
4. **Set up branch protection** in GitHub (protect core from edits)
5. **Monitor plugins** in production (audit logs, error tracking)

---

*For questions, contact the core team or see plugin-sdk/README.md for development guidance.*
