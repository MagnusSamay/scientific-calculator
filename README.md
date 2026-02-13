# Scientific Calculator Pro

A secure scientific calculator with number conversions (binary, decimal, hexadecimal) and calculation history.

## Features

- Scientific operations: sin, cos, tan, log, ln, sqrt, exp, factorial
- Number system converter: Decimal ↔ Binary ↔ Hexadecimal
- Calculation history (stored locally)
- Responsive dark theme UI

## Tech Stack

- Frontend: HTML5, CSS3, JavaScript
- Backend: Node.js, Express
- Database: SQLite (sql.js)
- Math: mathjs (safe evaluation)

## Quick Start

```bash
npm install
npm start
```

Open http://localhost:3000

## Configuration

Copy `.env.example` to `.env` (never commit `.env`):

- `PORT` – Server port (default: 3000)
- `NODE_ENV` – development | production
- `DATABASE_PATH` – SQLite file path
- `ALLOWED_ORIGINS` – Comma-separated origins for CORS (optional)

## Security

- Rate limiting on API (100 req/15 min per IP)
- Input validation and sanitization
- Secure headers (Helmet)
- CORS restrictions
- No sensitive data in responses

See [SECURITY.md](SECURITY.md) for security policy.

## License

MIT
