# API – Task MVP

Base URL: `http://localhost:4000/api`

## Auth

### POST /auth/register
**Body**
```json
{ "email": "user@example.com", "password": "Secret123!" }
```
**201 Created**
```json
{ "id":"<uuid>", "email":"user@example.com", "created_at":"2025-01-01T12:00:00.000Z" }
```

### POST /auth/login
**Body**
```json
{ "email": "user@example.com", "password": "Secret123!" }
```
**200 OK**
```json
{ "accessToken":"<jwt>" }
```

### GET /me  (Bearer JWT)
**200 OK**
```json
{ "id":"<uuid>", "email":"user@example.com", "created_at":"2025-01-01T12:00:00.000Z" }
```

## Tasks  (todas requieren `Authorization: Bearer <jwt>`)

### POST /tasks
**Body**
```json
{ "title":"Configurar entorno", "description":"...", "priority":"alta" }
```
**201 Created**
```json
{
  "id":"<uuid>",
  "user_id":"<uuid>",
  "title":"Configurar entorno",
  "description":"...",
  "priority":"alta",
  "status":"todo",
  "created_at":"2025-01-01T12:00:00.000Z",
  "updated_at":"2025-01-01T12:00:00.000Z"
}
```

### GET /tasks
**Query (opcional)** `?status=todo|in_progress|done`  
**200 OK**
```json
[
  { "id":"...", "title":"...", "priority":"media", "status":"todo", ... },
  { "id":"...", "title":"...", "priority":"alta", "status":"in_progress", ... }
]
```

### PATCH /tasks/:id/status
**Body**
```json
{ "status":"in_progress" }
```
**200 OK**
```json
{ "id":"...", "title":"...", "status":"in_progress", ... }
```

### DELETE /tasks/:id
**204 No Content**
