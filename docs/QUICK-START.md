# Quick Reference: Core + Plugin System

## For Developers (Extending via Plugins)

### Create a Plugin

```typescript
// server/plugins/my-plugin.ts
import { definePlugin } from '../../plugin-sdk/src/types';

export default definePlugin((api) => {
  // Register to hooks
  api.registerHook('invoice:afterCreate', async (ctx) => {
    api.log?.('Custom: invoice created', { id: ctx.invoice?.id });
    // Add your logic here (email, webhook, audit, etc.)
  });
});
```

### Available Hooks

See `HOOKS.md` for full details. Common ones:

- `invoice:beforeCreate` — Validate/reject invoice before creation
- `invoice:afterCreate` — Side effects after creation (send email, webhook)
- `invoice:afterUpdate` — React to invoice updates
- `invoice:afterDelete` — Cleanup after deletion

### Test Locally

```bash
npm --prefix server run dev
# Plugin auto-loads from server/plugins/
# Server logs: "Loaded plugin: my-plugin"
```

---

## For Maintainers (Publishing Core)

### Build & Publish Locally

```bash
cd server-core

# Test obfuscation
npm run build:prod

# Verify obfuscation
head -1 dist/app.js  # Should look like: 'use strict';function _0x1d96()...

# Test publish (dry-run)
npm run publish:dry

# Publish to registry (requires NPM_REGISTRY env var or npm config)
npm run publish:prod
```

### Release on GitHub

1. **Update version:**
   ```bash
   npm version minor --prefix server-core
   ```

2. **Push & tag:**
   ```bash
   git push origin main --tags
   ```

3. **CI automatically publishes** (see `.github/workflows/core-release.yml`)

### Configure Registry

**GitHub Packages (Private):**
```bash
npm config set @invoice-hooks:registry https://npm.pkg.github.com
npm config set //npm.pkg.github.com/:_authToken <GITHUB_TOKEN>
```

**Or via env var:**
```bash
export NPM_REGISTRY=https://your-registry.com/npm
npm run publish:prod
```

---

## Versioning Rules

| Change | Version | Example |
|--------|---------|---------|
| Bug fix | Patch | 1.0.0 → 1.0.1 |
| New hooks | Minor | 1.0.0 → 1.1.0 |
| Breaking change | Major | 1.0.0 → 2.0.0 |

**Compatibility:** Plugins built for 1.x work with any 1.y.z (backward compatible)

---

## Enforce Core Immutability

### GitHub Branch Protection

1. Go to **Settings → Branches**
2. Add rule for `main`:
   - Require pull request reviews (2+)
   - Dismiss stale PR approvals
   - Add code owners:
     ```
     # CODEOWNERS
     server-core/ @maintainers-only
     .github/     @maintainers-only
     ```

### CI Automatically Blocks

If PR tries to edit `server/src/`:
```
❌ ERROR: Direct edits to server/src detected in PR
Core code is immutable. Use the plugin system to extend.
```

---

## Troubleshooting

### Plugin Won't Load

```bash
# Check server logs
npm --prefix server run dev
# Look for: "Loaded plugin: my-plugin" or "Failed to load plugin: my-plugin"

# Verify file exists
ls -la server/plugins/my-plugin.ts

# Check TypeScript syntax
npx tsc --noEmit server/plugins/my-plugin.ts
```

### Can't Publish

```bash
# Verify npm is configured
npm config list

# Check registry is accessible
npm ping

# Dry-run first
npm run publish:dry
```

### Obfuscation Broke Code

```bash
# Run build without obfuscation
npm run build

# Try JS in dist/ without obfuscation
node dist/index.js

# If that fails, issue is in source code
```

---

## Key Files

| File | Purpose |
|------|---------|
| `HOOKS.md` | Stable hook contracts (read this!) |
| `CORE-PROTECTION.md` | Architecture overview |
| `server-core/PUBLISH.md` | Publishing guide |
| `plugins/registry.json` | Available plugins |
| `.github/workflows/core-release.yml` | CI/CD workflow |

---

## Important Notes

✅ **DO:** Create plugins for custom behavior  
✅ **DO:** Use hooks for extensibility  
✅ **DO:** Read `HOOKS.md` for available events  
✅ **DO:** Test plugins locally first  

❌ **DON'T:** Edit `server/src/` directly (immutable)  
❌ **DON'T:** Modify core; use plugins instead  
❌ **DON'T:** Bypass the hook system  
❌ **DON'T:** Publish obfuscated code without testing  

---

*Questions? See the full docs in `CORE-PROTECTION.md` or contact the team.*
