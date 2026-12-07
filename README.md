# DGFP Neon Aurora Dashboard

A static, responsive launcher for six DGFP systems. No backend, credentials, or database required.

## Docker
Install Docker with Compose, then run `docker compose up --build -d` in this directory. Open http://localhost:8080. Stop with `docker compose down`.

## Development
Install Node.js 22, run `npm install` and `npm run dev`. Production: `npm run build`, then `npm run preview`. Netlify configuration is included.

## Configuration
Edit `src/systems.ts` to change URLs, descriptions, icons or six-color palettes. CSS is in `src/style.css`. TypeScript compiles to browser JavaScript through Vite. The header uses the official DGFP emblem (`public/dgfp-logo.png`, also the favicon). A sun/moon button at top right, next to Fullscreen, switches between light and dark themes; the choice is saved in the browser and defaults to the system setting. Plus Jakarta Sans is used if locally installed, otherwise system fonts are used.

## Security and limitations
The launcher opens external sites in new tabs, including three HTTP-only URLs supplied by the user. HTTP sites are not encrypted; verify HTTPS alternatives with DGFP before entering sensitive information. No availability monitoring is implemented; the Docker health check tests only the launcher. The app does not proxy or authenticate external systems. For public production deployment, configure HTTPS at a reverse proxy or hosting platform. No live site is modified.
