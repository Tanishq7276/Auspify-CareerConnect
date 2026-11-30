# CareerConnect — Find work that fits.

Auspify Technologies Full Stack Development internship, Task 5 (Advanced): Job Portal Application. CareerConnect connects candidates and demo recruiters through a searchable job board, role-specific dashboards, applications and admin moderation. The visual language uses warm paper, forest green, editorial typography and original SVG artwork. All preloaded company names and roles are fictional.

## Quick start (macOS)

Prerequisites: Node.js 22.12+ (supported LTS recommended), npm, Python 3 and MongoDB Atlas. Open the actual folder containing this README and `package.json`.

1. Run `npm install` at the root to install both workspaces and generate `package-lock.json`. Commit the lockfile. If installation scripts are blocked by npm policy, review the exact warning and run the build first; only approve known packages when needed.
2. In your existing Atlas cluster, create a separate `careerconnect_user` with specific `readWrite` privileges on the `careerconnect` database. Allowlist your current IP. Use a unique password.
3. Run `python3 scripts/setup-env.py`. It detects the Atlas hostname from earlier internship projects (or asks for it), prompts for the new password and generates a fresh secret. It never prints or overwrites secrets. Alternatively copy `backend/.env.example` to `backend/.env` and populate the values yourself.
4. Run `npm test && npm run build`.
5. Run `npm run dev`. Keep this terminal open. Browse http://localhost:5176 and test `curl -i http://127.0.0.1:5004/api/health` in a second tab. If a port is busy, check it with `lsof -nP -iTCP:5176 -sTCP:LISTEN` (or port 5004) and stop only your previous CareerConnect process. Alternatively start each workspace separately with `npm run dev -w backend` and `npm run dev -w frontend` in separate tabs.

The server seeds six fictional job listings on startup, without overwriting edits. Public job listings show the sample label. Sample jobs have no recruiter; create a separate recruiter account and post a new fictional listing to test the complete application pipeline.

## Admin creation

In a separate terminal in the project root, run the following in zsh (the password is not printed or stored in command history):

```sh
read -rs 'ADMIN_PASSWORD?Choose a unique admin password: '
printf '\n'
printf '%s' "$ADMIN_PASSWORD" | npm run admin -- admin@careerconnect.example
unset ADMIN_PASSWORD
```

Choose a password at least 12 characters long and at most 72 UTF-8 bytes. Admin role is never available through public registration. Do not share credentials or reuse passwords. If the database already has this admin account, the script refuses to overwrite it. The same account works in production only when production uses the same database.

## Smoke test: three roles

1. Register a recruiter using synthetic details, create a job (title, company, location, category, type, work mode, skills, compensation and description), edit the listing and verify the public job board. Close and reopen it.
2. Sign out. Register a separate candidate. Search and filter jobs, save a role and view its details. Apply to the recruiter-created job using `demo/sample-resume.pdf` and a fictional cover note. Confirm a second application is rejected. Check the application history and resume download.
3. Sign out. Sign in as the recruiter. View applicants, download only their submitted resumes, shortlist, schedule interview and mark offered. Sign in as the candidate again to confirm each status. Try withdrawing an active application.
4. Sign in as the admin; verify counts, hide/restore jobs, suspend/restore a demo account and inspect recent application statuses. A suspended user must not be able to authenticate or use protected APIs. Admin users cannot download resumes.
5. Create a second candidate and second recruiter; check that neither can access another user's private application/resume via direct API requests. Verify unauthorized admin routes are denied and malformed PDFs rejected. Check mobile layout and sign out.

For the role-boundary checks, use known application IDs from your own synthetic test accounts and verify a 403/404 response when accessing them from a different role or account. Do not test on real applicant data. These live checks are not performed by the included unit suite.

## API overview

- `GET /api/health`, `GET /api/jobs?q=&type=&mode=&category=`
- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- `GET /api/recruiter/jobs`, `POST /api/recruiter/jobs`, `PUT /api/recruiter/jobs/:id`, `PATCH /api/recruiter/jobs/:id` (close/reopen)
- `POST /api/jobs/:id/apply` (PDF as canonical base64), `GET /api/applications`, `PATCH /api/applications/:id`, `GET /api/applications/:id/resume`
- `GET /api/admin/overview`, `PATCH /api/admin/users/:id`, `PATCH /api/admin/jobs/:id`

Database indexes cover unique emails, duplicate applications, active jobs, recruiter jobs and candidate/recruiter application queries. An application stores a snapshot of its job title, company, candidate name and resume. Status history is updated atomically with the current status.

## Render deployment (one web service)

Push source and `package-lock.json` to a GitHub repository. In Render create a Node Web Service, use the root directory (blank), main branch, Singapore region and Free plan if available. Set build command `npm ci --include=dev && npm run build`, start command `npm start`, health check `/api/health`. Configure:

- `NODE_ENV=production`
- `NODE_VERSION=22` (must resolve to 22.12 or newer)
- `APP_ORIGIN=https://YOUR-ACTUAL-RENDER-HOST` (exact URL, no trailing slash)
- `MONGODB_URI` (dedicated CareerConnect database credentials)
- `JWT_SECRET` (fresh secret, e.g. `openssl rand -hex 64 | tr -d '\n' | pbcopy` on macOS)

The platform supplies `PORT`. Allowlist only required Render outbound ranges in Atlas. Express serves the built React frontend and API together, avoiding cross-origin cookie issues. Verify health, then repeat all three role smoke tests over HTTPS. Free hosting can sleep. `render.yaml` is provided as an optional blueprint; set all secret values in the hosting dashboard.

## Security and limitations

Passwords are bcrypt hashed. JWTs use a fixed algorithm, issuer, audience, one-hour expiry and HttpOnly, SameSite Strict cookies (Secure in production). Exact Origin checks protect write requests; middleware checks database-backed account activity, role and resource ownership. Helmet, bounded JSON parsing and rate limiting are included. Search terms are escaped before being used in MongoDB regex queries. Unique indexes reject duplicate applications. Resume files are limited to 1 MiB and checked for PDF signature, EOF and canonical encoding; they are stored in the application record and downloaded as an attachment, not embedded or served publicly. **Signature checks are not malware scanning or a complete PDF parser.** Never upload a real resume to this demo. The sample resume is synthetic. Recruiter signup is intentionally open for testing, not identity verified; public posts can be moderated. Saved jobs are browser-local, not a private per-user server collection. Suspension disables protected access but does not automatically hide a recruiter's listings; admins can hide those separately. Rate limits are in memory and reset on restart. Logout clears cookies; issued JWTs are not individually revoked. Production would need email verification, account recovery, recruiter identity verification, privacy notices, retention/deletion controls, malware scanning and private object storage, quotas, shared rate limits, stronger search indexing, pagination, monitoring and integration/security tests. Lists are capped at 100 records; dashboard counts are total counts, but candidate/recruiter counters reflect the loaded list.

## Tests and submission evidence

`npm test` runs eight dependency-free unit tests covering registration, password/email validation, job validation, PDF input limits, application validation, status transitions and search escaping. They do not test an actual database, Express middleware, live browser or deployment. `npm run build` verifies the real frontend build after installation.

Capture synthetic-data screenshots in `screenshots/`: homepage, search/filter, job details, saved jobs, registration, candidate application form/history, recruiter job posting, applicant pipeline, admin overview/moderation, mobile layout, GitHub and Render deployment. Never show secrets or real resumes. Add live and GitHub URLs after verification. Submit source code, screenshots and links; exclude `.env`, `node_modules`, build output and Git metadata. Company submission is separate.

## Live Deployment

- Website: https://auspify-careerconnect.onrender.com
- Health API: https://auspify-careerconnect.onrender.com/api/health
- GitHub: https://github.com/Tanishq7276/Auspify-CareerConnect

CareerConnect is a full stack recruitment portal
with candidate, recruiter and administrator roles.

Frontend and backend are hosted together on Render.
MongoDB Atlas provides persistent database storage.
All sample job listings are fictional.
