# Registration Application

A client-only registration page implemented with TypeScript and static browser assets.

## Setup

```powershell
npm install
npm run build
```

Serve the `public/` directory as a static site. The page uses no registration API, browser storage, cookies, telemetry, or remote assets. Application state is cleared after successful local completion.

### Static deployment acceptance checks

- Serve the page over HTTPS.
- Configure a same-origin policy equivalent to `default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'none'; base-uri 'none'; form-action 'self';`.
- Keep third-party scripts, fonts, telemetry, registration endpoints, and remote asset origins out of the deployment.
