# DEPLOYMENT GUIDE

## 1. Environment Variables
Create `.env.local` (never commit to Git) from `.env.example`:
```env
ADMIN_EMAIL=your-email@example.com
ADMIN_PASSWORD=your-strong-password
SESSION_SECRET=64-char-random-hex-secret
DATABASE_PATH=./data/portfolio.db
```

## 2. Local Production Run
```bash
npm install
npm run typecheck
npm run build
npm run start
```
On first request or startup, SQLite initializes `./data/portfolio.db`, seeds verified initial portfolio content, and creates the admin account hashed with `scryptSync`.

## 3. Production Hosting Considerations
- **Persistent Disk Required for SQLite & Uploads**: Deploy to a Node.js host with a persistent volume mounted at `./data` and `./public/uploads` (e.g., Railway, Render, Fly.io, DigitalOcean App Platform, or a VPS with Nginx + PM2/Docker).
- **HTTPS**: Terminate TLS at the reverse proxy/platform so `Secure` session cookies and HSTS operate properly in production (`NODE_ENV=production`).
- **Backups**: Back up `data/portfolio.db` and `public/uploads/` periodically.
