# The Green Archives

A centralized digital repository for the College of Computer Studies (CCS) at De La Salle University (IT, CT, ST departments). Replaces the limits of the DLSU Animo Repository for CCS capstone and thesis archives.

## Read First

- 01-objectives.md — why this project exists and what it must do
- 02-process-flow.md — the full submission-to-publication BPMN flow
- 03-tech-stack.md — the language, framework, and library choices
- 04-schema.md — the full set of database table definitions
- 05-screens.md — every screen in the app, grouped by user role

## Non-negotiables

- Language: TypeScript everywhere, strict mode on, no .js or .jsx files
- Framework: Next.js with App Router, API Routes for the backend layer
- Database: PostgreSQL via Supabase, with Supabase Auth for accounts
- Files: AWS S3 for storage, a deliberate choice, do not swap it out
- Roles: student, coordinator, admin, assistant, faculty scope every screen
- Chapters split by admin/assistant-confirmed page ranges, not text detection
- Scope covers post-defense archival only, no proposal or defense steps

## Build Order

1. Common screens (sign-in, sign-up) and the users table
2. Student submission form and the submissions tables
3. Coordinator review screens and the review_actions table
4. Admin approval screens with embargo and scope controls
5. Assistant document prep screens, watermark and split via pdf-lib
6. Public discovery screens, search and the project profile
7. Analytics dashboard across domain, panel, and review metrics