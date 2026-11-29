# Calander.Q — Security Hardening, Operations & Disaster Recovery Guide

## 1. Domain, DNS & Hosting Security (Manual Account Configuration Checklist)

These controls live in your registrar, DNS provider, and cloud hosting accounts and must be verified manually by the domain owner:

1. **HTTPS & TLS**:
   - Force HTTPS redirect at the CDN/load balancer edge (`HTTP -> HTTPS 301`) with TLS 1.2+ minimum (TLS 1.3 preferred).
   - Verify automatic SSL/TLS certificate renewal and enable expiry alerts (30 days and 7 days prior).
   - Once HTTPS is verified across all subdomains, consider submitting the apex domain to the HSTS preload list after testing with `max-age=31536000; includeSubDomains`.
2. **DNS Hardening**:
   - Enable **Registrar Lock** and **2FA (hardware key / authenticator app)** on your domain registrar and DNS provider.
   - Enable **DNSSEC** on the authoritative DNS zone.
   - Add **CAA** records restricting certificate issuance to your hosting provider's CA (e.g., `0 issue "pki.goog"` or `0 issue "letsencrypt.org"`).
   - Add **SPF**, **DKIM**, and **DMARC** (`p=quarantine` -> `p=reject`) records to prevent domain spoofing if transactional email is connected to a custom domain.
   - Export a copy of your DNS zone file whenever records change.
3. **Production & Preview Deployment Controls**:
   - Restrict Cloud Run / hosting IAM roles to least-privilege principals; remove unused service accounts.
   - Protect preview/staging deployments behind authentication or IP/identity-aware proxy where possible.
   - Store all secrets (`GOOGLE_MAPS_API_KEY`, `GEMINI_API_KEY`, `ALLOWED_ORIGINS`) strictly in the hosting platform's Secret Manager — never in repository files.
   - Restrict Google Cloud API keys by API service (Weather API + Geocoding API only) and server IP / Cloud Run runtime where supported, and set daily quota caps + billing alerts.
   - Configure Firebase Console -> Authentication -> Settings -> Authorized Domains to list **only** your production and authorized preview domains.

---

## 2. Source Code & Supply Chain Security (Manual GitHub Configuration)

Repository files added automatically:
- `.github/dependabot.yml` (weekly automated security PRs for npm and GitHub Actions)
- `.github/workflows/security-ci.yml` (least-privilege CI running frozen lockfile install, `tsc --noEmit`, `bun audit`, secret pattern check, automated tests, and production build)
- `.gitignore` (excludes `.env*`, `.data/`, `data/`, `backups/`, `*.pem`, `*.key`, `release/`)

Manual GitHub repository settings to enable:
1. Require **2FA** for all repository owners and collaborators.
2. Enable **Branch Protection** on `main`:
   - Require pull requests and at least 1 approving review before merging.
   - Require the `Security & Build Verification` status check to pass before merge.
   - Block force pushes and branch deletions on `main`.
3. Enable **GitHub Secret Scanning** and **Push Protection** under Settings -> Code security.
4. Enable **Dependabot alerts** and **CodeQL code scanning** under Settings -> Code security.

---

## 3. 3-2-1 Backup & Disaster Recovery Strategy

Follow the **3-2-1 rule**: maintain **3 copies** of critical assets, on **2 different storage media**, with **1 encrypted copy stored off-site** independent of your primary hosting provider.

### What Must Be Backed Up
| Asset | Source | Frequency | Off-Site Copy |
|---|---|---|---|
| Source Code & Release Tags | Git repository + signed release archives | Every release / weekly mirror | Secondary Git mirror or encrypted object storage |
| Application Account & Sync Data | `.data/` (`users.json`, `sessions.json`, `events_*.json`, `prefs_*.json`, `waitlist.json`) | Daily automated snapshot | Encrypted off-site bucket (e.g., GCS/S3 with versioning & retention lock) |
| Environment & Secret Inventory | Hosting Secret Manager (names + rotation log, stored in password manager/KMS) | On every secret change | Encrypted password vault / KMS backup |
| DNS Zone Records | Registrar / DNS zone export (`.zone` / JSON) | On every DNS edit + quarterly | Encrypted off-site archive |
| Compiled Desktop Installers | `release/` binaries + SHA-256 checksums | Every desktop release | Off-site release bucket + GitHub Releases |

### Creating & Verifying a Local Snapshot
Run the built-in snapshot and integrity-verification utility:
```bash
npx tsx scripts/backup-data.ts --verify
```
This writes a timestamped JSON archive inside `backups/` (ignored by git, `0o600` permissions) containing per-file SHA-256 digests and an overall archive checksum, then performs a clean dry-run restore and verifies every file's byte count and SHA-256 hash.

### Encrypting & Copying Off-Site
Before uploading any snapshot to external storage, encrypt it with strong symmetric/asymmetric encryption (e.g., `age` or `gpg --symmetric --cipher-algo AES256`) and upload to a separate cloud account/region with object versioning enabled.

### Step-by-Step Restoration Procedure
1. Provision a clean runtime with the pinned release tag (`git checkout <release-tag>`) and install dependencies with `bun install --frozen-lockfile`.
2. Restore required environment variables in the hosting Secret Manager (`APP_URL`, `ALLOWED_ORIGINS`, `GOOGLE_MAPS_API_KEY`).
3. Decrypt the latest verified off-site backup archive.
4. Verify integrity and extract into `.data/` (ensuring `0o700` directory mode and `0o600` file mode) using `verifyAndTestRestore` in `scripts/backup-data.ts`.
5. Run `npm run build && npm run start` and execute `npx tsx test_security.ts` against the staging/restored instance before shifting DNS traffic.

---

## 4. Security Monitoring Runbook

Application-level structured security events are emitted without logging credentials, tokens, or raw secrets via `server/security/auditLogger.ts`:
- `AUTH_FAILURE` / `AUTH_LOCKOUT` — Repeated login failures and temporary account lockouts
- `OAUTH_REJECTED` — Invalid, expired, or forged OAuth identity token attempts
- `RATE_LIMIT_EXCEEDED` / `ABUSE_DETECTED` — Traffic spikes and repeated rate-limit violations
- `CSRF_BLOCKED` / `CORS_BLOCKED` — Cross-site request forgery or disallowed origin attempts
- `FILE_ACCESS_DENIED` — Disallowed download requests or path-traversal probes
- `UPSTREAM_ERROR` / `SERVER_ERROR` — Upstream API outages and unexpected application faults

Recommended external alerts to configure in your cloud monitoring dashboard:
1. Alert on spikes in HTTP `401`, `403`, `429`, or `5xx` responses.
2. Alert on any new Cloud Run revision deployment or IAM policy change.
3. Alert on DNS record changes and SSL certificate expiry (< 14 days).
4. Alert if the scheduled daily off-site backup job fails or misses a run.
5. Periodically audit cloud billing quotas and API key usage logs.
