# ShebaSetu refactor notes

## Refactor pass 1

This pass preserves the existing Next.js App Router structure, demo workflows, business-rule functions, theme palette, typography and Pharma/Blood brand distinction.

### Changes made
- Standardized pharmacy pricing on fixed monthly tiers: BDT 500, BDT 750 and BDT 1,000.
- Centralized the pricing policy copy in `src/data/subscription-plans.ts`.
- Replaced sales-based billing explanations in public Solutions, Contact and Pharmacy Subscription experiences.
- Reworked the Pharmacy Subscription page around the selected fixed-monthly model while preserving demo plan switching and feature entitlements.
- Updated Pharmacy overview copy so sales are described as reporting/analytics data, not a billing input.
- Corrected demo Blood copy to match the existing 120-day cooldown constant and tests.
- Changed donor registration cooldown calculation to use the current date and safely handle invalid date input instead of a hard-coded date. The calculation is performed before the React state updater to keep the updater deterministic.
- Changed notifications to a single-visible-toast FIFO queue, preventing stacked notifications from covering page content.
- Synchronized the document `lang` attribute with the stored language preference and every language change.
- Reworked the patient app landing screen into four task-first quick actions (medicine search, prescription upload, blood discovery and reservations); the existing concentric service wheel remains available but is collapsed by default.
- Added focused tests for the fixed monthly pricing model.

### Important production boundary
This archive remains a frontend demo/prototype. Client-side role guards and localStorage-based demo credentials/state are not production authentication or secure storage. Before handling real patient, donor, pharmacy or hospital data, move identity, authorization, sensitive data and audit enforcement to a trusted server-side system with appropriate privacy and security controls.

### Validation status
- Parsed all 70 TypeScript/TSX source files with the TypeScript transpiler: no syntax diagnostics.
- Type-checked the pure TypeScript domain/data modules touched by pricing and the existing business-rule modules using the project path alias: passed.
- Ran a standalone pricing assertion: verified the BDT 500 / 750 / 1,000 tier values and `fixed-monthly` billing model.
- The full Vitest suite and Next.js production build could not be run because `npm ci` timed out in the execution environment before dependencies were installed. Run `npm ci`, `npm test` and `npm run build` locally before deployment.


## Refactor pass 2 — eye-soothing dark theme and service-wheel entry point

### Theme updates
- Refined the default dark palette to a lifted charcoal-green canvas (`#17211C`) instead of near-black.
- Added gently stepped card/elevated surfaces (`#202B26` / `#26332D`), softer borders, readable muted text, and restrained teal/blood accents.
- Kept the light theme available through the existing theme toggle and retained the saved theme preference.
- Added the Tailwind v4 `.dark` custom variant so `dark:` utilities follow the app's manual theme toggle rather than only the operating-system preference.
- Updated the interactive wheel's central device illustration to use theme-aware surface tokens instead of pure-black fills.

### Service wheel entry point
- Kept the interactive wheel prominent and expanded on the public homepage.
- Changed the primary homepage CTA to scroll directly to the wheel, which remains the service entry point.
- Made the patient workspace home open with the full wheel expanded and above the quick-action shortcuts.
- Retained quick-action cards as secondary shortcuts and preserved the mobile touch-friendly service shortcuts.

### Validation
- Parsed all 70 TypeScript/TSX files with the TypeScript transpiler: no syntax diagnostics.
- Parsed `globals.css` with PostCSS successfully.
- Full Next.js build and Vitest suite were not run because dependencies are not installed in this execution environment. Run `npm ci`, `npm test`, and `npm run build` locally before deployment.

## Refactor pass 3 — Deep Navy & Electric Cyan theme

The selected visual direction is **Theme 2: Deep Navy & Electric Cyan**.

### Palette
- Page canvas: `#0B1424` (deep navy)
- Main cards: `#17263B`
- Elevated surfaces: `#1B2B42`
- Recessed surfaces: `#132238`
- Primary UI accent: `#58D6E8` (electric cyan)
- Primary action fill: deep blue-teal `#145B70` so existing white button labels remain legible
- Blood-domain supporting accent: soft rose/pink, with muted plum surfaces
- Status colours: softened success, warning, danger and information pairs designed for the navy background

### Preserved
- Existing Pharma and Blood wheel segment fills and wheel SVG artwork are unchanged.
- The interactive service wheel remains prominent on the public homepage and expanded on the patient landing page.
- Existing wheel entry-point behaviour and secondary quick actions remain intact.
- Dark remains the default for users without a saved preference; the light/dark toggle and saved preference remain available.
- Typography, pricing, business rules, routes and existing demo workflows are unchanged in this theme-only pass.

### Validation
- Parsed `src/app/globals.css` with PostCSS successfully.
- Parsed all TypeScript/TSX source files with the TypeScript transpiler; no syntax diagnostics.
- Checked the archive integrity after packaging.
- Full Next.js production build and automated tests were not run because project dependencies are not installed in this execution environment. Run `npm ci`, `npm test` and `npm run build` locally before deployment.

## Private Connect inbox update

- Replaced the single large chat panel in both `/app/blood` and `/demo/blood` with a reusable inbox layout.
- Desktop uses a conversation list on the left and the selected conversation on the right. Mobile starts with the inbox list and opens a full-screen conversation after selection.
- Added conversation search, donor/blood-group/request context, message previews, a compact privacy-consent bar, quick replies, and a message composer.
- Added donor-specific conversation records to the active blood request. Each donor thread has its own messages and requester phone-sharing consent, so switching chats does not mix message histories.
- Opening Private Chat from donor discovery creates a thread if one does not already exist. Existing saved demo state without the new `conversations` property is adapted at read time from the previous single-chat fields.
- The existing `bloodRequest.messages`, `activeDonorId`, and phone-consent fields remain synchronized to the currently selected thread for compatibility with the current hospital/demo workflows.
- Added tests for legacy-state adaptation, thread separation, and active-thread synchronization.

### Scope note

The current prototype still stores one active blood request at a time. The inbox can list multiple donor-specific conversations attached to that active request. Persistent inbox history across multiple separate blood requests requires a request collection or backend conversation store and is not simulated by inventing old chats.

### Validation

- TypeScript/TSX transpile syntax check: 73 source files parsed with no syntax diagnostics.
- Private Connect helper smoke tests: legacy-state adaptation, separate donor thread isolation, and active-thread synchronization passed.
- Full `tsc`, Vitest, and Next.js build were not completed because dependency installation timed out in this environment.
