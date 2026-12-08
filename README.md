# SprayGen

Milestone 2: API routes. Data is stored in `data/problems.json` (until session 9).

```bash
npm ci
npm run dev
```

## API routes

| Method | URL | Body | Success | Errors |
|---|---|---|---|---|
| GET | `/api/problems?grade=V3` (`grade` optional) | none | 200 `Problem[]` (can be empty) | 400 unknown grade, 500 |
| POST | `/api/problems` | `{ "title", "setterName", "targetGrade", "holdStyle" }` | 201 created `Problem` | 400 invalid JSON or not an object, 422 invalid fields or title already used, 500 |

Every error has the same shape:

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "Some fields are invalid.", "fields": { "title": "..." } } }
```

A 500 only says `Something went wrong`; the details go to the server logs. `id` and `slug` are set by the server, and any extra field in the body is ignored.

Used by: `components/grade-picker.tsx` (GET, home page) and `components/new-problem-form.tsx` (POST, `/problems/new`).

## curl

```bash
# GET: 200
curl -i "http://localhost:3000/api/problems?grade=V3"

# POST: 201
curl -i -X POST http://localhost:3000/api/problems \
  -H "Content-Type: application/json" \
  -d '{"title":"Heel Hook Hell","setterName":"Jakub","targetGrade":"V4","holdStyle":"Pockets"}'
```