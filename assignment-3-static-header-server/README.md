# Assignment 3: Static File & Custom Header Server in Node.js

A zero-dependency HTTP server built with Node.js's built-in `http.createServer()` module.

## Setup & Run
```bash
npm start
```
Server runs at `http://localhost:3000` (override with `PORT` env variable).

## Routes
| Method | Route | Response | Status |
| --- | --- | --- | --- |
| `GET` | `/` | Plain text greeting (`text/plain`) | `200` |
| `GET` | `/about` | HTML page with custom headers (`text/html`) | `200` |
| `GET` | `/info` | Server & request metadata (`application/json`) | `200` |
| `ANY` | `/*` | Error message (`application/json`) | `404` |

## Headers Set
- `Content-Type`
- `Cache-Control`
- `X-Powered-By`, `X-Server-Name`, `X-Custom-Header`
