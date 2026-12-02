# Vendored: Impeccable design skill

- Upstream: https://github.com/pbakaus/impeccable (path `.claude/skills/impeccable/`)
- Upstream commit: e6337ac1b950fffdc5df80c4fe818a2a7b28ae29
- Engine version: 0.1.34 (`scripts/VERSION`)
- License: Apache-2.0 (`LICENSE`, third-party notices in `NOTICE.md`)
- Vendored by Element Ventures (Canada) Ltd., 2026-12-01

## Local changes

1. `reference/doctor.md`, `auto` findings: upstream told the agent to run
   `impeccable doctor --fix` without asking. Patched to require explicit user
   approval first.
2. Added this file and `.gitignore` (keeps fetched engine binaries out of git).

## Review notes

- First run downloads a platform binary from
  `github.com/pbakaus/impeccable/releases` and verifies it against the SHA-256
  digests in `scripts/engine-checksums.txt`. Both come from the same publisher.
- `/impeccable hooks on` writes agent hook config (`.claude/settings.local.json`,
  and for Copilot `.github/hooks/impeccable.json`). Do not enable without owner
  sign-off; `.github/` changes are owner-gated.
- Live mode needs `http://localhost:8400` allowed in the dev Content Security
  Policy. Never ship that allowance to production headers.
- Page-side scripts contact only `localhost`.

## Updating

Re-vendor from a pinned upstream commit, re-apply the local changes above,
and re-review the diff before merging.
