# Vensar Connect sign in

React and Vite frontend for Vensar Connect employee sign in.

The independent PostgreSQL API lives in the sibling `vensar-connect-backend` repository. It has its own environment, migrations, SMTP configuration, and run commands.

## Run locally

```sh
npm install
npm run dev
```

## Login screen options

The login designs have separate routes and share the same sign in and OTP behavior:

| Route | Screen |
| --- | --- |
| `/` and `/login` | Current login design (`src/login/LoginClassic.tsx`) |
| `/login/option-b` | Alternate login design (`src/login/LoginOptionB.tsx`) |
| `/login/option-c` | Centered logo and compact image-card design (`src/login/LoginOptionC.tsx`) |

To make another design the default, change the `/` and `/login` entries in `src/login/LoginRoutes.tsx` to `LoginOptionB` or `LoginOptionC`. New designs can be added as another screen component and an entry in that route map. Option C has its own screen markup; all designs use the login state and API handlers in `src/App.tsx`.

## Authentication integration

Login always uses the authentication API. There is no fixed OTP, demo account, or local authentication fallback. The default `/api` base uses Vite's development proxy to `http://127.0.0.1:4000`. Start the backend separately and open the frontend at `http://localhost:5173`. Set `CONNECT_API_PROXY_TARGET` if the backend uses another port.

The control panel is available from the account menu after an administrator or developer signs in. Administrators can create users and change roles; both administrators and developers can manage projects, access and view sign-in activity. Management users see only their assigned workspaces, loaded from the API.

In production, route `/api/*` to the Connect backend and strip the `/api` prefix, or configure `VITE_AUTH_API_URL` as the actual HTTPS API base. A cross-origin API needs credentialed CORS for the frontend's exact origin and same-site deployment for the session cookie. Never put database, SMTP or SSO secrets in frontend variables.

The backend must have migrations 001–005 applied, a real active employee record with a hashed password, and working SMTP. Apply the new rate-limit migration using `npm run db:migrate:limits` in the backend before deploying this login update. Production OTPs are delivered through SMTP; console delivery is restricted to development/test.

The initial screen checks the current HttpOnly session before presenting credentials. API outages show a retry state and do not masquerade as a signed-out session. After OTP verification, the app checks `/auth/me` to confirm the cookie was accepted. OTP expiry and resend cooldowns use wall-clock deadlines; exhausted challenges return to credentials. Active sessions are checked every 15 seconds and on focus, and logout is synchronized across open Connect tabs.

The frontend expects JSON responses from these endpoints under the configured base URL:

| Endpoint | Request body | Successful response |
| --- | --- | --- |
| `POST /auth/start` | `{ "mobile": "+91XXXXXXXXXX", "password": "..." }` | `{ "challengeId": "...", "maskedEmail": "a***@vensar.com", "resendAfterSeconds": 30, "expiresAt": "<ISO timestamp>" }` |
| `POST /auth/verify` | `{ "challengeId": "...", "code": "123456" }` | `{ "authenticated": true }` and a secure HTTP-only session cookie |
| `POST /auth/resend` | `{ "challengeId": "..." }` | The challenge ID, masked email, resend cooldown and fresh expiry; the previous code becomes invalid |

Errors should return a non-2xx status with `{ "message": "..." }`. Cross-origin deployments must allow credentialed requests from the frontend origin.

The backend must verify the mobile number and password, look up the employee's registered company email, enforce the `@vensar.com` domain, send and rate-limit OTPs, expire challenges and codes, and create the authenticated session after verification. The browser does not generate OTPs or store passwords or session tokens.

## Checks

```sh
npm run build
npm run lint
npm test
```
