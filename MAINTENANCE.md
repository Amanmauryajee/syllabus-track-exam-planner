# Maintenance policy

This project is maintained using feature branches and pull requests. The owner approves merges to main. Preserve local-first operation, existing storage keys and student data; do not add paid services or require accounts without a reviewed design. Never commit secrets or production student data.

## Validation before merge

Use a supported Node.js LTS version and run `npm ci`, `npm run lint` (TypeScript checking), and `npm run build`. Test first launch, reload persistence, task completion, duplicate-name missed tasks, backlog rescheduling, demo reset and clear-data confirmation in an isolated browser profile. Do not use a real student's storage for destructive tests. Record results in the pull request; do not merge failing or unverified changes.

## Initial source audit backlog

| ID | Priority | Finding / next action |
| --- | --- | --- |
| ST-001 | High | App.tsx parses localStorage without recovery; design non-destructive recovery and schema validation. |
| ST-002 | High | Automatic backlog conversion removes old entries by task name; preserve separate tasks and make conversion idempotent. |
| ST-003 | High | Handle storage quota and access failures with visible warnings. |
| ST-004 | High | Add regression tests for persistence and analytics. |
| ST-005 | High | Establish pull request CI for typecheck and build. |
| ST-006 | High | Multi-key writes are not transactional; plan versioned snapshots and migration. |
| ST-007 | Medium | calculateConsistency uses real today rather than supplied reference date. |
| ST-008 | Medium | calculatePrediction can report sufficient pace with remaining work and no days left. |
| ST-009 | Medium | Review timestamp-only identifiers and StrictMode effect idempotency. |
| ST-010 | Medium | Review unused dependencies and audit the lockfile. |
| ST-011 | Future | Optional accounts/cloud backup; retain guest mode. |
| ST-012 | Medium | Review calendar-day calculations around daylight-saving transitions. |

These are static source findings, not a completed penetration test or dependency vulnerability scan.

## Release and rollback

Review the diff and checks before owner-approved merge. Verify deployment and existing-data compatibility. Revert the offending commit if required; reverting code cannot restore overwritten browser data, so prioritize backup and migration safety.
