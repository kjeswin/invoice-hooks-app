# API Reference

Base URL (development): http://localhost:4000

All endpoints return JSON. The server validates input using Zod and returns 400 on validation errors.

## Health

- GET `/health`

Response example:

```json
{
  "status": "ok",
  "uptime": 123.45,
  "adapter": "memory"
}
```

## List invoices

- GET `/api/invoices?status={status}&search={term}&page={n}&pageSize={n}`

Query parameters are optional. The response is paginated.

Response example:

```json
{
  "items": [
    {
      "id": "b0a29ab8-...",
      "customerName": "Acme Corp",
      "customerEmail": "billing@acme.com",
      "issuedAt": "2025-11-21T16:11:10.639Z",
      "dueDate": "2025-11-28T16:11:10.632Z",
      "currency": "USD",
      "status": "draft",
      "notes": "Net 7",
      "lineItems": [
        { "id": "...", "description": "Consulting", "quantity": 10, "unitPrice": 150, "total": 1500 }
      ],
      "subtotal": 1500,
      "tax": 150,
      "total": 1650
    }
  ],
  "page": 1,
  "pageSize": 10,
  "total": 1,
  "totalPages": 1
}
```

PowerShell example:

```powershell
Invoke-RestMethod http://localhost:4000/api/invoices | ConvertTo-Json -Compress
```

## Get invoice

- GET `/api/invoices/{id}`

Response: JSON invoice object (same shape as items above) or 404 if not found.

## Create invoice

- POST `/api/invoices`

Request body example:

```json
{
  "customerName": "Smoke Test Co",
  "customerEmail": "smoke@example.com",
  "dueDate": "2025-12-01",
  "currency": "USD",
  "notes": "smoke",
  "lineItems": [
    { "description": "Test item", "quantity": 2, "unitPrice": 12.5 }
  ]
}
```

Response example (server adds `id`, `issuedAt`, `status`, `subtotal`, `tax`, `total`):

```json
{
  "id": "...",
  "customerName": "Smoke Test Co",
  "customerEmail": "smoke@example.com",
  "issuedAt": "2025-11-21T...Z",
  "dueDate": "2025-12-01",
  "currency": "USD",
  "status": "draft",
  "notes": "smoke",
  "lineItems": [
    { "id": "...", "description": "Test item", "quantity": 2, "unitPrice": 12.5, "total": 25 }
  ],
  "subtotal": 25,
  "tax": 2.5,
  "total": 27.5
}
```

PowerShell create example:

```powershell
Invoke-RestMethod -Method Post -Uri http://localhost:4000/api/invoices -ContentType 'application/json' -Body '{"customerName":"Smoke Test Co","customerEmail":"smoke@example.com","dueDate":"2025-12-01","currency":"USD","notes":"smoke","lineItems":[{"description":"Test item","quantity":2,"unitPrice":12.5}]}' | ConvertTo-Json -Compress
```

## Update invoice

- PATCH `/api/invoices/{id}`

Request body: partial invoice fields to update (e.g., change `status`, update `notes`, update `lineItems`). Server validates changes and recalculates totals when `lineItems` change.

Response: updated invoice object.

## Delete invoice

- DELETE `/api/invoices/{id}`

Response: HTTP 200 with success information (server returns `true` on successful delete).

## Validation and errors

- Validation errors return HTTP 400 with a message. All endpoints may return 400 for bad input.

## Notes

- The API uses server-side hooks around create/update/delete events to allow logging and side-effects. See `server/src/hooks` for details.
- For local development the `memory` adapter is used by default — no DB setup required.
