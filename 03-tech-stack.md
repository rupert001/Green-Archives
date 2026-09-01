# Tech Stack

Language: TypeScript throughout, frontend, API routes, and scripts. No plain .js or .jsx. Strict mode on in tsconfig.json.

- Language — TypeScript, strict mode, no implicit any
- Frontend — Next.js, App Router, React with routes and SSR
- Backend — Next.js API Routes, typed request and response
- Database — PostgreSQL via Supabase, structured data storage
- Auth — Supabase Auth, role-based access for all five roles
- File Storage — AWS S3, not Supabase Storage, a deliberate choice
- PDF Tools — pdf-lib, watermark, copyright page, chapter split
- Style — Tailwind CSS, utility-first style for form-heavy screens
- Deployment — Vercel, native Next.js host, zero-config CI/CD

## Notes

- Generate types from Supabase with supabase gen types typescript
- Keep generated types in sync with what 04-schema.md defines
- Route S3 access through a Next.js API route, never public
- Check review_state and embargo_span before a signed URL goes out
- pdf-lib is TypeScript-native, so no extra type packages are needed