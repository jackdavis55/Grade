# GRADE

**Demo workspace — sample data only. For live events and regulatory reporting, follow approved arrangements.**

GRADE is a senior-leader coaching demonstration for judging event significance, reviewing independent reporting pathways, and commissioning an investigation. A common assessment process supports consistent decisions, makes ownership and open actions visible at handover, and helps organisations learn from repeat events.

## Run locally

Use Node.js 22 or later and npm.

```sh
npm install
npm run dev
```

Open http://localhost:3000 for the executive landing page or go directly to /demo. Bundled demo content works without environment variables. Choose one of six scenarios or start with blank inputs. Use the browser’s local time when setting the assessment clock. Identical local values in a daylight-saving overlap use the browser’s default disambiguation.

## Dictation

Select **Dictation** beside a free-text field. Confirm the audio notice the first time you start dictation in a tab, allow microphone access if prompted, and speak sample details only. GRADE uses the browser’s speech service in UK English, including Safari’s WebKit implementation where available. The browser may send audio to its speech provider and may need an internet connection. Final text is appended when dictation ends. In unsupported browsers, the button focuses the field for typing or keyboard dictation. On Mac, enable Dictation in System Settings → Keyboard, then use your configured shortcut or choose Edit → Start Dictation with the field focused.

## Verification

```sh
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Playwright starts the production build on loopback port 3105. The browser tests exercise the bundled-content path, so run them with the Supabase variables unset. They cover executive navigation and evidence links, demo access, the enquiry state, saved drafts across routes, scenario selection, all assessment stages, revision and acknowledgement persistence, downloads, print media, reset, mobile, keyboard, browser isolation and a network check for sample text. Unit tests cover the six expected fixtures, rule overlap, independent grade selection and budget, uncertainty, deadline anchors and timezone display, and revision history.

## Optional read-only Supabase content

With developer access to an authorised Supabase project, apply `supabase/migrations/202612050001_demo_content.sql` and then run `supabase/seed.sql`. The Supabase SQL editor can run both files in that order. With a linked CLI project, run `supabase db push --include-seed` after ensuring its seed configuration points to `./seed.sql`. For a local CLI project, initialise it first, keep these files, then run `supabase start` and apply the migration and seed to the local database.

Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. A legacy `NEXT_PUBLIC_SUPABASE_ANON_KEY` is supported. Restart Next.js after configuration changes. Use the public read key and keep developer credentials outside the app.

Run `supabase/verify.sql` with developer credentials against a local or disposable seeded project. It stages unpublished rows, switches to the `anon` role, checks published reads and unpublished filtering, verifies absence of write privileges, attempts writes, and rolls all changes back. An anonymous REST read of `rule_packs` should return DEMO-1 via the same publishable key used by the app.

The server validates published rows with Zod and checks their contents against the bundled DEMO-1 release. A mismatch, missing pack, timeout or error displays the labelled bundled fallback. Curated reads revalidate after five minutes. Update the TypeScript fixtures and seed together for a controlled content revision. If you applied an earlier seed, rerun the current seed to pick up copy changes. Regenerate the seed with these commands:

```sh
grade_seed_dir=$(mktemp -d)
npx tsc lib/grade/fixtures.ts --module commonjs --target es2022 --outDir "$grade_seed_dir" --skipLibCheck --esModuleInterop --strict
NODE_PATH="$PWD/node_modules" node scripts/seed.mjs "$grade_seed_dir/fixtures.js" > supabase/seed.sql
```

## Executive pages and enquiries

The commercial landing page is at `/`, the enterprise article is at `/enterprise`, and the anonymous demonstration starts at `/demo`. Edit marketing copy and evidence in `lib/content/enterprise.ts`. The existing assessment, scenario and reference URLs stay the same.

Set `NEXT_PUBLIC_GRADE_CONTACT_EMAIL` in `.env.local` or Vercel only after the owner verifies the public business address. Restart the development server or rebuild the production app after changes. With an address configured, the enterprise enquiry section opens the visitor’s email client with a generic subject. Without an address, it displays a pending message. When testing a configured enquiry, pass the same address in the shell environment for both the production build and Playwright.

## Vercel setup

Import a repository containing the application into Vercel with the Next.js preset. Select a Node.js runtime compatible with the package, use the default npm install and build commands, and add the optional public Supabase and verified business contact variables in the intended Vercel environments. Keep confidential originals and internal design material out of a public repository. The bundled mode is deployable with an empty environment. This workspace has no deployment or configured remote database.

## Architecture and assumptions

- `app/` contains the commercial and demonstration route groups and their layouts. The assessment and leadership brief share `/assessment`.
- `components/` contains the browser wizard, scenario search and comparison, and printable leadership brief. Native controls provide keyboard and assistive-technology semantics.
- `lib/grade/` contains Zod schemas, deterministic DEMO-1 rules, fixtures, UTC calculations for demo targets, browser revision snapshots and export transformations. Rules evaluate numeric consequence and repeat inputs. Notes serve as recorded context.
- The wizard saves one draft and up to 30 revisions per browser profile. It preserves existing actions when rules or anchors change and flags affected actions for review. The cap blocks another revision so the user can export the history. A scenario replacement and reset both require confirmation.
- “Implemented” records action completion while leaving effectiveness unresolved. The assessment suggests scope from the calculated grade. Users can choose their own investigation type and illustrative budget.
- A local review carries no default budget, and selecting a grade or budget does not change threshold matches. A scenario comparison presents qualitative fixture impacts only.
- INES is an educational reference. Reporting decisions, operational response and live integrations belong to approved systems. The review handover is a standalone local JSON download. GRADE stores completed field values in the browser and generates exports locally. Browser-managed speech processing follows the dictation notice above.
- The production scripts use Next.js with Webpack to build in environments where subprocess port binding is restricted. The pinned Next.js package provides the locally loaded Geist font.
