# NAF Incidence Report Portal — Render deployment

This package is the portable Render edition of the portal.

## Render configuration

- Runtime: Docker
- Branch: main
- Dockerfile: ./Dockerfile
- Plan: Free for demonstration only
- Health path: /

Set these environment variables in Render:

- DATABASE_URL: use the Internal Database URL from naf-incidence-portal-db
- ADMIN_EMAIL: the administrator email label
- ADMIN_PASSWORD: a long private password
- SESSION_SECRET: at least 32 random characters

The container runs PostgreSQL migrations before starting the application.

## Important limitation

This demonstration edition stores uploaded evidence inside PostgreSQL so it can run without separate object-storage credentials. The free Render database expires after 30 days and must not be treated as permanent or production evidence storage. Before operational use, move evidence to a private S3-compatible bucket, enable malware scanning, backups and a formal retention policy.
