# Public portfolio release gate

**Current work:** White Editorial — Cinematic Engineering Portfolio
**Target:** `portfolio-kevins.vercel.app`
**State:** UNDER VERIFICATION. A successful commit or preview deployment is not evidence of full production acceptance.

The current direction is in [design.md](../../design.md); desktop and mobile acceptance is in [the wireframe](SHOWCASE_VIDEO_LOCK.md).

## Required automated checks

```bash
npm ci
npm ci --prefix apps-script
node apps-script/build.mjs
node vercel-site/sync.mjs
npm --prefix vercel-site run build
npm test
npm run lint
```

The CI workflow must show passing source and browser checks against the **latest commit**, not only earlier merged work.

Verify centered project imagery, responsive navigation, reduced motion, project controls, deep links, form validation and publication eligibility across mobile, tablet and desktop.

## Contact delivery configuration

Set `RESEND_API_KEY`, `INQUIRY_FROM_EMAIL` (verified sending domain), and `INQUIRY_TO_EMAIL` **only in Vercel server environment variables**. The `/api/inquiry` route validates same-origin, email, required brief fields, payload length and a honeypot. Test a real delivered inquiry, reply-to address and provider errors in staging before calling delivery operational. Without the variables the public form preserves input and offers an explicit mailto fallback.

The mobile browser test `scripts/verify-mobile-hero.cjs` asserts actual surname glyph bounds and uses touch-emulated input; CI also guards severe regression in a 6-second software-rendered frame sample. Target on-device Core Web Vitals: LCP <= 2.5s, CLS <= .1, INP <= 200ms (75th percentile), with smooth interactions close to 60 FPS where hardware permits.

## Manual checks that automation cannot certify

Real iOS Safari and Android Chrome touch behavior, cross-browser GPU variation, visual readability of screenshots, mouse-pointer handoff after drag and accessibility keyboard traversal must be recorded before claiming broad production acceptance. All untested checks remain **NOT TESTED** rather than silently marked green.

## Publication policy

Changes are proposed through a branch and pull request; merge/deployment only after the required enabled checks pass. No production status is implied by this document. GitHub history retains old iterations; old runtime overrides and obsolete direction files must not be restored.
