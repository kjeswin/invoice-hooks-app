# Hook Contracts — @invoice-hooks/core v1.0

**Stable Public API for Plugins**

This document defines the hook events and their contracts. These are guaranteed to remain stable within major version 1.x.

## Invoice Hooks

### `invoice:beforeCreate`
Fired **before** an invoice is validated and inserted.

```typescript
interface InvoiceBeforeCreateContext {
  invoice: Partial<InvoiceDTO>;  // The invoice being created (may be incomplete)
  errors?: string[];             // Optional: plugin can push validation errors
}
```

**Usage:** Validate, set defaults, reject with `errors`.

```typescript
invoiceHooks.register('invoice:beforeCreate', async (ctx) => {
  if (!ctx.invoice.customerName) {
    ctx.errors ??= [];
    ctx.errors.push('customerName is required');
  }
});
```

---

### `invoice:afterCreate`
Fired **after** a new invoice is successfully inserted.

```typescript
interface InvoiceAfterCreateContext {
  invoice: InvoiceDTO;          // The complete, persisted invoice
  result?: InvoiceDTO;          // Duplicate of invoice for clarity
}
```

**Usage:** Side effects (email, webhook, audit log, etc.).

```typescript
invoiceHooks.register('invoice:afterCreate', async (ctx) => {
  await notifyCustomer(ctx.invoice.customerEmail);
});
```

---

### `invoice:beforeUpdate`
Fired **before** an invoice is updated.

```typescript
interface InvoiceBeforeUpdateContext {
  id: string;
  updates: Partial<InvoiceDTO>;
  existing: InvoiceDTO;
  errors?: string[];
}
```

---

### `invoice:afterUpdate`
Fired **after** an invoice is successfully updated.

```typescript
interface InvoiceAfterUpdateContext {
  id: string;
  updates: Partial<InvoiceDTO>;
  result: InvoiceDTO;
}
```

---

### `invoice:beforeDelete`
Fired **before** an invoice is deleted.

```typescript
interface InvoiceBeforeDeleteContext {
  id: string;
  existing: InvoiceDTO;
  errors?: string[];            // Set to reject deletion
}
```

---

### `invoice:afterDelete`
Fired **after** an invoice is successfully deleted.

```typescript
interface InvoiceAfterDeleteContext {
  id: string;
  deleted: InvoiceDTO;
}
```

---

## DAL Hooks

### `dal:before`
Fired **before** any DAL operation (insert, update, delete).

```typescript
interface DalBeforeContext {
  operation: 'insert' | 'update' | 'delete';
  table: string;
  data?: any;
  id?: string;
}
```

---

### `dal:after`
Fired **after** a DAL operation completes.

```typescript
interface DalAfterContext {
  operation: 'insert' | 'update' | 'delete';
  table: string;
  result?: any;
  duration: number;  // milliseconds
}
```

---

## Error Handling

If a plugin throws an error or a hook fails:
- **beforeXxx hooks:** Error is logged, request returns 400 (or configured error response)
- **afterXxx hooks:** Error is logged but does not fail the operation (side effects should be non-blocking)

Plugins should use try-catch and log errors via the provided logger.

---

## Versioning

- Hooks are versioned by core version: `@invoice-hooks/core@1.0.0`
- New hooks can be added in minor versions (1.1.0, 1.2.0)
- Hook payloads are only extended (never removed) in minor versions
- Breaking changes only in major versions (2.0.0)

---

## Plugin Guidelines

1. **Register early:** Register hooks in plugin `setup()` function before requests arrive.
2. **Non-blocking:** `afterXxx` hooks should be fast and not block other operations.
3. **Error handling:** Always wrap in try-catch; use provided logger.
4. **Avoid side effects in beforeXxx:** Use `errors` array to validate, not side effects.
5. **Immutable:** Do not modify core code or bypass the hook system.

---

*Read plugin-sdk/README.md for SDK usage and example plugins.*
