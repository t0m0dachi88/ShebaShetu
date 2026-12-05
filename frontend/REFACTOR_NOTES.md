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
