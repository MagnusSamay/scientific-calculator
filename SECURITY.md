# Security Policy

## Supported Versions

Security updates are provided for the latest release.

## Reporting a Vulnerability

**Do not open a public issue** for security vulnerabilities.  
Email the maintainer privately if you find a vulnerability.  
Do not disclose publicly until a fix is released.

## Security Measures

This project includes:

- **Rate limiting** – API endpoints are rate-limited to prevent abuse
- **Input validation** – All user input is validated and sanitized
- **Helmet** – Security headers (X-Frame-Options, X-Content-Type-Options, etc.)
- **CORS** – Restricted to configured origins only
- **No secrets in code** – Use environment variables for configuration
- **Safe math evaluation** – Uses mathjs (no eval) to prevent injection

## Deployment

- Never commit `.env` or any file containing secrets
- Use `NODE_ENV=production` in production
- Set `ALLOWED_ORIGINS` to your domain(s) when deploying
- Keep dependencies updated: `npm audit` and `npm update`
